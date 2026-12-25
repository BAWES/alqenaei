import {test} from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import {readArchive, gedcom} from '../scripts/archive.mjs'
import {records} from '../scripts/edition.mjs'

const {history,catalog}=readArchive()
const {people,places,events,sources}=history
const {collections}=catalog
const guide=JSON.parse(readFileSync('data/guide.json','utf8'))
const script=new vm.Script(readFileSync('app/shelves.js','utf8'),{filename:'app/shelves.js'})
const languages=['ar','en']

// Exercise only the public interface, with no network, storage or notebook access.
function fixture() {
  let root,blob
  const saved=new Map()
  const window={HISTORY_DATA:history,CATALOG:catalog,GUIDE:guide,publicRecords:records,PUBLIC_GED:gedcom(people)}
  const document={
    querySelector:selector=>selector==='.shelves'?root:null,
    body:{append(){}},
    createElement(tag) {
      assert.equal(tag,'a')
      return {click(){assert.equal(this.href,'blob:local');saved.set(this.download,blob)},remove(){}}
    }
  }
  class LocalURL extends URL {
    static createObjectURL(file){blob=file;return 'blob:local'}
    static revokeObjectURL(){}
  }
  script.runInNewContext({window,document,URL:LocalURL,Blob,setTimeout:fn=>fn()})
  const page=(path,lang='en')=>window.shelves.render('archive'+(path?'/'+path:''),lang)
  function attach({input,filters=[],panels=[],buttons=[]}={}) {
    const result={}
    root={
      querySelector:selector=>({'[data-sh-query]':input,'[data-sh-results]':result}[selector]),
      querySelectorAll:selector=>({'[data-sh-filter]':filters,'[data-sh-transcript]':panels,'[data-sh-save]':buttons}[selector]||[])
    }
    window.shelves.mount()
    return result
  }
  return {page,attach,saved}
}
const ids=rows=>rows.map(r=>r.id)
const links=(html,section)=>Array.from(html.matchAll(/href="#(?:ar|en)\/([^"]+)"/g),m=>m[1])
  .filter(path=>path.startsWith(section+'/')).map(path=>path.slice(section.length+1))
const unescape=html=>html.replaceAll('&amp;','&').replaceAll('&#39;',"'").replaceAll('&quot;','"')
function check(html,lang,urls=[]) {
  assert.match(html,/<h1>.+<\/h1>/)
  assert.doesNotMatch(html,/undefined|NaN|\[object Object\]|src="https?:|(?:universe|kout)\.bawes\.net/)
  for (const [,target] of html.matchAll(/href="#([^"]+)"/g)) assert(target.startsWith(lang+'/'))
  const external=[]
  for (const [anchor,url] of html.matchAll(/<a [^>]*href="(https:[^"]+)"[^>]*>/g)) {
    assert.match(anchor,/rel="noreferrer noopener"/)
    assert.match(anchor,/target="_blank"/)
    external.push(unescape(url))
  }
  assert.deepEqual(external,urls)
}

test('each record retains its date, evidence, public transcript, source locators and scene link',()=>{
  const {page,attach}=fixture()
  for (const lang of languages) {
    assert.deepEqual(links(page('timeline',lang),'archive/event'),ids(events))
    for (const e of events) {
      const html=page('event/'+e.id,lang)
      check(html,lang)
      for (const text of [e.title[lang],e.locator[lang],e.date[lang],e.text[lang],guide[e.id].ar,guide[e.id].en])
        assert(unescape(html).includes(text),e.id)
      assert.deepEqual(links(html,'story'),[e.id])
      assert.deepEqual(links(html,'tree'),e.people)
      assert.deepEqual(links(html,'archive/place'),e.places)
      assert.deepEqual(links(html,'archive/source'),e.sources)
    }
  }
  const panel={dataset:{shTranscript:'shop'},open:true}
  page('event/shop','ar')
  attach({panels:[panel]})
  panel.ontoggle()
  assert.match(page('event/shop','en'),/data-sh-transcript="shop" open/)
  assert.doesNotMatch(page('event/school','en'),/data-sh-transcript="school" open/)
})

