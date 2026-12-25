// A single route and a single reading position for both editions.
;(() => {
'use strict'
const {BOOK, story, HISTORY_DATA, moments, sealIcon, GUIDE}=window
const $=q=>document.querySelector(q)
const main=$('#main'), mast=$('#mast'), sheet=$('#sheet'), voice=$('#voice')
const event=id=>HISTORY_DATA.events.find(e=>e.id===id)
const many=(rows,fn)=>rows.map(fn).join('')
const escape=value=>String(value).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m])
const chapter=k=>story.library.get(k)?.chapter
let lang='ar',route='',drawer='',visit,large=false,slow=false,playing=false,loading=false
let generation=0,failure='',timer=0,source='',desired=0,quizIndex=0,choice=-1
const t=(ar,en)=>lang==='ar'?ar:en
const tr=pair=>pair[lang]
const num=n=>String(n).replace(/\d/g,d=>t('٠١٢٣٤٥٦٧٨٩'[d],d))
const ordinal=c=>num(BOOK.indexOf(c)+1)
const clock=s=>num(Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'))
const icons={
  menu:'M3 5h18M3 12h18M3 19h18',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M6 9l2 .4M16 9.4l2-.4',
  next:'M4 12h16m-7-7 7 7-7 7',close:'M5 5l14 14M5 19 19 5',
  play:'M6 4v16l13-8Z',pause:'M6 4h3v16H6zm9 0h3v16h-3z',
  tree:'M9 2h6v5H9zM2 17h6v5H2zm14 0h6v5h-6zM12 7v5m-7 5v-5h14v5',
  shelves:'M2 4h5v16H2zm5 0h5v16H7zm6 1 4-1 5 15-4 1z',
  stamp:'M20 10a8 8 0 1 0-16 0 8 8 0 0 0 16 0M8 17l-1 5 5-2 5 2-1-5M9 10l2 2 4-4',
  sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
  search:'M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0m-2 5 6 6',
  door:'M3 21h18M5 21V10a7 7 0 1 1 14 0v11M12 3v18m3-8h.2',
  pen:'m4 16 12-12q4-3 5 3L9 19l-6 2zm10-10 5 5M9 19l-5-3',
  back:'M20 12H4m7 7-7-7 7-7',check:'m4 12 5 5 11-11',
  rewind:'M3 10a9 9 0 1 1 1 6M3 4v6h6M11 9h4l-3 6'
}
const icon=k=>`<svg class="ic i-${k}" width="24" height="24" viewBox="0 0 24 24" fill="${['pause','play'].includes(k)?'currentColor':'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`
const button=(action,text,cls='',attrs='')=>`<button type="button" class="tap ${cls}" data-do="${action}" ${attrs}>${text}</button>`
const link=(path,title,cls='')=>`<a class="tap ${cls}" href="#${lang}/${path}">${title}</a>`
const title=()=>t('حكايات القناعات','AlQenaei Stories')
const medallion=(k,earned)=>`<span class="medal ${earned?'minted':''}">${sealIcon(k)}</span>`
const badge=`<svg viewBox="0 0 50 54" class="emblem" aria-hidden="true"><path fill="#16635d" d="M3 52V24a22 22 0 0 1 44 0v28z"/><path fill="#fff0cc" d="M9 51V24a16 16 0 0 1 32 0v27z"/><circle cx="25" cy="21" r="9" fill="#e29136"/><path fill="#a33920" d="M8 52V21l12 8v23zm34 0V21L30 29v23z"/><path stroke="#ffda88" stroke-width="3" d="M14 33v3m22-3v3"/><path stroke="#154642" stroke-width="3" d="M0 52h50"/></svg>`
function header(){
  const inStory=!!visit
  mast.innerHTML=`<div class="bar">
    ${inStory?link('stories',icon('back')+t('الحكايات','Stories'),'quiet exit'):link('home',badge+'<span>'+t('القناعات','AlQenaei')+'</span>','brand')}
    <div class="tools">
      ${button('size',large?'A−':'A+','size','dir="ltr" aria-pressed="'+large+'" aria-label="'+t('تكبير الخط','Large text')+'"')}
      ${button('language',t('English','العربية'),'language','lang="'+t('en','ar')+'"')}
      ${button('menu',icon('menu')+'<span>'+t('القائمة','Menu')+'</span>','menu','aria-label="'+t('القائمة','Menu')+'"')}
    </div></div>`
  mast.querySelector('.brand')?.setAttribute('aria-label',t('القناعات','AlQenaei'))
}
const choices=()=>[
  ['home','door',t('البداية','Home')],['stories','book',t('كل الحكايات','All stories')],
  ['tree','tree',t('شجرة العائلة','Family tree')],['archive','shelves',t('الأرشيف','Archive')],
  ['archive/search','search',t('ابحث في السجلّات','Search records')],['passport','stamp',t('دفتر الأختام','My stamps')],
  ['diwaniya','door',t('الديوانية','Diwaniya')],['quiz','book',t('اختبر ذاكرتك','Story quiz')],
  ['archive/contribute','pen',t('اقترح إضافة','Suggest an addition')],['notebook','pen',t('دفتري الخاص','Private notebook')]
]
function resumed(){
  const c=chapter(story.last)
  return c&&story.visits.get(c.key)?.phase!=='end'?c:null
}
function menu(){
  const c=resumed()
  return (c?link('play/'+c.key,icon('book')+t('كمّل ','Continue ')+tr(c.title),'solid'):'')+
    '<nav class="menu-list">'+many(choices(),([path,id,label])=>link(path,icon(id)+label))+'</nav>'
}
function start(k,label,cls='solid'){
  return button('listen',icon('play')+label,cls,'data-key="'+k+'"')
}
function home(){
  const active=resumed()
  const first=active||BOOK.find(c=>!story.finished.has(c.key))||BOOK[0]
  return `<section class="cover">
    <div class="cover-art" role="img" aria-label="${t('طفلان يعبران باباً خشبياً نحو ساحل الكويت، رسم تخيّلي','Two children walk through painted doors towards the Kuwaiti shore, an illustration')}"></div>
    <div class="cover-type">
      <div class="eyebrow ornament">${t('من ذاكرة الكويت','From the heart of Kuwait')}</div>
      <h1>${t('حكايات <em>القناعات</em>','AlQenaei <em>Stories</em>')}</h1>
      <p>${active?t('وقفنا عند','You paused at')+' <b>'+tr(first.title)+'</b>':first!==BOOK[0]?tr(first.hook):t('شلون بدأت مدرسة من يمعة في ديوان؟ افتح الباب واسمع حكاية الشيخ يوسف.','How did a gathering in a Diwan lead to a school? Step inside and meet Sheikh Yusuf.')}</p>
      <div class="front-actions">${start(first.key,active?t('كمّل الحكاية','Continue story'):t('ابدأ الحكاية','Begin the story'))}
      ${link('stories',icon('book')+t('كل الحكايات','All stories'),'outline')}</div>
    </div>
    </section>
    <nav class="entry-links">${link('tree',icon('tree')+t('شجرة العائلة','Family tree'))}${link('archive',icon('shelves')+t('الأرشيف','Archive'))}${link('diwaniya',icon('door')+t('الديوانية','Diwaniya'))}</nav>`
}
function shelf(){
  return `<section class="contents">
    <div class="shelf-head"><h1>${t('الحكايات الثمان','Eight stories')}</h1>${link('passport',icon('stamp')+t('أختامي','Stamps')+' · '+num(story.stamps.size),'outline')}</div>
    <p>${t('ابدأ من الحكاية الأولى أو اختر أي حكاية. تقدر تسمعها أو تقراها على مهلك.','Start at the beginning or choose any story. Listen or read at your own pace.')}</p>
    <ol class="chapters">${many(BOOK,c=>{
      const v=story.visits.get(c.key),current=v&&v.phase!=='end'
      return `<li><a href="#${lang}/play/${c.key}" class="tile">
      <span class="painting art-${c.scenes[0].id}">${medallion(c.key,story.stamps.has(c.key))}</span>
      <span class="tile-label"><span class="eyebrow">${num(BOOK.indexOf(c)+1)} · ${tr(c.place)} · <bdi dir="ltr">${clock(c.audio[lang].duration)}</bdi></span>
      <strong>${tr(c.title)}</strong><span>${tr(c.hook)}</span>
      <b>${current?t('كمّل من مكانك','Continue'):story.finished.has(c.key)?t('اسمعها مرّة ثانية','Revisit story'):t('افتح الحكاية','Open story')} ${icon(current?'play':story.finished.has(c.key)?'check':'next')}</b></span></a></li>`
    })}</ol>
  </section>`
}
function passport(){
  return `<section class="contents stampbook"><h1>${t('دفتر الأختام','My stamps')}</h1>
    <p>${t('كل حكاية فيها شي تجرّبه بيدك. جرّبه وخذ ختمك، أو كمّل الحكاية من غيره.','Try an object in each story to collect its stamp. You can always skip an activity.')}</p>
    <div class="stamp-list">${many(BOOK,c=>link('puzzle/'+c.key,medallion(c.key,story.stamps.has(c.key))+tr(c.title)+(story.stamps.has(c.key)?icon('check'):'')))}</div>
    <label class="save"><input type="checkbox" id="remember" ${story.saved?'checked':''}>${t('احفظ مكاني وأختامي على هذا الجهاز','Save my place and stamps on this device')}</label>
    <p id="save-state" role="status">${saveNote()}</p>
    ${link('stories',t('كل الحكايات','All stories'),'outline')} ${link('quiz',t('اختبر ذاكرتك','Story quiz'),'outline')}</section>`
}
const saveNote=()=>story.saved?t('ألغِ الاختيار لمسح التقدّم المحفوظ.','Uncheck to erase saved progress.'):t('تقدّمك لهالزيارة فقط.','Progress lasts for this visit only.')

const current=()=>visit.book.lines[lang][visit.i]
function eyebrow(c){
  return `<div class="eyebrow">${t('الحكاية','Story')} ${ordinal(c)} ${t('من','of')} ${num(BOOK.length)} · ${tr(c.place)}</div>`
}
function stage(){
  const c=visit.book.chapter
  if(visit.phase==='moment')return activity(c,visit.step)
  if(visit.phase==='end')return finale(c)
  const duration=c.audio[lang].duration
  return `<section class="stage">
    <div class="spread">
      <figure class="picture">
        <div id="art" class="painting"></div>
        <figcaption><span id="date"></span><button type="button" class="look" data-do="object">${icon('search')} <span id="object-label"></span></button></figcaption>
      </figure>
      <div class="reading">
        <div class="running">${eyebrow(c)}<h1>${tr(c.title)}</h1></div>
        <div id="words" dir="${t('rtl','ltr')}"></div>
        <div class="controls">
          <div class="progress" dir="ltr"><bdi id="time"></bdi><input type="range" id="track" min="0" step="0.1" max="${duration}" aria-label="${t('موضع الحكاية','Story position')}"><bdi>${clock(duration)}</bdi></div>
          <div class="player">
            ${visit.read?button('previous',icon('back'),'circle','aria-label="'+t('الفقرة السابقة','Previous paragraph')+'"')+button('forward',icon('next')+t('التالي','Next'),'solid')+button('sound',icon('sound')+t('اسمع','Listen'),'outline'):
              button('rewind',icon('rewind'),'circle','aria-label="'+t('ارجع سبع ثوانٍ','Back seven seconds')+'"')+button('play',playLabel(),'solid')+button('speed',slow?'0.8×':'1×','circle','dir="ltr" aria-label="'+t('سرعة القراءة','Playback speed')+'"')}
          </div>
          <div id="notice" role="status">${failure}</div>
        </div>
      </div>
    </div>
    <nav class="under">
      ${!visit.read?button('read',icon('book')+t('اقرأ على مهلك','Read at my pace')):''}
      ${button('transcript',icon('shelves')+t('النص والمصادر','Text & sources'))}
    </nav></section>`
}
function playLabel(){
  return playing?icon('pause')+t('وقّف','Pause'):icon('play')+(visit.i||visit.part?t('كمّل','Resume'):t('اسمع','Listen'))
}
function sync(){
  if(!visit||visit.phase!=='story'||!$('#words'))return
  const line=current(),time=story.time(visit,lang),box=$('#words')
  const scene=event(line.id)
  if($('#art').dataset.scene!==line.id){
    $('#art').dataset.scene=line.id
    $('#art').className='painting art-'+line.id
    $('#art').setAttribute('role','img')
    $('#art').setAttribute('aria-label',tr(scene.title)+' · '+t('رسم تخيّلي','Illustration'))
    $('#object-label').textContent=objectHere()[lang][0]
    $('#date').textContent=num(tr(scene.date))
  }
  if(box.dataset.i!==String(visit.i)){
    box.dataset.i=visit.i
    box.innerHTML='<p>'+line.words.map(w=>'<span>'+escape(w)+'</span>').join(' ')+'</p>'
    if(visit.read)$('[data-do="previous"]').disabled=!visit.i
  }
  const hot=visit.read?-1:Math.max(0,line.times.findLastIndex(n=>time>=n))
  if(box.dataset.hot!==String(hot)||!box.querySelector('.spoken')){
    box.querySelector('.spoken')?.classList.remove('spoken')
    box.querySelectorAll('span')[hot]?.classList.add('spoken')
    box.dataset.hot=hot
  }
  if(!visit.read){
    const play=$('[data-do="play"]')
    const state=playing?'pause':visit.i||visit.part?'resume':'play'
    if(play.dataset.state!==state){
      play.dataset.state=state
      play.innerHTML=playLabel()
    }
  }
  $('#time').textContent=clock(time)
  const range=$('#track')
  range.value=time
  range.style.setProperty('--position',100*time/Number(range.max)+'%')
  range.setAttribute('aria-valuetext',clock(time))
  const note=failure||(loading?t('لحظة، نجهّز الصوت…','Loading audio…'):'')
  if($('#notice').textContent!==note)$('#notice').textContent=note
}
function activity(c,step,solo=false){
  const done=step===moments.length(c.key)
  return `<section class="activity">
    ${eyebrow(c)}
    <h1>${done?t('أخذت ختم الحكاية','Your story stamp'):t('الحين دورك','Your turn')} ${done?medallion(c.key,true):''}</h1>
    ${moments.render(c.key,lang,step)}
    ${solo?link('passport',t('دفتر الأختام','My stamps'),done?'solid':'outline'):
    button('forward',(done?icon('next'):'')+(done?(visit.book.gate===visit.book.count?t('ختام الحكاية','Finish story'):t('كمّل الحكاية','Continue story')):t('تخطَّ النشاط','Skip activity')),done?'solid':'outline')}
  </section>`
}
function finale(c){
  const next=BOOK[BOOK.indexOf(c)+1]
  return `<section class="ending">
    <div class="souvenir painting art-${c.scenes.at(-1).id}">${medallion(c.key,story.stamps.has(c.key))}</div>
    <div>${eyebrow(c)}<h1>${t('تمّت الحكاية','Story complete')}</h1>
    <p>${tr(c.bridge)}</p>
    ${next?button('next-story','<span><small>'+t('الحكاية التالية','Next story')+'</small>'+tr(next.title)+'</span>'+icon('next'),'solid'):link('passport',icon('stamp')+t('شوف أختامك','See your stamps'),'solid')}
    <div class="end-actions">${link('stories',t('كل الحكايات','All stories'))}${button('transcript',t('النص والمصادر','Text & sources'))}</div></div>
  </section>`
}
function transcript(){
  const c=visit.book.chapter
  return `<div class="transcript">${many(c.scenes,({id},j)=>{
    const e=event(id)
    return `<article id="page-${id}" ${id===current().id?'class="here"':''}>
      <div class="eyebrow">${num(tr(e.date))}</div><h3>${tr(e.title)}</h3>
      <p>${escape(GUIDE[id][lang])}</p>
      ${button('jump',icon('play')+t('اسمع من هنا','Listen from here'),'outline','data-index="'+j+'"')}
      ${link('archive/event/'+id,t('الوثائق والمصادر','Record & sources'))}</article>`
  })}</div>`
}
const objectHere=()=>visit.book.chapter.scenes.find(s=>s.id===current().id).object
function pocket(revealed){
  const item=objectHere()
  const [,question,answer]=tr(item)
  return `<div class="pocket">
    <figure>${window.miniature(item.art)}<figcaption>${t('رسم تخيّلي','Illustration')}</figcaption></figure>
    <h3>${escape(question)}</h3>
    ${revealed?`<p role="status">${escape(answer)}</p>`+link('archive/event/'+current().id,t('شوف المصدر','See evidence'),'outline'):
    button('reveal',t('اقلب البطاقة','Turn the card'),'solid')}
    ${button('return',t('ارجع للحكاية','Back to story'),revealed?'solid':'')}
  </div>`
}
let continueSound=false
function openSheet(which){
  if(!drawer)continueSound=playing
  drawer=which
  stop()
  sync()
  const isMenu=which==='menu'
  const inspecting=which==='object'||which==='answer'
  const heading=isMenu?t('القائمة','Menu'):inspecting?tr(objectHere())[0]:tr(visit.book.chapter.title)
  sheet.innerHTML=`<header class="sheet-head"><h2 id="sheet-name">${heading}</h2>${button('language',t('English','العربية'),'flip-lang')}${button('close',icon('close'),'circle','aria-label="'+t('أغلق','Close')+'"')}</header>${isMenu?menu():inspecting?pocket(which==='answer'):transcript()}`
  if(!sheet.open)sheet.showModal()
  sheet.scrollTop=which==='transcript'?Math.max(0,sheet.querySelector('.here').offsetTop-sheet.querySelector('header').offsetHeight):0
  if(which==='answer')sheet.querySelector('[data-do="return"]').focus({preventScroll:true})
}
function dismiss(){
  if(sheet.open)sheet.close()
  drawer=''
}
function paint(focus=false){
  main.innerHTML=stage()
  sync()
  if(focus){main.focus({preventScroll:true});window.scrollTo(0,0)}
}
function stop(){
  generation++
  clearInterval(timer)
  playing=loading=false
  voice.pause()
  voice.onended=voice.ontimeupdate=voice.onplaying=voice.onerror=voice.onloadedmetadata=voice.onpause=voice.onwaiting=null
  story.persist()
}
function listen(){
  if(!visit||visit.phase!=='story')return
  stop()
  failure=''
  const token=generation, audio=visit.book.chapter.audio[lang]
  const valid=()=>token===generation
  desired=story.time(visit,lang)
  const url=window.INLINE_AUDIO?.[audio.file]||'narration/'+audio.file
  if(source!==audio.file||voice.error){voice.src=url;source=audio.file}
  voice.playbackRate=slow ? .8 : 1
  playing=loading=true
  let lastLine=visit.i
  function update(ended=false){
    if(!valid()||!playing||voice.seeking||(!ended&&loading))return
    story.tick(visit,lang,voice.currentTime,ended)
    if(visit.phase!=='story'){stop();paint(true);return}
    if(visit.i!==lastLine){lastLine=visit.i;story.persist()}
    sync()
  }
  function problem(){
    if(!valid())return
    stop()
    failure=t('ما اشتغل الصوت. جرّب مرّة ثانية أو اقرأ على مهلك.','Audio unavailable. Retry or read at your pace.')
    sync()
  }
  const position=()=>{if(valid())voice.currentTime=desired}
  if(voice.readyState>=1)position()
  else voice.onloadedmetadata=position
  voice.onplaying=()=>{if(valid()){loading=false;update()}}
  voice.onwaiting=()=>{if(valid()){loading=true;sync()}}
  voice.onpause=()=>{if(valid()&&voice.paused&&!voice.ended&&!voice.seeking&&!loading){stop();sync()}}
  voice.ontimeupdate=()=>update()
  voice.onended=()=>{if(voice.ended)update(true)}
  voice.onerror=problem
  timer=setInterval(()=>update(),85)
  sync()
  voice.play().catch(problem)
}
function jumpTo(seconds){
  const resume=playing
  stop()
  story.locate(visit,lang,Math.min(seconds,visit.book.chapter.audio[lang].duration-.08))
  if(resume)listen()
  else sync()
}

const questions=[
 ['dhow','شنو كان في صناديق البوم مرزوق؟','What filled the cases aboard Marzouq?',[['قهوة','Coffee'],['شمع','Wax'],['لؤلؤ','Pearls']],1],
 ['magazine','شنو اللي شجّع بدر على تعلّم الطيران؟','What inspired Badr to learn to fly?',[['مجلّة','A magazine'],['رسالة','A letter'],['لوحة','A painting']],0],
 ['sisters','بأي اسمين غير اسم الأب عُرف البيت الثامن؟','Which names also appear for house eight?',[['فاطمة ولولوة','Fatima and Lulwa'],['مريم وصالحة','Maryam and Salha'],['حصّة وشريفة','Hessa and Sharifa']],2],
 ['diwan','كم روبية تعهّد بها الشيخ يوسف؟','How many rupees did Sheikh Yusuf pledge?', [['عشر','Ten'],['خمسون','Fifty'],['مئة','One hundred']],1],
 ['churchgate','وين استأجر عيسى مقرّ المدرسة؟','Where did Issa rent premises for a school?',[['تشرش غيت','Churchgate'],['البصرة','Basra'],['المنامة','Manama']],0]
]

function quiz(){
  const [id,ar,en,options,answer]=questions[quizIndex],correct=choice===answer
  return `<section class="activity quiz">
    <div class="eyebrow">${t('السؤال','Question')} ${num(quizIndex+1)} / ${num(questions.length)}</div>
    <h1>${t(ar,en)}</h1>
    <div class="painting art-${id}"></div>
    <div>${many(options,(pair,i)=>button('answer',t(...pair),i===choice?'solid':'outline','data-option="'+i+'"'))}</div>
    <p role="status">${correct?t('صح!','That’s right!'):choice>=0?t('جرّب مرّة ثانية','Try again'):''}</p>
    ${correct?quizIndex===questions.length-1?link('passport',t('دفتر الأختام','My stamps'),'solid'):button('more',t('السؤال التالي','Next question'),'solid'):''}
    ${link('archive/event/'+id,t('شوف الدليل','See evidence'))}</section>`
}
function resolve(hash){
  const [language,section,id,part]=hash.slice(1).split('/')
  const languageCode=language==='en'?'en':'ar'
  const slug=(id||'').match(/^[a-z0-9-]+$/)?.[0]||''
  const sub=(part||'').match(/^[a-z0-9-]+$/)?.[0]||''
  const path=[section,slug,sub].filter(Boolean).join('/')
  let to='home',scene=''
  switch(section){
    case 'play':case 'chapter':
      to=chapter(slug)?'play/'+slug:'stories';break
    case 'story':case 'journey':{
      scene=section==='story'?slug:sub
      const c=story.find(scene)||chapter(({women:'market',diwan:'school',overseas:'sea',houses:'door'})[slug])
      to=c?'play/'+c.key:'stories';break
    }
    case 'atlas':to=slug?'archive/place/'+slug:'archive/places';break
    case 'library':case 'timeline':case 'about':case 'contribute':to='archive/'+path;break
    case 'puzzle':to=chapter(slug)?'puzzle/'+slug:'passport';break
    case 'tree':case 'notebook':case 'archive':case 'diwaniya':case 'stories':case 'passport':case 'quiz':to=path;break
  }
  return {languageCode,to,scene}
}
const url=()=> '#'+lang+'/'+route
let puzzleStep=0
function render(){
  const [page,key]=route.split('/')
  document.documentElement.lang=lang
  document.documentElement.dir=t('rtl','ltr')
  document.body.dataset.page=page
  window.Notebook.beforeRoute()
  header()
  switch(page){
    case 'play':paint();break
    case 'stories':main.innerHTML=shelf();break
    case 'passport':main.innerHTML=passport();break
    case 'tree':main.innerHTML=window.lineage.render(key,lang);window.lineage.mount();break
    case 'notebook':main.innerHTML='<div id="notebook"></div>';window.Notebook.mount($('#notebook'),lang);break
    case 'archive':main.innerHTML=window.shelves.render(route,lang);window.shelves.mount();break
    case 'diwaniya':main.innerHTML=window.gather.render(route,lang);window.gather.mount();break
    case 'puzzle':main.innerHTML=activity(chapter(key),puzzleStep,true);break
    case 'quiz':main.innerHTML=quiz();break
    default:main.innerHTML=home()
  }
  document.title=page==='home'?title():(visit?tr(visit.book.chapter.title):main.querySelector('h1')?.textContent||'')+' · '+title()
}
function navigate(hash,play=false,openAgain=false){
  dragging=false
  stop()
  dismiss()
  failure=''
  const {languageCode,to,scene}=resolve(hash)
  lang=languageCode
  route=to
  const [page,id]=to.split('/')
  if(page==='puzzle')puzzleStep=0
  if(page==='quiz'){choice=-1;quizIndex=0}
  visit=page==='play'?story.open(id,scene):null
  if(visit&&visit.phase==='end'&&(play||openAgain)){
    story.seek(visit,0)
    visit.step=0;visit.passed=false
  }
  if(visit&&play)visit.read=false
  if(location.hash!==url())history.replaceState(null,'',url())
  render()
  main.focus({preventScroll:true})
  window.scrollTo(0,0)
  if(play)listen()
  story.persist()
}
function go(path,play=false,read=false){
  const hash='#'+lang+'/'+path
  if(location.hash!==hash)history.pushState(null,'',hash)
  navigate(hash,play,true)
  if(read&&visit){visit.read=true;paint()}
}
function language(){
  const resume=playing,y=window.scrollY
  stop()
  failure=''
  lang=t('en','ar')
  history.replaceState(null,'',url())
  render()
  if(drawer)openSheet(drawer)
  else if(resume)listen()
  window.scrollTo(0,y)
}
function advance(){
  if(visit){
    story.turn(visit)
    paint()
  }else{
    const k=route.split('/')[1]
    puzzleStep=Math.min(puzzleStep+1,moments.length(k))
    if(puzzleStep===moments.length(k)){story.stamps.add(k);story.persist()}
    main.innerHTML=activity(chapter(k),puzzleStep,true)
  }
  main.querySelector('[data-act],.activity .solid')?.focus({preventScroll:true})
}
function action(btn){
  const a=btn.dataset.do
  switch(a){
    case 'menu':openSheet('menu');break
    case 'object':openSheet('object');break
    case 'reveal':openSheet('answer');break
    case 'return':dismiss();if(continueSound)listen();break
    case 'transcript':openSheet('transcript');break
    case 'close':dismiss();break
    case 'size':
      large=!large
      document.documentElement.classList.toggle('large',large)
      header()
      $('[data-do="size"]').focus({preventScroll:true})
      break
    case 'language':language();break
    case 'listen':go('play/'+btn.dataset.key,true);break
    case 'play':if(playing){stop();sync()}else listen();break
    case 'speed':slow=!slow;voice.playbackRate=slow ? .8 : 1;btn.textContent=slow?'0.8×':'1×';break
    case 'rewind':jumpTo(Math.max(0,story.time(visit,lang)-7));break
    case 'previous':story.seek(visit,visit.i-1);sync();break
    case 'read':stop();failure='';visit.read=true;paint();$('[data-do="forward"]').focus({preventScroll:true});break
    case 'sound':visit.read=false;paint();listen();break
    case 'forward':{
      const wasActivity=visit.phase==='moment'
      story.forward(visit)
      if(wasActivity||visit.phase!=='story'){paint(true);if(!visit.read)listen()}
      else sync()
      story.persist()
      break
    }
    case 'jump':{
      dismiss()
      const j=Number(btn.dataset.index)
      story.locate(visit,lang,visit.book.chapter.audio[lang].starts[j])
      visit.read=false;paint(true);listen();break
    }
    case 'next-story':go('play/'+BOOK[BOOK.indexOf(visit.book.chapter)+1].key,!visit.read,visit.read);break
    case 'answer':choice=Number(btn.dataset.option);main.innerHTML=quiz();break
    case 'more':quizIndex++;choice=-1;main.innerHTML=quiz();break
  }
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-do]')
  if(btn){action(btn);return}
  if(e.target.closest('[data-act]')){advance();return}
  const a=e.target.closest('a[href^="#"]')
  if(!a||e.defaultPrevented||e.ctrlKey||e.altKey||e.shiftKey||e.metaKey||e.button!==0)return
  if(a.hash==='#main'){e.preventDefault();main.focus();return}
  if(a.hash.startsWith('#'+lang+'/')){
    e.preventDefault()
    go(a.hash.slice(4))
  }
})
document.addEventListener('change',e=>{
  if(e.target.id==='remember'){
    const saved=story.remember(e.target.checked)
    e.target.checked=story.saved
    $('#save-state').textContent=saved?saveNote():t('تعذّر تعديل الحفظ. تحقّق من إعدادات المتصفّح.','Could not change saved data. Check your browser settings.')
  }
})
let dragging=false
document.addEventListener('input',e=>{
  if(e.target.id!=='track')return
  if(!dragging){dragging=playing?'play':'pause';stop()}
  story.locate(visit,lang,Math.min(+e.target.value,visit.book.chapter.audio[lang].duration-.08))
  sync()
})
document.addEventListener('change',e=>{
  if(e.target.id!=='track')return
  if(!dragging)jumpTo(+e.target.value)
  if(dragging==='play')listen()
  dragging=false
})
sheet.addEventListener('cancel',()=>{drawer=''})
sheet.addEventListener('click',e=>{
  if(e.target!==sheet)return
  const r=sheet.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()
})
window.addEventListener('keydown',e=>{
  if(e.defaultPrevented||sheet.open||e.target.closest('input,textarea,select,[contenteditable]'))return
  if(e.key==='/'||((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k')){
    e.preventDefault()
    go('archive/search')
    $('[data-sh-query]')?.focus()
  }
})
window.addEventListener('hashchange',()=>{if(location.hash!==url())navigate(location.hash)})
window.addEventListener('pagehide',()=>{stop();sync()})
navigate(location.hash)
})()
