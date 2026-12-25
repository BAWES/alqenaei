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
   const head=file.split('</head>')[0]
   assert(head.includes('<html lang="ar" dir="rtl">'))
   const meta=Object.fromEntries([...head.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]+)">/g)].map(m=>[m[1],m[2]]))
   const origin='https://alqenaei.bawes.net/'
   assert(head.includes('<link rel="canonical" href="'+origin+'">'))
   assert.equal(meta['og:url'],origin)
   assert.equal(meta['og:locale'],'ar_KW')
   assert.equal(meta['og:locale:alternate'],'en_US')
   assert.equal(meta['twitter:card'],'summary_large_image')
   assert.match(meta.description,/القناعات/)
   for(const prefix of ['og','twitter']){
     assert.equal(meta[prefix+':description'],meta.description)
     assert.equal(meta[prefix+':title'],head.match(/<title>(.*?)<\/title>/)[1])
     assert.equal(meta[prefix+':image'],origin+'alqenaei-share.jpg')
     assert(meta[prefix+':image:alt'])
   }
   for(const name of ['favicon.ico','apple-touch-icon.png','alqenaei-share.jpg']){
     assert(head.includes('/'+name+'"'))
     assert(names.some(s=>s.endsWith('  '+name)))
     assert.deepEqual(readFileSync(join(cwd,'dist',name)),readFileSync('assets/'+name))
   }
   assert.equal(names.filter(s=>s.includes('  narration/')).length,16)
   assert(names.some(s=>s.includes('  pictures/cover.webp')))
   assert(names.some(s=>s.includes("  pictures/courtyard.webp")))
   assert.equal(names.filter(s=>s.includes("  pictures/frame")).length,22)
   assert(file.includes(".cover{") && file.includes(".moment {"))
   assert(!file.includes('data:image/webp;base64,'))
   assert(file.length<720000) // Includes the fully offline bilingual tree.
   for(const entry of names){
     const [digest,name]=entry.split('  ')
     assert.equal(createHash('sha256').update(readFileSync(join(cwd,'dist',name))).digest('hex'),digest)
   }
   execFileSync(process.execPath,[resolve('scripts/build.mjs'),'--offline'],{cwd})
   const offline=readFileSync(join(cwd,'offline/AlQenaei-Storybook.html'),'utf8')
   assert.equal(offline.split('data:audio/mpeg;base64,').length-1,16)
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

import {loadAudio} from '../scripts/audio.mjs'
import {bind} from '../scripts/bind.mjs'