test('the map, library and source index include all public records with correct cross-references',()=>{
  const {page}=fixture()
  for (const lang of languages) {
    for (const view of ['','timeline','places','library','search','sources','download','event/missing','source/missing'])
      check(page(view,lang),lang)
    check(page('about',lang),lang,['https://alqenaei.net/'])
    assert.deepEqual(links(page('library',lang),'archive/library'),ids(collections))
    for (const c of collections) {
      const html=page('library/'+c.id,lang)
      check(html,lang,[...c.items.map(i=>i.url),c.url])
      for (const item of c.items) assert(unescape(html).includes(item.title[lang]))
    }
    assert.deepEqual(new Set(links(page('places',lang),'archive/place')),new Set(ids(places)))
    for (const place of places) {
      const html=page('place/'+place.id,lang)
      check(html,lang)
      assert.deepEqual(links(html,'archive/event'),ids(events.filter(e=>e.places.includes(place.id))))
      assert.deepEqual(links(html,'archive/source'),place.sources)
    }
    assert.deepEqual(links(page('sources',lang),'archive/source'),ids(sources))
    for (const s of sources) {
      const html=page('source/'+s.id,lang)
      check(html,lang,[s.url])
      for (const [path,rows] of [['tree',people],['archive/event',events],['archive/place',places]])
        assert.deepEqual(links(html,path),ids(rows.filter(r=>r.sources.includes(s.id))))
    }
  }
})

test('chronological filters intersect and persist through translation',()=>{
  const {page,attach}=fixture()
  const filters=['topic','century'].map(shFilter=>({dataset:{shFilter}}))
  page('timeline')
  const result=attach({filters})
  for (const topic of ['',...new Set(events.map(e=>e.topic))]) {
    for (const century of ['','1700','1800','1900','2000']) {
      filters[0].value=topic
      filters[1].value=century
      for (const filter of filters) filter.onchange()
      const expected=ids(events.filter(e=>(!topic||e.topic===topic)&&
        (!century||(e.year>=+century&&e.year<+century+100))))
      for (const html of [result.innerHTML,page('timeline','ar'),page('timeline','en')])
        assert.deepEqual(links(html,'archive/event'),expected)
    }
  }
})

test('Arabic and English search finds people, records, sources and library items, preserving filters and escaping input',()=>{
  const {page,attach}=fixture()
  const input={},select={dataset:{shFilter:'type'}}
  page('search','ar')
  const result=attach({input,filters:[select]})
  for (const [query,type,target] of [
    ['لُولُوَة','person','tree/lulwa'],['Yousef','person','tree/yusuf'],
    ['١٨٠٢','event','archive/event/shop'],['المطوع','branch','tree/al-mutawa'],
    ['Landmarks','source','archive/source/landmarks'],
    [collections[0].items[0].title.ar,'item','archive/library/'+collections[0].id]
  ]) {
    select.value=type
    select.onchange()
    input.value=query
    input.oninput()
    const translated=page('search','en')
    assert(result.innerHTML.includes('href="#ar/'+target+'"'))
    assert(translated.includes('href="#en/'+target+'"'))
    assert(translated.includes('value="'+type+'" selected'))
    assert(unescape(translated).includes('value="'+query+'"'))
    page('search','ar')
  }
  input.value='"><img src=x>'
  input.oninput()
  assert.doesNotMatch(page('search','en'),/<img/)
})

test('only an explicit mailto draft is offered and it cannot include user input or additional recipients',()=>{
  const {page,attach}=fixture()
  const input={value:'SECRET-EXAMPLE&cc=example@example.invalid'}
  page('search')
  attach({input})
  input.oninput()
  for (const lang of languages) for (const id of ['',...ids(events),input.value]) {
    const html=page('contribute/'+id,lang)
    check(html,lang)
    assert.doesNotMatch(html,/<form|<input|<textarea|SECRET-EXAMPLE/i)
    const drafts=Array.from(html.matchAll(/href="(mailto:[^"]+)"/g))
    assert.equal(drafts.length,1)
    const url=new URL(unescape(drafts[0][1]))
    assert.equal(url.pathname,'Khalid@bawes.net')
    assert.deepEqual(Array.from(url.searchParams.keys()),['subject','body'])
    assert.doesNotMatch(decodeURIComponent(url.href),/SECRET-EXAMPLE/)
    const event=events.find(e=>e.id===id)
    if (event) assert(url.searchParams.get('subject').endsWith(event.title[lang]))
  }
})

test('offline downloads match the public edition and exclude search history',async()=>{
  const {page,attach,saved}=fixture()
  const input={value:'SECRET-EXAMPLE'}
  page('search')
  attach({input})
  input.oninput()
  const buttons=Array.from(page('download').matchAll(/data-sh-save="([^"]+)"/g),m=>({dataset:{shSave:m[1]}}))
  attach({buttons})
  assert.equal(saved.size,0)
  for (const button of buttons) button.onclick()
  const edition={history,catalog,guide}
  assert.equal(saved.size,3)
  assert.equal(await saved.get('history.ged').text(),gedcom(people))
  assert.equal(await saved.get('alqenaei.json').text(),JSON.stringify(edition,null,2))
  assert.equal(await saved.get('records.jsonl').text(),Array.from(records(edition),r=>JSON.stringify(r)).join('\n')+'\n')
})
