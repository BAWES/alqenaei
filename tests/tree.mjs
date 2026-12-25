import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {readArchive} from '../scripts/archive.mjs'
import {visitorEdition} from '../scripts/edition.mjs'
import {validateTree} from '../scripts/tree.mjs'

const {history,catalog}=visitorEdition(readArchive())
const tree=JSON.parse(readFileSync('data/tree.json'))
const rows=Object.values(tree.branches).flat()
const script=new vm.Script(readFileSync('app/lineage.js','utf8'))
function fixture(){
  const window={HISTORY_DATA:history,CATALOG:catalog,TREE_DATA:tree}
  let root
  script.runInNewContext({window,document:{querySelector:()=>root}})
  function attach(single,groups={}){
    root={dataset:{},querySelector:s=>single[s],querySelectorAll:s=>groups[s]||[]}
    window.lineage.mount()
    return root
  }
  return {...window.lineage,attach}
}
const {search,render,describe,path}=fixture()
const {branches,people}=search()
const person=new Map(people.map(p=>[p.id,p]))
const ids=items=>Array.from(items,v=>v.id).sort()
const lang=['ar','en']
const idFor=i=>tree.matches[i]||'t-'+i

test('all family rows resolve, including unplaced relatives, without rewriting the archive',()=>{
  validateTree(tree,history,catalog)
  assert.equal(rows.length,5433)
  assert.equal(tree.branches.unplaced.length,638)
  assert.equal(tree.branches['al-mutawa'].filter(r=>r[2][0]==='F').length,271)
  assert.equal(Object.keys(tree.matches).length,58)
  assert.equal(history.people.length,76)
  assert.equal(history.events.length,29)
  assert.equal(people.length,5451)
  assert.equal(person.size,people.length)
  assert.equal(people.filter(p=>p.unnamed).length,102)
  assert.equal(people.filter(p=>p.father).length,4758)
  assert.equal(people.filter(p=>p.mother).length,1515)
  for(const old of history.people){
    const p=person.get(old.id)
    for(const [k,v] of Object.entries(old))assert.deepEqual(p[k],v)
    assert(!old.given)
  }
  for(const [i,label,flags,f,m] of rows){
    const p=person.get(idFor(i))
    assert(p.given.ar&&p.given.en)
    if(label)assert.equal(p.given.en,tree.names[label])
    if(f)assert.equal(p.father,flags.includes('f')?undefined:idFor(f))
    if(m)assert.equal(p.mother,flags.includes('m')?undefined:idFor(m))
  }
  for(const p of people)for(const id of [p.mother,p.father])if(id)assert(person.has(id))
})

test('the landing view, exact branch searches and expandable outlines cover every branch equally',()=>{
  assert.equal(branches.length,20)
  const home=render()
  assert.match(home,/lang="ar" dir="rtl"/)
  assert.doesNotMatch(home,/lg-focus|aria-selected="true"/)
  for(const b of branches){
    assert(home.includes('data-lg-record="'+b.id+'"'))
    const members=people.filter(p=>p.branch===b.id||p.family===b.id)
    assert(members.length)
    for(const l of lang) {
      const found=search(b.name[l])
      assert.deepEqual(ids(found.branches),[b.id])
      assert.deepEqual(ids(found.people),ids(members))
      const outline=render('line-'+b.id,l)
      const seen=Array.from(outline.matchAll(/href="#(?:ar|en)\/tree\/([^"]+)"/g),m=>m[1]).filter(id=>person.has(id))
      assert.deepEqual(seen.sort(),ids(members))
      assert.doesNotMatch(outline,/https?:|archive\/source|undefined|NaN/)
    }
  }
})

test('name, father, longer paths, aliases and mixed scripts work without collapsing namesakes',()=>{
  const expected=ids(people.filter(p=>p.branch==='al-mutawa'))
  for(const query of ['المطوع','الـمُطَـوّع','Almutawa','Al-Mutawa','Mutawa','Al Mutawa','Al‑Mutawa']){
    const found=search(query)
    assert.deepEqual(ids(found.branches),['al-mutawa'])
    assert.deepEqual(ids(found.people),expected)
  }
  const sample=search('عزام خالد صالح').people
  assert.equal(sample.length,1)
  const p=sample[0]
  assert(!history.people.some(q=>q.id===p.id))
  assert.equal(p.branch,'al-mutawa')
  assert.equal(person.get(p.father).given.ar,'خالد')
  for(const query of ['Azzam Khalid Saleh','عزّام بن خالد بن صالح','Azzam خالد Saleh','المطوع عزام خالد','azzam khal','عزّا']){
    assert(search(query).people.includes(p))
  }
  const multiple=ids(search('خالد المطوع').people)
  assert(multiple.length>1)
  assert.equal(multiple.length,new Set(multiple).size)
  for(const query of ['Khaled Almutawa','Al Mutawa Khalid','خالد Mutawa'])assert.deepEqual(ids(search(query).people),multiple)
  assert.equal(path(p,person.get('abdullah')).at(-1).id,'abdullah')
  for(const l of lang){
    const captions=new Set(people.map(p=>p.name[l]+' '+describe(p,l)))
    assert.equal(captions.size,people.length,'Each result needs distinct family context')
  }
})

test('all profiles open in either language without outbound links, unfilled templates or citations',()=>{
  for(const p of people)for(const l of lang){
    const html=render(p.id,l)
    assert.doesNotMatch(html,/href="(?!#)|archive\/source|>المصادر|undefined|NaN|\[object Object\]/)
    for(const id of [p.father,p.mother])if(id)assert(html.includes('#'+l+'/tree/'+id+'"'))
    if(p.given&&!p.unnamed)assert(html.includes(l==='ar'?'بالأحرف اللاتينية':'Transliteration'))
  }
})

test('the expanded map includes both parents and children connected only through a mother',()=>{
  const {render,attach}=fixture()
  const button={hasAttribute:key=>key==='data-lg-wide',focus(){}}
  const pane={}
  const root=attach({'.lg-spread':pane,'[data-lg-wide]':button,'.lg-garden':{scrollIntoView(){}}})
  render('faisal','en')
  root.onclick({target:{closest:()=>button}})
  for(const id of ['issa','fatima-badr','faisal'])assert(pane.outerHTML.includes('#en/tree/'+id+'"'))
  const child=people.find(p=>p.mother&&p.father&&person.get(p.mother).outside)
  const mother=render(child.mother,'ar')
  assert.match(mother,/lg-mat/)
  assert(mother.includes('#ar/tree/'+child.id+'"'))
})

test('guards reject missing parents, cycles, unexpected identity fields and repeated matches',()=>{
  function rejects(mutate){
    const copy=structuredClone(tree)
    mutate(copy)
    assert.throws(()=>validateTree(copy,history,catalog))
  }
  rejects(t=>{t.branches.unplaced[0][3]=999999})
  rejects(t=>{t.branches.unplaced[0][3]=t.branches.unplaced[0][0]})
  rejects(t=>{t.branches.unplaced[0][5]='unexpected'})
  rejects(t=>{t.names['مثال']='https://example.org'})
  rejects(t=>{const [a,b]=Object.keys(t.matches);t.matches[a]=t.matches[b]})
  rejects(t=>{t.couples.push(t.couples[0])})
})