const book=JSON.parse(readFileSync('data/book.json'))
const audio=bind(book,loadAudio(history))
function fixture(saved=null){
  let writes=0
  const storage={
    getItem:()=>saved,
    setItem(k,x){assert.equal(k,'alqenaei:visit:v1');saved=x;writes++},
    removeItem(){saved=null}
  }
  const window={HISTORY_DATA:history,GUIDE:guide,TRACKS:tracks,BOOK:book}
  const context=vm.createContext({window,localStorage:storage})
  for(const file of ['gather','moments','story','seals'])vm.runInContext(readFileSync('app/'+file+'.js','utf8'),context)
  return {...window,get writes(){return writes},get saved(){return saved},context}
}
test('29 complete recordings per language bind into 16 continuous audio files',()=>{
  assert.equal(audio.size,16)
  assert.equal(book.length,8)
  assert.equal(book.flatMap(c=>c.scenes).length,events.length)
  for(const c of book)for(const lang of ['ar','en']){
    const {starts,file,pause,duration}=c.audio[lang]
    assert.equal(starts[0],0)
    assert.equal(starts.length,c.scenes.length)
    assert(pause>0&&pause<=duration)
    const bytes=audio.get(file)
    assert(Math.abs(bytes.length/16000-duration)<.05)
    assert(!bytes.includes(Buffer.from('GEOB')))
    assert(!bytes.includes(Buffer.from('Info\x00\x00\x00\x0f')))
    for(const [j,{id}] of c.scenes.entries()){
      assert.equal(tracks[id][lang].marks.length,guide[id][lang].split(/\s+/).length)
      assert(tracks[id][lang].marks.length>=35)
      assert((starts[j+1]??duration)-starts[j]>=tracks[id][lang].duration-.08)
    }
  }
})
test('every paragraph maps both ways without a jump, even mid-sentence',()=>{
  const {story}=fixture()
  let count=0
  for(const c of book){
    const v=story.open(c.key)
    count+=v.book.count
    for(const lang of ['ar','en']){
      const lines=v.book.lines[lang]
      assert.equal(lines.flatMap(x=>x.words).join(' '),c.scenes.map(s=>guide[s.id][lang]).join(' '))
      for(const [i,line] of lines.entries()){
        story.seek(v,i,.47)
        assert.equal(v.book.lines.ar[i].id,v.book.lines.en[i].id)
        const alt=lang==='ar'?'en':'ar'
        const position=story.time(v,lang)
        story.locate(v,alt,story.time(v,alt))
        assert.equal(v.i,i)
        assert(Math.abs(position-story.time(v,lang))<.001)
        assert.equal(v.book.lines[lang][i].id,line.id)
      }
    }
  }
  assert.equal(count,150)
})
test('reading and listening both stop once for an optional activity and then at the ending',()=>{
  for(const c of book)for(const lang of ['ar','en'])for(const read of [true,false])for(const skip of [true,false]){
    const f=fixture(),{story,moments}=f
    const v=story.open(c.key),{pause,duration}=c.audio[lang]
    const step=()=>read?story.forward(v):story.tick(v,lang,v.book.lines[lang][v.i].end+.01)
    for(let i=0;i<v.book.gate;i++){
      assert.equal(v.phase,'story')
      assert.equal(v.i,i)
      step()
    }
    assert.equal(v.phase,'moment')
    assert.equal(v.book.lines[lang][v.i].id,c.after)
    story.tick(v,lang,pause+.8,true)
    assert.equal(v.phase,'moment')
    if(!skip){
      for(let j=0;j<moments.length(c.key);j++){
        assert.match(moments.render(c.key,lang,v.step),/data-act="advance"/)
        story.turn(v)
        assert.equal(story.open(c.key).step,j+1)
      }
      assert.doesNotMatch(moments.render(c.key,lang,v.step),/data-act=/)
    }
    assert.equal(story.stamps.has(c.key),!skip)
    story.forward(v)
    for(let i=v.book.gate;i<v.book.count;i++){
      assert.equal(v.i,i)
      assert.equal(v.phase,'story')
      step()
    }
    for(let i=0;i<3;i++)story.tick(v,lang,duration,true)
    assert.equal(v.phase,'end')
    assert.equal(story.finished.size,1)
    assert.equal(story.visits.size,1)
    assert.equal(f.writes,0)
  }
})
test('browser bookmarks are opt-in, contain no personal text, migrate older progress and clear',()=>{
  const f=fixture(),s=f.story
  const v=s.open('school')
  s.tick(v,'ar',v.book.chapter.audio.ar.pause)
  s.turn(v)
  assert.equal(f.saved,null)
  s.remember(true)
  const fresh=fixture(f.saved).story
  assert.equal(fresh.last,'school')
  assert.equal(fresh.open('school').step,1)
  assert.equal(fresh.open('school').phase,'moment')
  assert(!f.saved.includes('Yusuf'))
  s.remember(false)
  assert.equal(f.saved,null)
  const legacy=fixture(JSON.stringify({read:[],positions:['sisters','dhow'],stamps:['door'],last:'dhow'})).story
  assert.equal(legacy.last,'sea')
  assert(legacy.stamps.has('door'))
  assert.equal(legacy.open('sea').book.lines.en[legacy.open('sea').i].id,'dhow')
  for(const bad of ['broken',JSON.stringify({stamps:[],version:2,pages:[null,['school',-44],['bad',1]]})]){
    assert.equal(fixture(bad).story.visits.size,0)
  }
})
test('only the optional Diwaniya room contains the two outbound destinations',()=>{
  const {gather}=fixture()
  const names=['https://universe.bawes.net/@/bawes/bawes/diwaniya','https://kout.bawes.net']
  for(const lang of ['ar','en']){
    const room=gather.render('diwaniya',lang)
    assert.deepEqual([...room.matchAll(/href="(https:[^"]+)"/g)].map(m=>m[1]),names)
    assert.equal(room.match(/rel="noopener noreferrer" referrerpolicy="no-referrer"/g).length,2)
    assert.equal(room.match(/data-invitation=/g).length,2)
    for(const id of ['sisters','waqf','summer','dhow']){
      const card=gather.render('diwaniya/'+id,lang)
      assert.doesNotMatch(card,/https?:|archive\/source|Record and sources|السجل والمصادر/i)
      assert(card.includes('#'+lang+'/archive/event/'+id))
    }
  }
  for(const file of ['book','story','lineage','shelves','moments','notebook']){
    assert.doesNotMatch(readFileSync('app/'+file+'.js','utf8'),/(?:universe|kout)\.bawes\.net/i)
  }
})
test('the Diwaniya calendar remains personal and rejects invalid dates',()=>{
  const {calendar}=fixture().gather
  const file=calendar('2027-01-01T02:45')
  assert.match(file,/DTSTART:20261231T234500Z\r\nDTEND:20270101T001500Z/)
  assert.doesNotMatch(file,/ATTENDEE|ORGANIZER|LOCATION|https?:/)
  for(const d of ['2027-01-01T02:45\r\nLOCATION:example','2027-02-29T03:30','2028-01-01T24:01'])assert.throws(()=>calendar(d))
})

test('each illustration has a bilingual question, a reveal and a local link to the scene',()=>{
  const {context,story}=fixture()
  vm.runInContext(readFileSync('app/miniatures.js','utf8'),context)
  // Exercise real renderers without a browser or public audio service.
  const shell=readFileSync('app/book.js','utf8')
  const document={querySelector:()=>null}
  Object.assign(context,{document})
  vm.runInContext(shell.slice(0,shell.indexOf("document.addEventListener('click'"))+
    "window.testPage=(v,l)=>{visit=v;lang=l;return {question:pocket(false),back:pocket(true),stage:stage(),text:transcript(),end:finale(v.book.chapter)}};window.resolveRoute=resolve})()",context)
  for(const lang of ['ar','en']){
    for(const c of book){
      for(const scene of c.scenes){
        const {id,object}=scene
        const v=story.open(c.key,id)
        const page=context.window.testPage(v,lang)
        assert(page.question.includes(object[lang][1]))
        assert(!page.question.includes(object[lang][2]))
        assert(page.back.includes(object[lang][2]))
        assert(page.back.includes('#'+lang+'/archive/event/'+id))
        assert(page.text.includes('#'+lang+'/archive/event/'+id))
        for (const html of Object.values(page)) {
          assert.doesNotMatch(html,/href="(?!#)|archive\/source|See evidence|Text & sources|Record & sources|شوف المصدر|النص والمصادر|الوثائق والمصادر/i)
        }
        assert.doesNotMatch(page.back,/undefined/)
        assert.match(page.stage,/id="track"/)
        assert.doesNotMatch(page.end,/diwaniya|universe|kout|data-do="listen"|restart|autoplay/i)
        assert.equal(page.end.includes('data-do="next-story"'),c!==book.at(-1))
        const route=context.window.resolveRoute('#'+lang+'/story/'+id)
        assert.equal(route.scene,id)
        assert.equal(route.to,'play/'+c.key)
        assert(page.text.includes(guide[id][lang]))
      }
    }
  }
})
