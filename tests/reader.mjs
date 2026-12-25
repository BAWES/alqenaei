import {test} from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync, mkdtempSync, symlinkSync, rmSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {tmpdir} from 'node:os'
import {readArchive} from '../scripts/archive.mjs'

const {history,catalog}=readArchive()
const {people,places,events}=history
const {branches,collections}=catalog

// Exercise the real route renderer, with small stand-ins for its DOM targets.
function reader(){
 const view={querySelector(){},focus(){}}
 const nodes={'#mast':{},footer:{},main:view,'#find':{},'#results':{},
   '#topics [aria-pressed=true]':{dataset:{topic:'all'}},'#era':{value:0}}
 const ctx={document:{querySelector:key=>nodes[key],documentElement:{},addEventListener(){}},
   location:{hash:''},window:{HISTORY_DATA:history,CATALOG:catalog,Notebook:{beforeRoute(){}},
   addEventListener(){},scrollTo(){}}}
 const code=readFileSync('app/main.js','utf8').replace(/render\(\)\s*\}\)\(\)\s*$/,
   'globalThis.reader={render,find,normalized,person,paths,connection,filter,trails,rounds,calendar};})()')
 vm.runInNewContext(code,ctx)
 return {...ctx.reader,nodes,show(route){
   ctx.location.hash='#'+route
   if(route.endsWith('/timeline'))nodes['#rows']={}
   else delete nodes['#rows']
   ctx.reader.render()
   return nodes['#mast'].innerHTML+view.innerHTML+nodes.footer.innerHTML+(nodes['#rows']?.innerHTML||'')
 }}
}

test('render every public page in both languages and check every internal link',()=>{
 const r=reader()
 const routes=new Set(['home','about','tree','tree/branches','tree/compare','timeline','library','library/sources','atlas','diwaniya','notebook'])
 for(const [path,set] of Object.entries({story:events,tree:[...people,...branches],library:collections,atlas:places}))
   for(const row of set)routes.add(path+'/'+row.id)
 for(const [id,,,,order] of r.trails){
   routes.add('journey/'+id)
   for(const key of order)routes.add('journey/'+id+'/'+key)
 }
 for(const [id] of r.rounds)routes.add('diwaniya/'+id)
 assert.equal(new Set([...people,...branches].map(p=>p.id)).size,people.length+branches.length)
 for(const lang of ['ar','en']){
   for(const route of routes){
     const html=r.show(lang+'/'+route)
     assert.doesNotMatch(html,/undefined|NaN|\[object Object\]/,route)
     if(route!=='notebook')assert.match(html,/<h1>/,route)
     for(const [,to] of html.matchAll(/href="#([^"]+)"/g)){
       assert(to.startsWith(lang+'/')&&routes.has(to.slice(3)),route+' -> '+to)
     }
     for(const [tag] of html.matchAll(/<a [^>]+href="https:[^>]+>/g))assert.match(tag,/noopener noreferrer/)
   }
   for(const row of people)assert(r.show(lang+'/tree/'+row.id).includes(row.bio[lang]))
   for(const row of branches){
     const html=r.show(lang+'/tree/'+row.id)
     for(const chart of row.charts)assert(html.includes(chart.url))
   }
 }
})

test('search handles diacritics, English variants, Arabic years and empty result sets',()=>{
 const r=reader()
 r.show('en/home')
 const search=q=>{r.find(q);return r.nodes['#results'].innerHTML}
 assert.equal(r.normalized('الجَنَاعَات'),r.normalized('Al-Qenaei'))
 assert.match(search('١٩١٠'),/#en\/story\/diwan/)
 assert.match(search('حِصَّة'),/l-hessa/)
 assert.match(search('diwaniya'),/#en\/diwaniya/)
 assert.match(search('"><script>'),/^No matches/)
 assert.equal(r.normalized('Al Qenaie'),r.normalized('القناعات'))
})

test('paths respect motherhood, direction, namesakes and absent evidence',()=>{
 const r=reader(),p=r.person
 r.show('en/tree')
 assert.equal(r.paths(p('faisal'),p('fatima-badr')).length,2)
 assert.match(r.connection(p('qasim'),p('fatima')),/Mother/)
 assert.equal(r.paths(p('l-sharifa'),p('l-hessa')).length,3)
 assert.equal(r.paths(p('l-sharifa'),p('qasim')).length,0)
 assert.equal(r.paths(p('aziz'),p('aziz')).length,1)
})

test('timeline applies both filters and handles an empty intersection',()=>{
 const r=reader()
 const all=r.show('en/timeline')
 assert.equal((all.match(/class="entry"/g)||[]).length,events.length)
 r.nodes['#topics [aria-pressed=true]'].dataset.topic='women'
 r.nodes['#era'].value=1800
 r.filter()
 const html=r.nodes['#rows'].innerHTML
 assert.match(html,/story\/waqf/)
 assert.doesNotMatch(html,/story\/school"/)
 r.nodes['#era'].value=2200
 r.filter()
 assert.match(r.nodes['#rows'].innerHTML,/Try another/)
})

test('Diwaniya calendar is an unsent, half-hour Kuwait event across midnight',()=>{
 const r=reader()
 const file=r.calendar('2027-01-01T02:45')
 assert.match(file,/DTSTART:20261231T234500Z\r\nDTEND:20270101T001500Z/)
 assert.doesNotMatch(file,/ATTENDEE|ORGANIZER|LOCATION|https?:/)
 assert.throws(()=>r.calendar('2027-01-01T02:45\r\nLOCATION:example'))
})

test('offline build is reproducible, pins its script and includes no network loaders',()=>{
 const cwd=mkdtempSync(join(tmpdir(),'alqenaei-test-'))
 try{
   for(const dir of ['app','data','assets'])symlinkSync(resolve(dir),join(cwd,dir),'dir')
   function build(){
     execFileSync(process.execPath,[resolve('scripts/build.mjs')],{cwd})
     return readFileSync(join(cwd,'dist/index.html'),'utf8')
   }
   const file=build()
   assert.equal(build(),file)
   const [,script]=file.match(/<script>([\s\S]+)<\/script>/)
   assert(file.includes("script-src 'sha256-"+createHash('sha256').update(script).digest('base64')+"'"))
   assert(file.includes("connect-src 'none'"))
   assert(file.includes("form-action 'none'"))
   assert.doesNotMatch(script,/\b(fetch|localStorage|sessionStorage|indexedDB|XMLHttpRequest|WebSocket|sendBeacon|eval)\b/)
   assert.doesNotMatch(file,/src="https?:|url\(['"]?https?:|<iframe|<script src=|\{\{[A-Z]+\}\}/i)
   new vm.Script(script)
 }finally{rmSync(cwd,{recursive:true,force:true})}
})

test('machine edition has an exact, typed copy of the parent edges and profile evidence',async()=>{
 const {records}=await import('../scripts/edition.mjs')
 const rows=[...records({history,catalog})]
 assert.equal(rows.length,new Set(rows.map(row=>row.type+'/'+row.id)).size)
 const links=rows.filter(row=>row.type==='parent')
 assert.equal(links.length,43)
 for(const edge of links){
   const child=people.find(p=>p.id===edge.child)
   assert.equal(child[edge.role],edge.parent)
   assert.deepEqual(edge.profileSources,child.sources)
   assert(!('date' in edge))
 }
})
