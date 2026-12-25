import {test} from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import {readArchive} from '../scripts/archive.mjs'

const {history,catalog}=readArchive()
const {people,events,sources}=history
const profiles=new Map(people.map(p=>[p.id,p]))
const languages=['ar','en']
const script=new vm.Script(readFileSync('app/lineage.js','utf8'),{filename:'app/lineage.js'})

// Install just the controls exercised by each test. No application shell,
// network, storage, source rewriting or access to private module variables.
function fixture(data=history) {
  let root
  const window={HISTORY_DATA:data,CATALOG:catalog}
  script.runInNewContext({window,document:{querySelector:s=>s==='.lineage'?root:null}})
  function attach(single={},groups={}) {
    root={dataset:{},querySelector:s=>single[s],querySelectorAll:s=>groups[s]||[]}
    window.lineage.mount()
    return root
  }
  return {...window.lineage,attach}
}

const records=html=>Array.from(html.matchAll(/data-lg-record="([^"]+)"/g),m=>m[1])
const links=(html,section)=>Array.from(html.matchAll(/href="#(?:ar|en)\/([^/"]+)\/([^"]+)"/g))
  .filter(m=>m[1]===section).map(m=>m[2])
const related=(html,id)=>new Set(links(html,'tree').filter(key=>key!==id&&profiles.has(key)))
const adjacent=(a,b)=>[a.father,a.mother].includes(b.id)||[b.father,b.mother].includes(a.id)
function checkLinks(html,lang,urls) {
  assert.doesNotMatch(html,/undefined|NaN|\[object Object\]|src="https?:/)
  for(const [,target] of html.matchAll(/href="#([^"]+)"/g)) assert(target.startsWith(lang+'/'))
  const external=[]
  for(const [tag,url] of html.matchAll(/<a [^>]*href="(https:[^"]+)"[^>]*>/g)) {
    assert.match(tag,/rel="noopener noreferrer"/)
    external.push(url.replaceAll('&amp;','&'))
  }
  assert.deepEqual(external,urls)
}

test('every profile shows only its recorded family, stories, dates and source links',()=>{
  const {render}=fixture()
  for(const lang of languages) for(const p of people) {
    const html=render(p.id,lang)
    checkLinks(html,lang,p.sources.map(id=>sources.find(s=>s.id===id).url))
    assert(html.includes(p.name[lang])&&html.includes(p.bio[lang]),p.id)
    if(p.years!=='—') {
      const normal=html.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d))
      assert(normal.includes(p.years.replace(/^c\. /,'')),p.id)
    }
    assert.deepEqual(related(html,p.id),new Set(people.filter(q=>adjacent(p,q)).map(q=>q.id)),p.id)
    assert.deepEqual(links(html,'story'),events.filter(e=>e.people.includes(p.id)).map(e=>e.id))
    if(p.branch) assert(links(html,'tree').includes(p.branch))
  }
})

test('directories retain distinct identities and every original chart in source order',()=>{
  const {render}=fixture()
  for(const lang of languages) {
    assert.deepEqual(records(render('people',lang)).sort(),[...profiles.keys()].sort())
    const women=records(render('women',lang))
    for(const id of ['l-hessa','l-sharifa','l-moudhi','l-maryam-waqf','l-salha','l-latifa-mutawa'])
      assert(women.includes(id))
    assert.deepEqual(records(render('branches',lang)).sort(),catalog.branches.map(b=>b.id).sort())
    for(const b of catalog.branches) {
      const html=render(b.id,lang)
      checkLinks(html,lang,[b.url,...b.charts.map(c=>c.url)])
      assert.deepEqual(records(html).sort(),people.filter(p=>p.branch===b.id).map(p=>p.id).sort())
    }
  }
})

// Independent all-pairs distance matrix. The UI traverses the graph on demand.
const distance=people.map(a=>people.map(b=>a===b?0:adjacent(a,b)?1:Infinity))
for(const k of people.keys()) for(const row of distance) for(const j of people.keys())
  row[j]=Math.min(row[j],row[k]+distance[k][j])

