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
function reader(store){
 const view={querySelector(){},focus(){}}
 const nodes={'#mast':{},footer:{},main:view,'#find':{},'#results':{},
   '#topics [aria-pressed=true]':{dataset:{topic:'all'}},'#era':{value:0}}
 const ctx={document:{querySelector:key=>nodes[key],documentElement:{},addEventListener(){}},
   location:{hash:''},window:{localStorage:store,GUIDE:guide,TRACKS:tracks,HISTORY_DATA:history,CATALOG:catalog,Notebook:{beforeRoute(){}},
   addEventListener(){},scrollTo(){}}}
 const code=['audio','seals','cabinet'].map(n=>readFileSync('app/'+n+'.js','utf8')).join(';\n')+';\n'+readFileSync('app/main.js','utf8').replace(/render\(\)\s*\}\)\(\)\s*$/,
   'globalThis.reader={render,find,normalized,person,paths,connection,filter,trails,rounds,calendar,remember};})()')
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
 const routes=new Set(['passport','quiz','contribute','tree/people','tree/women','home','about','tree','tree/branches','tree/compare','timeline','library','library/sources','atlas','diwaniya','notebook'])
 for(const k of ['school','door','market','quarter','letter','sea','film','coffee']){routes.add('chapter/'+k);routes.add('puzzle/'+k)}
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
   assert.doesNotMatch(script,/\b(fetch|sessionStorage|indexedDB|XMLHttpRequest|WebSocket|sendBeacon|eval)\b/)
   assert.doesNotMatch(file,/src="https?:|url\(['"]?https?:|<iframe|<script src=|\{\{[A-Z]+\}\}/i)
   new vm.Script(script)
   assert(file.includes("media-src 'self' data:"))
   assert(!file.includes('data:audio/mpeg;base64,'))
   const names=readFileSync(join(cwd,'dist/SHA256SUMS'),'utf8').trim().split('\n')
   assert.equal(names.filter(s=>s.includes('  narration/')).length,2*events.length)
   assert(names.some(s=>s.includes('  pictures/sunset.webp')))
   assert(names.some(s=>s.includes("  pictures/fareej.webp")))
   assert.equal(names.filter(s=>s.includes("  pictures/frame")).length,22)
   assert(file.includes(".neighbourhood{") && file.includes(".cabinet {"))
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

test('every Arabic scene has one ordered home and one complete timed recording',()=>{
 const r=reader()
 const groups={
   school:'lessons diwan school summer council',door:'sisters street door',market:'shop waqf bequest',
   quarter:'origins manama manuscript hamdan mosque',letter:'mecca house basra',sea:'bombay dhow harbour schools-india churchgate',
   film:'magazine television documents',coffee:'ghabga lecture'
 }
 const seen=[]
 for(const [key,value] of Object.entries(groups)){
    const order=value.split(' ')
    const home=r.show('ar/chapter/'+key)
    assert(home.includes(`data-listen="${order[0]}"`))
    assert(home.includes(`data-land="${key}"`))
    for(const [pos,id] of order.entries()){
      seen.push(id)
      const page=r.show('ar/story/'+id)
      const section=page.split('<section class="theatre">')[1].split('</section>')[0]
      assert(section.includes(`data-reader="${id}"`))
      assert(section.includes(`data-inspect="${id}"`))
      const play=[...section.matchAll(/data-listen="(.+?)"/g)].map(m=>m[1])
      assert.deepEqual(play,order.slice(pos,pos+2))
      if(pos+1===order.length)assert(section.includes('#ar/puzzle/'+key))
      assert.doesNotMatch(section,/data-tour|autoplay|data-audio="queue"/)
      const text=guide[id].ar
      const captions=section.split('<div class="cue" aria-hidden="true">')[1].split('</div>')[0]
      assert.equal([...captions.matchAll(/<span>([^<]+)<\/span>/g)].map(m=>m[1]).join(' '),text)
      assert.equal(tracks[id].ar.marks.length,text.split(/\s+/).length)
      assert(tracks[id].ar.duration>20)
    }
 }
 assert.deepEqual(seen.sort(),events.map(e=>e.id).sort())
})

