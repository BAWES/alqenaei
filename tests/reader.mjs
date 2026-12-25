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
const guide=JSON.parse(readFileSync('data/guide.json'))
const tracks=JSON.parse(readFileSync('data/narration.json'))
const {people,places,events}=history
const {branches,collections}=catalog

// Exercise the real route renderer, with small stand-ins for its DOM targets.
function reader(){
 const view={querySelector(){},focus(){}}
 const nodes={'#mast':{},footer:{},main:view,'#find':{},'#results':{},
   '#topics [aria-pressed=true]':{dataset:{topic:'all'}},'#era':{value:0}}
 const ctx={document:{querySelector:key=>nodes[key],documentElement:{},addEventListener(){}},
   location:{hash:''},window:{GUIDE:guide,TRACKS:tracks,HISTORY_DATA:history,CATALOG:catalog,Notebook:{beforeRoute(){}},
   addEventListener(){},scrollTo(){}}}
 const code=readFileSync('app/audio.js','utf8')+';\n'+readFileSync('app/main.js','utf8').replace(/render\(\)\s*\}\)\(\)\s*$/,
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
 const routes=new Set(['quiz','contribute','tree/people','tree/women','home','about','tree','tree/branches','tree/compare','timeline','library','library/sources','atlas','diwaniya','notebook'])
 for(const [path,set] of Object.entries({contribute:events,story:events,tree:[...people,...branches],library:collections,atlas:places}))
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
 assert.equal((all.match(/class="tale"/g)||[]).length,events.length)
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

test('web build is reproducible, pins its script and loads no third-party assets',()=>{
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
   assert(file.includes("media-src 'self' data:"))
   assert(!file.includes('data:audio/mpeg;base64,'))
   const names=readFileSync(join(cwd,'dist/SHA256SUMS'),'utf8').trim().split('\n')
   assert.equal(names.filter(s=>s.includes('  narration/')).length,2*events.length)
   assert(names.some(s=>s.includes('  pictures/sunset.webp')))
   assert(!file.includes('data:image/webp;base64,'))
   assert(file.length<650000)
   for(const entry of names){
     const [digest,name]=entry.split('  ')
     assert.equal(createHash('sha256').update(readFileSync(join(cwd,'dist',name))).digest('hex'),digest)
   }
   execFileSync(process.execPath,[resolve('scripts/build.mjs'),'--offline'],{cwd})
   const offline=readFileSync(join(cwd,'offline/AlQenaei-Museum.html'),'utf8')
   assert.equal(offline.split('data:audio/mpeg;base64,').length-1,2*events.length)
 }finally{rmSync(cwd,{recursive:true,force:true})}
})

test('machine edition has an exact, typed copy of the parent edges and profile evidence',async()=>{
 const {records}=await import('../scripts/edition.mjs')
 const rows=[...records({history,catalog})]
 assert.equal(rows.length,new Set(rows.map(row=>row.type+'/'+row.id)).size)
 const links=rows.filter(row=>row.type==='parent')
 assert.equal(links.length,61)
 for(const edge of links){
   const child=people.find(p=>p.id===edge.child)
   assert.equal(child[edge.role],edge.parent)
   assert.deepEqual(edge.profileSources,child.sources)
   assert(!('date' in edge))
 }
})

test('contribution drafts only include the public title, a fixed recipient and a short template',()=>{
 const r=reader()
 for(const lang of ['ar','en']){
   for(const event of events){
     const html=r.show(lang+'/contribute/'+event.id)
     const [,href]=html.match(/href="(mailto:[^"]+)"/)
     const mail=new URL(href.replaceAll('&amp;','&'))
     assert.equal(mail.pathname,'Khalid@bawes.net')
     assert.deepEqual([...mail.searchParams.keys()],['subject','body'])
     assert(mail.searchParams.get('subject').endsWith(event.title[lang]))
     assert(!mail.searchParams.get('body').includes(event.text[lang]))
     assert.doesNotMatch(html,/<form|type="file"/)
   }
 }
})
test('every gallery stop has a linked audio script and a readable transcript',()=>{
 const r=reader()
 for(const lang of ['ar','en']){
   for(const e of events){
     const html=r.show(lang+'/story/'+e.id)
     assert(html.includes('data-listen="'+e.id+'"'))
     assert(html.replace(/<\/?span>/g,'').includes(guide[e.id][lang]))
   }
   const register=r.show(lang+'/tree/women')
   for(const id of ['l-salha','l-moudhi','l-maryam-waqf','l-latifa-mutawa','l-munira-badr'])assert(register.includes('/tree/'+id+'"'))
 }
})