test('every kinship path is shortest, follows recorded edges and rejects disconnected pairs',()=>{
  const {path}=fixture()
  for(const [i,a] of people.entries()) for(const [j,b] of people.entries()) {
    const steps=path(a,b)
    const pair=a.id+' / '+b.id
    if(!Number.isFinite(distance[i][j])) {
      assert.equal(steps.length,0,pair)
      continue
    }
    assert.equal(steps.length,distance[i][j]+1,pair)
    assert.equal(steps[0],a)
    assert.equal(steps.at(-1),b)
    for(let step=1;step<steps.length;step++) assert(adjacent(steps[step-1],steps[step]),pair)
  }
})

test('identical labels do not join two unrelated families',()=>{
  const name={ar:'مثال',en:'Example'}
  const family=['a','b'].flatMap(id=>[{id,name},{id:id+'-child',name,mother:id}])
  const {path}=fixture({...history,people:family})
  assert.equal(path(family[1],family[0]).length,2)
  assert.equal(path(family[1],family[3]).length,0)
})

test('overview shows only the selected component and stays stable on refocus and translation',()=>{
  const {render,attach}=fixture()
  render('yusuf','ar')
  const wide={hasAttribute:key=>key==='data-lg-wide',focus(){}}
  const root=attach({'.lg-spread':{},'[data-lg-wide]':wide,'.lg-garden':{scrollIntoView(){}}})
  root.onclick({target:{closest:()=>wide}})
  const positions=new Map()
  for(const lang of languages) for(const [i,p] of people.entries()) {
    const html=render(p.id,lang)
    const expected=people.filter((q,j)=>i!==j&&Number.isFinite(distance[i][j]))
    assert.deepEqual(related(html,p.id),new Set(expected.map(q=>q.id)),p.id)
    const nodes=[...html.matchAll(/<a [^>]*href="#\w+\/tree\/([^"]+)"[^>]*style="([^"]+)"/g)]
    assert.equal(nodes.length,expected.length?expected.length+1:0)
    for(const [,id,position] of nodes) {
      if(positions.has(id)) assert.equal(position,positions.get(id),id)
      positions.set(id,position)
    }
  }
})

test('language changes retain filtered results, Arabic diacritics and escaped input',()=>{
  for(const [kind,value,id] of [
    ['people','Yousef','yusuf'],['women','حِصَّة','l-hessa'],['branches','بن سري','bin-sirri']
  ]) {
    const {render,mount,attach}=fixture()
    const entries=records(render(kind,'ar')).map(lgRecord=>({dataset:{lgRecord}}))
    let onInput
    const field={value,dataset:{lgSearch:kind},addEventListener(type,fn){
      assert.equal(type,'input')
      assert.equal(onInput,undefined)
      onInput=fn
    }}
    attach({'[data-lg-search]':field,'.lg-count':{}},{'[data-lg-record]':entries})
    mount()
    onInput()
    const matches=entries.filter(row=>!row.hidden).map(row=>row.dataset.lgRecord)
    assert(matches.includes(id)&&matches.length<entries.length)
    const translated=render(kind,'en')
    assert(translated.includes('value="'+value+'"'))
    const hidden=new Set(Array.from(translated.matchAll(/hidden data-lg-record="([^"]+)"/g),m=>m[1]))
    assert.deepEqual(records(translated).filter(key=>!hidden.has(key)).sort(),matches.sort())
    field.value='"><img src=error>'
    onInput()
    assert(entries.every(row=>row.hidden))
    assert.doesNotMatch(render(kind,'ar'),/<img/)
  }
})

test('switching language preserves expanded sources and both sides of a maternal comparison',()=>{
  const {render,attach}=fixture()
  render('yusuf','ar')
  const panel={dataset:{lgDetails:'refs-yusuf'},open:true}
  attach({},{'[data-lg-details]':[panel]})
  panel.ontoggle()
  assert.match(render('yusuf','en'),/data-lg-details="refs-yusuf" open/)
  render('compare','en')
  const picks=[{dataset:{lgPick:'a'},value:'qasim'},{dataset:{lgPick:'b'},value:'fatima'}]
  const result={}
  attach({'.lg-pathway':result},{'[data-lg-pick]':picks})
  for(const item of picks) item.onchange()
  assert.match(result.innerHTML,/Mother/)
  const translated=render('compare','ar')
  assert.match(translated,/value="qasim" selected/)
  assert.match(translated,/value="fatima" selected/)
  assert.match(translated,/الأم/)
})
