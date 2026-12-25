import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

// Exercise closure-internal pure logic with no test hooks in production.
const code = readFileSync(new URL('../app/notebook.js',import.meta.url), 'utf8');
const context = vm.createContext({
  TextEncoder, TextDecoder, crypto:globalThis.crypto, atob, btoa, Uint8Array,
  window:{addEventListener(){}}
});
vm.runInContext(code.replace(/\}\)\(\);\s*$/, 'this.logic={fresh,validate,kin,seal,unseal,escape};})();'),context);
const {fresh,validate,kin,seal,unseal,escape} = context.logic;

function fixture(){
  const data = fresh();
  for (let id=2;id<=8;id++) data.people.push(Object.assign(fresh().people[0],{id,name:'Alias '+id}));
  Object.assign(data.people[0],{mother:2,father:3});
  Object.assign(data.people[1],{mother:4,father:5,sex:'f'});
  Object.assign(data.people[5],{mother:4,father:5});
  Object.assign(data.people[6],{father:6});
  return data;
}

test('private data model supports maternal and paternal trails, full sibling ties and disconnected records',()=>{
  const data=fixture();
  assert.equal(validate(data),true);
  const trails=kin(data.people,1,7);
  assert.equal(trails.length,2);
  assert.equal(trails[0].path.join(','),'1,2,5,6,7');
  assert.equal(trails[1].path.join(','),'1,2,4,6,7');
  assert.equal(kin(data.people,2,3).length,0);
  assert.equal(kin(data.people,1,8).length,0);
  assert.equal(kin(data.people,1,1)[0].up,0);
});
test('reject cycles, unexpected fields, duplicate IDs and incompatible roles',()=>{
  for(const mutate of [
    d=>d.people[3].father=1,
    d=>d.people[2].id=1,
    d=>d.people[0].father=2,
    d=>d.people[0].mother=42,
    d=>d.people[0].source=8,
    d=>d.people[0].extra='x',
    d=>d.people[1].sex='m',
    d=>d.interviews.push(null)
  ]) {
    const data=fixture();
    mutate(data);
    assert.equal(validate(data),false);
  }
});
test('escape imported markup as text and keep private content out of persistent storage',()=>{
  assert.equal(escape('<i a="b">&'),'&lt;i a=&quot;b&quot;&gt;&amp;');
  assert.doesNotMatch(code,/\b(fetch|sessionStorage|localStorage|indexedDB|sendBeacon|XMLHttpRequest|WebSocket|innerText|document\.cookie)\b/);
});
test('backup round-trip, distinct nonces, malformed input, wrong passphrase and tamper rejection',async()=>{
  const data=fixture();
  data.people[0].note='حكاية للاختبار فقط';
  const password='test-only passphrase';
  const first=await seal(data,password),second=await seal(data,password);
  assert.notEqual(first,second);
  assert.equal(first.includes(data.people[0].note),false);
  assert.equal(JSON.stringify(await unseal(first,password)),JSON.stringify(data));
  await assert.rejects(unseal(first,'different password'));
  await assert.rejects(unseal('{}',password));
  await assert.rejects(seal(data,'short'));
  const changed=JSON.parse(first);
  changed.cipher=(changed.cipher[0]==='b'?'c':'b')+changed.cipher.slice(1);
  await assert.rejects(unseal(JSON.stringify(changed),password));
});

// Small DOM stand-ins let these run without a browser or third-party libraries.
function notebookHarness(){
  const listeners = {};
  const c = vm.createContext({
    TextEncoder,TextDecoder,crypto:globalThis.crypto,atob,btoa,Uint8Array,
    window:{addEventListener(type,handler){listeners[type]=handler;}}
  });
  vm.runInContext(code.replace(/\}\)\(\);\s*$/, `
    this.actions = {fresh,approveRestore,restoreDraft,hasDraft,click,
      open(view,el){panel=view;root=el;restoreDraft();},
      get state(){return {book,panel,dirty,draft,generation};}
    };
  })();`),c);
  return {c,actions:c.actions,api:c.window.Notebook,listeners};
}
function fakeRoot(elements=[]){
  const form={elements};
  return {
    isConnected:true,
    querySelector(q){return q==='.nb-form'?form:null;},
    querySelectorAll(){return elements.filter(el=>['password','file'].includes(el.type));},
    addEventListener(){}, removeEventListener(){},replaceChildren(){},setAttribute(){},contains(){return true;}
  };
}
test('restoring a backup requires explicit consent even after a clean load, and ignores stale asynchronous work',()=>{
  const {c,actions,api}=notebookHarness();
  const loaded=actions.fresh();
  loaded.people[0].name='example';
  const fresh=actions.fresh();
  let asked=0;
  c.confirm=()=>{asked++;return false;};
  actions.open('load',fakeRoot());
  assert.equal(actions.approveRestore(loaded,0,JSON.stringify(fresh)),true);
  assert.equal(asked,0);
  assert.equal(actions.state.dirty,false);
  assert.equal(actions.approveRestore(fresh,0,JSON.stringify(loaded)),false);
  assert.equal(asked,1);
  assert.equal(actions.state.book,loaded);
  const before=JSON.stringify(loaded);
  loaded.people[0].note='changed in flight';
  c.confirm=()=>true;
  assert.equal(actions.approveRestore(fresh,0,before),false);
  assert.equal(actions.state.book,loaded);
  api.beforeRoute();
  actions.open('load',fakeRoot());
  assert.equal(actions.approveRestore(fresh,0,JSON.stringify(loaded)),false);
  assert.equal(actions.approveRestore(fresh,1,JSON.stringify(loaded)),true);
  assert.equal(actions.state.book,fresh);
});
test('interview and person drafts survive language and route changes, warn before unload and require confirmation to discard',()=>{
  for (const [view,name] of [['log','text'],['person','note']]) {
    const {c,actions,api,listeners}=notebookHarness();
    const field={type:'textarea',name,value:''};
    const consent={type:'checkbox',name:'permission',checked:false};
    actions.open(view,fakeRoot([field,consent]));
    assert.equal(actions.hasDraft(),false);
    field.value='سؤال\n<text>';
    consent.checked=true;
    let warnings=0;
    const event={preventDefault(){warnings++;}};
    listeners.beforeunload(event);
    api.beforeRoute();
    api.beforeRoute();
    listeners.beforeunload(event);
    assert.equal(warnings,2);
    const freshField={...field,value:''}, freshConsent={...consent,checked:false};
    api.mount(fakeRoot([freshField,freshConsent]),'en');
    assert.equal(freshField.value,field.value);
    assert.equal(freshConsent.checked,true);
    assert.equal(actions.state.panel,view);
    const cancel={target:{closest(){return {dataset:{nb:'close'}};}}};
    c.confirm=()=>false;
    actions.click(cancel);
    assert.equal(actions.state.panel,view);
    c.confirm=()=>true;
    actions.click(cancel);
    assert.equal(actions.state.panel,'');
    listeners.beforeunload(event);
    assert.equal(warnings,2);
  }
});
test('route changes erase passphrases and never preserve backup forms',()=>{
  for(const view of ['save','load']){
    const {actions,api}=notebookHarness();
    const fields=[{name:'pass',type:'password',value:'dummy'}, {name:'file',type:'file',value:'local'}];
    actions.open(view,fakeRoot(fields));
    api.beforeRoute();
    assert.ok(fields.every(f=>f.value===''));
    assert.equal(actions.state.panel,'');
    assert.equal(actions.state.draft,null);
  }
});