test('a finished or abandoned recording cannot start the next scene',async()=>{
 const media=[]
 class Player{
   constructor(){media.push(this)}
   listeners={};paused=true;ended=false;currentTime=0;duration=30;readyState=1;plays=0
   addEventListener(k,fn){this.listeners[k]=fn}
   play(){this.plays++;this.paused=false;this.listeners.playing();return Promise.resolve()}
   pause(){this.paused=true;this.listeners.pause()}
   finish(){this.pause();this.currentTime=30;this.ended=true;this.listeners.ended()}
   removeAttribute(){}
   load(){}
 }
 const stub={style:{setProperty(){}},classList:{toggle(){}},setAttribute(){},closest(){return stub}}
 const box={dataset:{reader:'lessons'}}
 const document={querySelector:s=>s==='.voicebox'?box:['.vplay','.player-error','#clock','#seek'].includes(s)?stub:null,querySelectorAll:()=>[]}
 const window={}
 vm.runInNewContext(readFileSync('app/audio.js','utf8'),{window,document,Audio:Player})
 const ends=[]
 const p=window.createPlayer({t:a=>a,icon:x=>x,language:()=>'ar',tracks,guide,onEnd:id=>ends.push(id),onStart(){}})
 p.play('diwan')
 assert.equal(media.length,0)
 p.play('lessons')
 p.pause()
 assert(media[0].paused)
 p.play('lessons')
 media[0].finish()
 await Promise.resolve()
 assert.deepEqual(ends,['lessons'])
 assert.equal(media.length,1)
 assert.equal(media[0].plays,2)
 assert.equal(media[0].paused,true)
 p.stop()
 box.dataset.reader='diwan'
 p.play('diwan')
 media[0].finish()
 assert.deepEqual(ends,['lessons'])
 assert.equal(media[1].plays,1)
 p.stop()
 assert(media[1].paused)
 media[1].finish()
 assert.deepEqual(ends,['lessons'])
})

test('eight exhibit puzzles accept a retry, a full set and a replay',()=>{
 const window={}
 vm.runInNewContext(readFileSync('app/cabinet.js','utf8'),{window})
 const {render,choose,reset}=window.cabinet
 for(const [k,order] of Object.entries({school:'201',door:'120',market:'210',quarter:'102',letter:'201',sea:'120',film:'201',coffee:'210'})){
   assert.equal(choose(k,Number(order[1])),false)
   assert.match(render(k),/cb-retry/)
   for(let i=0;i<3;i++){
     assert.equal(choose(k,Number(order[i])),i===2)
     assert.doesNotMatch(render(k),/undefined|NaN/)
   }
   assert.match(render(k),/اكتمل المعرض/)
   reset(k)
   assert.equal((render(k).match(/data-piece=/g)||[]).length,3)
 }
})

test('direct entry resumes forward, independently across chapters, with no implicit save',()=>{
 const writes=[]
 const store={getItem:()=>null,setItem:(...args)=>writes.push(args)}
 const r=reader(store)
 assert.equal((r.show('ar/timeline').match(/class="cover /g)||[]).length,8)
 r.show('ar/story/diwan')
 r.remember('diwan',true)
 assert.match(r.show('ar/home'),/data-listen="school"/)
 r.remember('sisters',true)
 assert.match(r.show('ar/home'),/data-listen="street"/)
 assert.match(r.show('ar/chapter/school'),/data-listen="school"/)
 r.remember('council',true)
 assert.match(r.show('ar/home'),/اسمع من البداية/)
 assert.deepEqual(writes,[])
})

test('optional progress only round-trips public scene and seal identifiers',()=>{
 let stored
 const store={getItem:()=>JSON.stringify({last:'diwan',positions:['diwan','private-string'],read:['diwan','unknown'],stamps:['market','unknown']}),setItem:(k,v)=>{stored=JSON.parse(v)}}
 const r=reader(store)
 assert.match(r.show('ar/home'),/data-listen="school"/)
 r.remember('school',true)
 assert.deepEqual(stored,{read:['diwan','school'],stamps:['market'],last:'school',positions:['school']})
 const broken=reader({getItem(){throw Error('denied')}})
 assert.match(broken.show('ar/home'),/ابدأ الحكاية/)
})
