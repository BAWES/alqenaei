(() => {
'use strict'
const {people,places,events,sources}=window.HISTORY_DATA
const {branches,collections}=window.CATALOG
const $=s=>document.querySelector(s)
const main=$('main'), dialog=$('#find')
const by=(list,id)=>list.find(x=>x.id===id)
const join=(list,fn)=>list.map(fn).join('')
const person=id=>by(people,id)
let lang=location.hash.startsWith('#en/')?'en':'ar', route=''
const t=(ar,en)=>lang==='ar'?ar:en
const label=pair=>pair[lang]
const num=n=>String(n).replace(/\d/g,d=>lang==='ar'?'٠١٢٣٤٥٦٧٨٩'[d]:d)
const pad=n=>num(('0'+n).slice(-2))
const escape=v=>String(v).replace(/[<>&"']/g,m=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[m]))
const link=(path,title,cls='')=>`<a class="${cls}" href="#${lang}/${path}">${title}</a>`
const ext=(url,title)=>`<a class="external" dir="auto" href="${escape(url)}" rel="noopener noreferrer" target="_blank">${title}${icon('out')}</a>`
const shapes={
 play:'M6.5 4 19 12 6.5 20Z',pause:'M6 4h4v16H6zM14 4h4v16h-4z',
 next:'M5 5l10 7L5 19ZM18 5h1v14h-1Z',previous:'M19 5 9 12l10 7ZM5 5h1v14H5Z',
 queue:'M3 6h18M3 12h10M3 18h8M16 14l5 3-5 3Z',back:'M21 12H3m7-7-7 7 7 7',
 mail:'M2 5h20v14H2ZM2 5l10 8L22 5',
 coffee:'M3 8h14v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6ZM17 9h1a3 3 0 1 1 0 6h-1M6 2v3m5-3v3',
 search:'M20.5 20.5 16 16 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
 arrow:'M3 12h17m-6-6 6 6-6 6',out:'M5 19 19 5M7 5h12v12',
 close:'m5 5 14 14M19 5 5 19',menu:'M3 6h18M3 12h18M3 18h18',
 tree:'M9 3h6v5H9zM2 16h7v5H2zM15 16h7v5h-7zM12 8v4m-7 4v-4h14v4',
 clock:'M12 4a8 8 0 1 1-7.9 9M3 5v5h5M12 7v5l3 2M3 10Q6 3 12 4',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 globe:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',
 map:'M2 5l7-2 6 2 7-2v16l-7 2-6-2-7 2zM9 3v16m6-14v16',
 down:'M12 3v13m-6-6 6 6 6-6M4 17v4h16v-4',
 print:'M7 8V3h10v5M7 17H3V8h18v9h-4M7 14h10v7H7z',
}
function icon(id){return `<svg class="i ${id}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${shapes[id]}"/></svg>`}
function brand(){
 return link('home',`<svg viewBox="0 0 66 66" aria-hidden="true" width="57" height="57" fill="currentColor">
 <path d="M3 53Q-2 10 33 2Q68 10 63 53Q33 70 3 53Z" fill="none" stroke="currentColor" stroke-width="1.6"/>
 <path d="M31 23Q33 41 27 52h12q-6-15-4-29ZM33 26Q22 15 33 7q10 10 0 19Z"/>
 ${[-1,1].map(sign=>`<g transform="translate(33,26) scale(${sign},1)"><path d="M0 0Q6-17 19-10Q18-4 0 0M0 1Q16-8 23 3Q18 10 0 1M0 2Q16 3 14 16Q5 14 0 2"/><circle cx="6" cy="19" r="2"/></g>`).join('')}
 <path d="M9 48q8-3 16 2t14 0t17-2M9 53q7-3 16 2t14 0t17-2" stroke="currentColor" stroke-width="2.2" fill="none"/></svg>
 <span>${t('ذاكرة القناعات','AlQenaei')}<small>${t('A L Q E N A E I','Family archive')}</small></span>`,'brand')
}
const nav=()=>[
 ['home',t('الرئيسية','Home')],['timeline',t('الحكايات','Stories')],['tree',t('شجرة العائلة','Family tree')],
 ['atlas',t('الأماكن','Places')],['diwaniya',t('الديوانية','Diwaniya')],['library',t('المكتبة','Library')]
]
let big=false, currentShelf=0
const guide=window.GUIDE, tracks=window.TRACKS
const narr=window.createPlayer({t,icon,link,person,event:id=>by(events,id),language:()=>lang,art,tracks,guide,events})

function header(active){
 const links=join(nav(),([url,title])=>link(url,title,url===active?'current':''))
 $('#mast').innerHTML=`<div class="wrap nav">${brand()}<nav id="navigation" aria-label="${t('الصفحات','Pages')}">${links}
 <div class="more">${link('contribute',t('شاركنا حكاية','Contribute'))}${link('about',t('عن المشروع','About'))}${link('notebook',t('دفتري الخاص','Private notebook'))}</div></nav>
 <div class="tools">
 <button data-search aria-label="${t('البحث','Search')}">${icon('search')}</button>
 <button data-size aria-pressed="${big}" aria-label="${t('تكبير الخط','Large text')}" title="${t('تكبير الخط','Large text')}"><span aria-hidden="true">${t('ع','A')}<sup>+</sup></span></button>
 <button class="language" data-lang lang="${t('en','ar')}">${t('English','العربية')}</button>
 <button id="hamb" aria-controls="navigation" aria-expanded="false" aria-label="${t('القائمة','Menu')}">${icon('menu')}</button></div></div>`
 $('footer').innerHTML=`<div class="wrap foot">${brand()}
 <p>${t('مشروع عائلي مستقل. المشاهد والأصوات توضيحية ومولّدة بالذكاء الاصطناعي.','Independent family project. Scenes and narration are AI interpretations.')}</p>
 <div>${link('contribute',t('شاركنا حكاية','Contribute'))} ${link('notebook',t('دفتري الخاص','Private notebook'))}</div>
 <div>${link('about',t('عن المشروع والخصوصية','About & privacy'))} ${link('library/sources',t('المراجع','Sources'))}</div></div>`
}
const topics=()=>({women:t('نساء من العائلة','Women’s lives'),community:t('الفريج والديوان','Community'),trade:t('التجارة والبحر','Maritime trade'),heritage:t('ذاكرة الفريج','Heritage'),education:t('التعليم','Education')})
const evidence=()=>({account:t('رواية منقولة','Reported account'),report:t('بحث أو تقرير','Research or reporting'),document:t('سجلّ منشور','Published record')})
function art(e){
 return ({origins:11,manama:7,manuscript:6,shop:1,waqf:1,bequest:6,hamdan:7,mecca:6,house:2,mosque:7,basra:10,lessons:13,diwan:0,school:5,summer:13,bombay:12,magazine:8,council:5,dhow:4,harbour:3,'schools-india':3,sisters:2,street:5,churchgate:3,television:9,documents:13,door:7,ghabga:0,lecture:13})[e.id]??4
}
const arrow=()=>icon('arrow')
const lead=(kicker,heading,sub='')=>`<div class="lead"><span class="kicker">${kicker}</span><h1>${heading}</h1>${sub?`<p>${sub}</p>`:''}</div>`
const displays=['diwan','sisters','bombay','magazine','shop','television','origins','manuscript','dhow','school','basra','door']
const visit=['diwan','sisters','bombay','magazine','waqf']
function readButton(e,style='btn'){
 return `<button data-listen="${e.id}" aria-label="${t('استمع إلى','Listen to')} ${label(e.title)}" class="${style}">
 ${icon('play')}<span>${t('استمع','Listen')}</span> <bdi>${narr.time(e.id)}</bdi></button>`
}
function card(e){
 return `<article class="tale"><div class="art scene${art(e)}">
 ${readButton(e,'soundtag')}</div>
 <div class="tagline"><span>${topics()[e.topic]}</span><i></i><time>${num(label(e.date))}</time></div>
 <h3>${link('story/'+e.id,label(e.title))}</h3></article>`
}
function shelf(){
 const items=displays.slice(currentShelf*4,currentShelf*4+4)
 return join(items,key=>card(by(events,key)))
}
function heading(title,href,all){
 return `<div class="sectionhead"><h2>${title}</h2><span></span>${link(href,all+arrow(),'textlink')}</div>`
}
function trailCards(){
 return `<div class="tours">${join(trails,([key,pic,ar,en,order])=>link('journey/'+key,
 `<div class="art scene${pic}"></div><div><small>${num(order.length)} ${t('محطات','stops')}</small><h3>${t(ar,en)}</h3></div>${arrow()}`))}</div>`
}
function home(){
 return `<section class="opening"><div class="wrap"><div class="welcome">
 <div class="eyebrow">${t('متحف العائلة','Family museum')}<i></i>${t('الكويت','Kuwait')}</div>
 <h1>${t('ذاكرة القناعات','AlQenaei')}</h1>
 <p>${t('من بيوت الفريج إلى موانئ الهند، اسمع حكايات عائلة القناعات واكتشف صلاتها عبر الأجيال.','From the lanes of old Kuwait to the ports of India, hear the stories of a family across generations.')}</p>
 <div class="actions"><button class="btn brass" data-tour="visit">${icon('play')}${t('ابدأ الجولة الصوتية','Start audio tour')}</button>
 ${link('tree',icon('tree')+t('شجرة العائلة','Family tree'),'btn outline')}</div>
 </div></div></section>
 <div class="wrap">
 <section class="home-block">${heading(t('حكايات مختارة','Featured stories'),'timeline',t('كل الحكايات','All stories'))}
 <div class="artwall" id="shelf" aria-live="polite">${shelf()}</div>
 <div class="pagers"><button data-shelf="-1" aria-label="${t('الحكايات السابقة','Previous stories')}">${arrow()}</button>
 <span id="position" dir="ltr">${pad(currentShelf+1)} / ${pad(displays.length/4)}</span>
 <button data-shelf="1" aria-label="${t('المزيد من الحكايات','More stories')}">${arrow()}</button></div></section>
 <section class="doorways">${join([['tree','tree',t('شجرة العائلة','Family tree'),t('تتبّع صلة بين اسمين','Trace a connection')],['atlas','map',t('أطلس العائلة','Family atlas'),t('اكتشف الحكايات على الخريطة','Explore the map')],['diwaniya','coffee',t('الديوانية','Diwaniya'),t('بطاقات للقراءة مع الأهل','Family conversation cards')]],([path,i,a,b])=>link(path,icon(i)+`<div><h3>${a}</h3>${b}</div>`+arrow()))}</section>
 <section class="home-block">${heading(t('جولات صوتية','Guided tours'),'journey/women',t('اختر جولة','Choose a tour'))}${trailCards()}</section>
 <section class="family"><span class="kicker">${t('اختبر ذاكرتك','Test your memory')}</span><h2>${t('شنو كان على متن البوم مرزوق؟','What was aboard the dhow Marzouq?')}</h2>
 <p>${t('خمسة أسئلة من حكايات الأسرة. جرّبها بروحك أو مع الأهل.','Five questions from the collection. Play alone or with family.')}</p>
 ${link('quiz',t('ابدأ المسابقة','Play the quiz')+arrow(),'btn')}</section>
 <section class="sendline"><h2>${t('تعرف حكاية ثانية؟','Know another story?')}</h2>${link('contribute',t('شاركنا حكاية','Contribute a story')+arrow(),'textlink')}</section></div>`
}

function refs(ids,locator){
 return `<section class="refs"><h3>${t('المصادر','Sources')}</h3>${locator?`<p>${label(locator)}</p>`:''}
 ${join(ids,id=>{const s=by(sources,id);return ext(s.url,label(s.title))})}</section>`
}
const chips=(records,path)=>`<div class="chips">${join(records,r=>link(path+'/'+r.id,label(r.name)))}</div>`
const entries=items=>join(items,e=>link('story/'+e.id,`<time>${label(e.date)}</time><div><span class="meta">${topics()[e.topic]}</span><h3>${label(e.title)}</h3></div>${arrow()}`,'entry'))
function story(e){
 const idx=events.indexOf(e),prev=events[idx-1],next=events[idx+1]
 const excerpt=guide[e.id][lang]
 return `<div class="wrap page exhibition">
 <div class="backline">${link('timeline',icon('back')+t('جميع الحكايات','All stories'),'textlink')}
 <span>${pad(idx+1)} / ${num(events.length)}</span></div>
 <article class="spotlight"><div class="painting"><div class="art scene${art(e)}"></div><small>${t('رسم تخيّلي حديث','Contemporary illustration')}</small></div>
 <div><div class="eyebrow">${topics()[e.topic]} <i></i> ${num(label(e.date))}</div>
 <h1>${label(e.title)}</h1>
 <div class="actions">${readButton(e)}<button data-tour="all" data-start="${e.id}" class="textlink">${icon('queue')}${t('استماع متواصل','Play in order')}</button></div>
 <p class="spoken" data-caption="${e.id}">${narr.script(excerpt)}</p>
 <small>${t('تعليق صوتي مولّد بالذكاء الاصطناعي · أبو صقر','AI narration · Georgia')}</small></div></article>
 <div class="context"><article><div class="eyebrow">${evidence()[e.evidence]}</div>
 <h2>${t('وراء الحكاية','Behind the story')}</h2><p class="prose">${label(e.text)}</p>
 ${refs(e.sources,e.locator)}
 <div class="actions"><button class="textlink" data-print>${icon('print')} ${t('طباعة','Print')}</button>
 ${link('contribute/'+e.id,t('إضافة أو تصحيح','Suggest a change'),'textlink')}</div></article>
 <aside>${e.people.length?`<h3>${t('أسماء في الشجرة','People in the tree')}</h3>${chips(e.people.map(person),'tree')}`:''}
 <h3>${t('على الخريطة','On the map')}</h3>${chips(e.places.map(id=>by(places,id)),'atlas')}
 ${e.id==='bequest'?link('tree/l-maryam-waqf',t('وثيقة أخرى عن وقف بيت مريم','A separate house endowment by Maryam')+arrow(),'textlink'):''}
 <h3>${t('اكتشف أيضاً','Explore next')}</h3>
 ${entries(events.filter(x=>x.topic===e.topic&&x!==e).slice(0,2))}</aside></div>
 <div class="twoway">${prev?link('story/'+prev.id,`<small>${t('السابقة','Previous')}</small>${label(prev.title)}`):'<span></span>'}
 ${next?link('story/'+next.id,`<small>${t('التالية','Next')}</small>${label(next.title)}`):link('quiz',t('اختبر ذاكرتك','Try the quiz'))}</div></div>`
}
let pick='all',eraYear=0,layout='gallery'
function timeline(){
 const era=`<select id="era" aria-label="${t('الفترة','Period')}"><option value="0">${t('كل الفترات','Every period')}</option>${join([1700,1800,1900,2000],y=>`<option value="${y}" ${y===eraYear?'selected':''}>${num(y)} – ${num(y+99)}</option>`)}</select>`
 return `<div class="wrap page">
 <div class="headingpair">${lead(t('متحف العائلة','Family museum'),t('حكايات العائلة','Family stories'))}
 <button class="btn" data-tour="filter">${icon('play')}${t('استمع بالترتيب','Listen in order')}</button></div>
 <div class="tabs modes">
 <button data-layout="gallery" aria-pressed="${layout==='gallery'}">${t('المعرض','Gallery')}</button>
 <button data-layout="list" aria-pressed="${layout==='list'}">${t('الخط الزمني','Timeline')}</button>
 ${link('journey/women',t('الجولات','Tours'))}${link('quiz',t('المسابقة','Quiz'))}</div>
 <div class="filters"><div class="chips" id="topics">${join(Object.entries({all:t('الكل','All'),...topics()}),([id,text])=>`<button data-topic="${id}" aria-pressed="${id===pick}">${text}</button>`)}</div>${era}</div>
 <div id="rows"></div></div>`
}
function filtered(){
 return events.filter(e=>(pick==='all'||pick===e.topic)&&(!eraYear||Math.floor(e.year/100)*100===eraYear))
}
function filter(){
 pick=$('#topics [aria-pressed=true]').dataset.topic
 eraYear=Number($('#era').value)
 const items=filtered()
 const play=$('[data-tour="filter"]')
 if(play)play.disabled=!items.length
 $('#rows').innerHTML=`<p role="status">${t('عدد الحكايات','Stories')} · ${num(items.length)}</p>`+
 (items.length?(layout==='gallery'?`<div class="artwall">${join(items,card)}</div>`:entries(items)):`<p>${t('جرّب فترة أو موضوعاً آخر.','Try another time period or topic.')}</p>`)
 narr.reflect()
}
function contribute(id){
 const e=by(events,id)
 const address='Khalid@bawes.net'
 const subject=t('ذاكرة القناعات','AlQenaei')+(e?' · '+label(e.title):'')
 const body=t('موضوع الرسالة (حكاية أو تصحيح أو طلب إزالة)\\n\\nالمصدر أو المرجع إن وُجد\\n\\nكيف تفضّل أن نتواصل معك؟','Topic (story, correction or removal)\\n\\nSource or reference, if available\\n\\nHow may we follow up?').replaceAll('\\n','\r\n')
 return `<div class="wrap page measure">${lead(t('بريد المشروع','Contact the archive'),t('شاركنا حكاية','Share a story'))}
 <div class="art scene6"></div>
 ${e?`<h3>${label(e.title)}</h3>`:''}
 <p>${t('هل تذكر حكاية أو عندك مصدر أو تصحيح؟ تقدر تراسل خالد. نرحّب أيضاً بطلبات إزالة المحتوى.','Have a story, a source or a correction? Email Khalid directly. You can also request a removal.')}</p>
 <p>${t('يفتح الزر مسوّدة في تطبيق البريد. راجعها وأرسلها بنفسك. لا يُرفق شيء من دفترك، ولا ننشر رسالتك تلقائياً.','The button opens a draft in your mail app. Review it and press Send yourself. No notebook entries are attached. Messages are never posted automatically.')}</p>
 <p class="privacy">${t('لخصوصية الأسرة، لا ترسل بيانات أطفال أو عناوين أو وثائق خاصة أو تفاصيل عن الأحياء بلا إذن. ابدأ بوصف مختصر.','Start with a short description. Keep children’s details, addresses and private documents out of email. Ask before naming living people.')}</p>
 <a class="btn" href="mailto:${address}?subject=${encodeURIComponent(subject)}&amp;body=${encodeURIComponent(body)}">${icon('mail')} ${t('افتح البريد','Open mail app')}</a>
 <p>${t('إذا لم يفتح تطبيق البريد، اكتب إلى','If your mail app doesn’t open, write to')} <bdi class="address">${address}</bdi></p>
 </div>`
}
// The quiz draws only on published facts and never asks a relative to identify themselves.
const questions=[
 ['dhow','شنو كان في صناديق البوم مرزوق؟','What filled the cases aboard Marzouq?',[['قهوة','Coffee'],['شمع','Wax'],['لؤلؤ','Pearls']],1],
 ['magazine','شنو اللي شجّع بدر على تعلّم الطيران؟','What inspired Badr to learn to fly?',[['مجلّة','A magazine'],['رسالة','A letter'],['لوحة','A painting']],0],
 ['sisters','بأي اسمين غير اسم الأب عُرف البيت الثامن؟','Which names also appear for house eight?',[['فاطمة ولولوة','Fatima and Lulwa'],['مريم وصالحة','Maryam and Salha'],['حصّة وشريفة','Hessa and Sharifa']],2],
 ['diwan','كم روبية تعهّد بها الشيخ يوسف؟','How many rupees did Sheikh Yusuf pledge?', [['عشر','Ten'],['خمسون','Fifty'],['مئة','One hundred']],1],
 ['churchgate','وين استأجر عيسى مقرّ المدرسة؟','Where did Issa rent premises for a school?',[['تشرش غيت','Churchgate'],['البصرة','Basra'],['المنامة','Manama']],0]
]
let answers=[]
function quiz(){
 const i=answers.length
 if(i===questions.length){
   return `<div class="wrap page measure">${lead(t('ختام المسابقة','Quiz complete'),t('أحسنتم!','Well played!'))}
   <p>${t('الإجابات الصحيحة','Correct answers')} · ${num(answers.filter((a,j)=>questions[j][4]===a).length)} / ${num(i)}</p>
   <button class="btn" data-again>${t('العب مرة ثانية','Play again')}</button>
   ${entries(questions.map(q=>by(events,q[0])))}</div>`
 }
 const [id,ar,en,choices]=questions[i]
 return `<div class="wrap page measure quiz">
 <div class="eyebrow">${t('اختبر ذاكرتك','Test your memory')} · ${num(i+1)} / ${num(questions.length)}</div>
 <div class="art scene${art(by(events,id))}"></div><h1>${t(ar,en)}</h1>
 <div id="choices">${join(choices,([a,b],j)=>`<button data-answer="${j}">${t(a,b)}</button>`)}</div>
 <div role="status" id="feedback"></div></div>`
}
function answer(choice){
 const [id,,,options,key]=questions[answers.length]
 const right=choice===key,e=by(events,id)
 for(const btn of document.querySelectorAll('[data-answer]')){
   btn.disabled=true
   if(+btn.dataset.answer===key)btn.classList.add('correct')
 }
 const feedback=$('#feedback')
 feedback.innerHTML=`<h2>${right?t('صح!','That’s right!'):t('الإجابة هي ','The answer is ')+t(...options[key])}</h2>
 <p>${guide[id][lang]}</p><div class="actions">
 <button class="btn" data-next-question="${choice}">${answers.length===questions.length-1?t('النتيجة','See results'):t('السؤال التالي','Next question')} ${arrow()}</button>
 ${readButton(e)}${link('story/'+id,t('اقرأ الحكاية','Read the story'),'textlink')}</div>`
 $('[data-next-question]').focus()
}

const parents=p=>[p.father,p.mother].filter(Boolean).map(person)
const children=p=>people.filter(x=>x.father===p.id||x.mother===p.id)
function paths(start,finish){
 // Walk recorded edges only. Report steps rather than inventing a kinship term.
 const q=[[start]],seen=new Set([start])
 for(const chain of q){
   const current=chain.at(-1)
   if(current===finish)return chain
   for(const neighbor of [...parents(current),...children(current)]){
     if(!seen.has(neighbor)){seen.add(neighbor);q.push([...chain,neighbor])}
   }
 }
 return []
}
function connection(a,b){
 const chain=paths(a,b)
 if(!chain.length)return t('لا يظهر في السجلات المختارة مسار بين الاسمين. قد تكون الصلة غير موثّقة هنا.','No path in this selection. There may be links we have not documented.')
 return join(chain,(p,i)=>{
   const previous=chain[i-1]
   const step=!i?'':previous.father===p.id?t('الأب','Father'):previous.mother===p.id?t('الأم','Mother'):
     p.father===previous.id?t('من أبناء الأب','Child via father'):t('من أبناء الأم','Child via mother')
   return (i?`<small>${step}</small>`:'')+link('tree/'+p.id,label(p.name))
 })
}
function choose(id,selected,text){
 return `<label class="pick">${text}<select id="${id}">${join([...people].sort((a,b)=>label(a.name).localeCompare(label(b.name),lang)),p=>
 `<option value="${p.id}" ${selected===p.id?'selected':''}>${label(p.name)}</option>`)}</select></label>`
}
function tree(id){
 const p=person(id)||person('yusuf')
 const group=id==='branches'||by(branches,id),compare=id==='compare'
 const navs=[['tree',t('الشجرة التفاعلية','Interactive tree')],['tree/branches',t('فهرس الفروع','Branch index')],['tree/compare',t('صلة القرابة','Find a link')]]
 const title=lead(t('سجلّ الأنساب','Family records'),t('شجرة العائلة','Family tree'))
 const tabs=`<div class="tabs">${join(navs,([u,n],i)=>link(u,n,(group?1:compare?2:0)===i?'current':''))}</div>`
 return `<div class="wrap page">${title}${tabs}${group?indexOfBranches(id):compare?finder():['people','women'].includes(id)?directory(id):profile(p)}</div>`
}
function directory(key){
 const ids=['l-moudhi','l-latifa-mutawa','l-maryam-waqf','l-salha','l-munira-badr','l-hessa','l-sharifa','fatima','fatima-badr','lulwa','aisha']
 const all=key==='women'?ids.map(person):[...people].sort((a,b)=>label(a.name).localeCompare(label(b.name),lang))
 return `<div class="headingpair"><h2>${key==='women'?t('نساء في السجلّ','Women in the records'):t('سجلّ الأسماء','People')}</h2>
 ${key==='women'?link('tree/people',t('الجميع','Everyone'),'textlink'):link('tree/women',t('نساء في السجلّ','Women in the records'),'textlink')}</div>
 <label class="person-query">${t('ابحث عن اسم','Find a name')} <input id="person-filter" type="search" autocomplete="off"></label>
 <section id="people-list">${join(all,p=>link('tree/'+p.id,
 `<div><h3>${label(p.name)}</h3><small>${p.branch?label(by(branches,p.branch).name):t('من السجل','From the archive')}</small></div>`+arrow()))}</section>
 <p id="person-none" hidden>${t('لا نتائج','No matches')}</p>`
}
function finder(){
 return `<div class="measure"><h2>${t('شنو يقرب لي؟','How are they related?')}</h2>
 <p>${t('اختر اسمين لعرض أقصر مسار موثّق بينهما. كل خطوة تُقرأ من الاسم السابق.','Choose two people to trace the shortest recorded connection. Read each step relative to the person before it.')}</p>
 <div class="pair">${choose('from','faisal',t('البداية','Start'))}${choose('to','husain',t('النهاية','End'))}</div>
 <div class="trail" role="status">${connection(person('faisal'),person('husain'))}</div>
 ${link('notebook',t('ابحث عن صلة في فرعك الخاص','Find a link in your own branch')+arrow(),'textlink')}</div>`
}
// Rank the connected component by recorded parent links, keeping both sides
// of each maternal / paternal join. No hypothetical partner boxes.
function generations(p){
 const rank=new Map([[p,0]])
 for(const [node,row] of rank){
   for(const ancestor of parents(node))if(!rank.has(ancestor))rank.set(ancestor,row-1)
   for(const child of children(node))if(!rank.has(child))rank.set(child,row+1)
 }
 if(rank.size<2)return ''
 const start=Math.min(...rank.values()),end=Math.max(...rank.values())
 const rows=Array.from({length:end-start+1},()=>[])
 for(const [node,r] of rank)rows[r-start].push(node)
 const width=Math.max(...rows.map(row=>row.length))*172+24
 const height=rows.length*105+20
 const pos=new Map()
 rows.forEach((row,k)=>row.forEach((node,i)=>pos.set(node,{x:width/2+(i-(row.length-1)/2)*172,y:64+k*105})))
 const lines=join([...rank.keys()],node=>join(parents(node),parent=>{
   const a=pos.get(parent),b=pos.get(node),y=(a.y+b.y)/2
   return `<path d="M${a.x} ${a.y} V${y} H${b.x} V${b.y}" stroke="${node===p||parent===p?'#a04326':'#957c55'}" stroke-width="${node===p||parent===p?2.5:1.3}" fill="none"/>`
 }))
 const cards=join([...pos],([node,{x,y}])=>`<a class="cell ${node===p?'chosen':''}" href="#${lang}/tree/${node.id}" style="top:${y}px;left:${x}px" dir="auto">${label(node.name)}</a>`)
 return `<details class="panorama"><summary>${icon('tree')} ${t('عرض كل الأجيال المتصلة','Show all linked generations')} · ${num(rank.size)} ${t('من الأسرة','people')}</summary>
 <div class="scrollmap" tabindex="0" dir="ltr"><div style="width:${width}px;height:${height}px"><svg aria-hidden="true" width="${width}" height="${height}">${lines}</svg>${cards}</div></div></details>`
}
const trails=[
 ['women',1,'نساء في الوثائق','Women in the records',['shop','waqf','bequest','sisters','schools-india']],
 ['diwan',0,'من مجلس القراءة إلى ديوان الشويخ','From a reading room to Shuwaikh',['diwan','school','summer','council','ghabga','lecture']],
 ['overseas',3,'على طريق بومباي','On the Bombay route',['bombay','magazine','dhow','harbour','schools-india','churchgate']],
 ['houses',2,'بيوت الفريج','Houses of the quarter',['hamdan','house','mosque','sisters','street','door']]
]
function journey(key,slug){
 const [id,pic,ar,en,order]=trails.find(row=>row[0]===key)||trails[0]
 const i=Math.max(0,order.indexOf(slug)),e=by(events,order[i])
 const index=join(trails,([k,img,a,b])=>link('journey/'+k,t(a,b),k===id?'active':''))
 return `<div class="wrap page">
 ${lead(t('اقرأ القصة على فصول','Read in chapters'),t('مسارات الحكايات','Story trails'))}
 <div class="chips">${index}</div>
 <div class="actions journeyplay"><button data-tour="${id}" data-start="${e.id}" class="btn">${icon('play')}${t('استمع للجولة','Listen to tour')}</button>
 ${link('timeline',t('كل الحكايات','All stories'),'textlink')}</div>
 <div class="feature"><div class="art scene${art(e)}"></div><div>
 <span class="kicker">${t(ar,en)} · ${num(i+1)} / ${num(order.length)}</span>
 <h2>${label(e.title)}</h2><small>${label(e.date)} · ${evidence()[e.evidence]}</small>
 <p class="spoken" data-caption="${e.id}">${narr.script(guide[e.id][lang])}</p>
 <div class="actions">${i+1<order.length?link('journey/'+id+'/'+order[i+1],t('الفصل التالي','Next chapter')+arrow(),'btn'):link('library/'+(id==='diwan'?'diwan':'documents'),t('اكتشف المصادر','Explore sources')+arrow(),'btn')}
 ${link('story/'+e.id,t('الأسماء والمراجع','People & sources'),'textlink')}</div></div></div>
 <div class="chapters">${join(order,(k,j)=>link('journey/'+id+'/'+k,pad(j+1)+' · '+label(by(events,k).title),j===i?'current':''))}</div>
 </div>`
}

function profile(p){
 const stories=events.filter(e=>e.people.includes(p.id))
 const family=(list,side)=>list.length?`<div class="relatives ${side} ${list.length>2?'many':''}">${join(list,r=>link('tree/'+r.id,
 `<small>${side==='upper'?(p.father===r.id?t('الأب','Father'):t('الأم','Mother')):t('من الأبناء','Child')}</small>${label(r.name)}`))}</div>`:''
 const relatives=parents(p).length+children(p).length
 return `<div class="treehead">${choose('focus',p.id,t('اختر شخصاً','Find a person'))}
 <p>${t('عينة موثّقة من الأنساب. للاطّلاع على رسوم الأسرة الأصلية انتقل إلى فهرس الفروع.','A documented selection of family connections. Explore the branch index for the original charts.')}</p></div>
 <div class="treechoices">
 ${link('tree/people',t('تصفّح جميع الأسماء','Browse all names')+' · '+num(people.length),'textlink')}
 ${link('tree/women',t('نساء في السجلّ','Women in the records'),'textlink')}</div>
 <div class="profile"><div class="familygraph">${generations(p)}<div class="treeview">
 ${family(parents(p),'upper')}
 <div class="selected"><small>${t('الشخص المختار','Selected person')}</small>${label(p.name)}</div>
 ${family(children(p),'lower')}
 ${!relatives?`<p>${t('لا توجد صلة مباشرة مسجّلة هنا.','No immediate link recorded here.')}</p>`:''}
 </div></div><section><span class="kicker">${t('من سجل الأسرة','From the register')}</span><h2>${label(p.name)}</h2>
 ${p.years&&p.years!=='—'?`<div class="meta">${t('تواريخ مذكورة','Recorded dates')} · <bdi>${num(p.years)}</bdi></div>`:''}
 <p>${label(p.bio)}</p>${p.branch?link('tree/'+p.branch,t('رسوم الفرع','Branch charts')+arrow(),'textlink'):''}
 ${entries(stories)}${refs(p.sources)}</section></div>
 <aside class="note">${link('notebook',icon('lock')+t('أضف فرعك في دفتري','Build your own branch')+arrow(),'textlink')}</aside>`
}
function indexOfBranches(id){
 const b=by(branches,id)
 const count=branches.reduce((sum,b)=>sum+b.charts.length,0)
 return `<p>${t('روابط إلى الرسوم الأصلية في موقع الأسرة. يفتح كل رسم في صفحة خارجية عند اختياره.','Browse the original family charts. Each opens at the family site only when selected.')}</p>
 <div class="directory"><div class="branchlist"><h3>${num(branches.length)} ${t('فرعاً','branches')} · ${num(count)} ${t('رسماً','charts')}</h3>
 ${join(branches,r=>link('tree/'+r.id,`<span>${label(r.name)}</span><small>${num(r.charts.length)}</small>`,r===b?'active':''))}</div>
 <section class="charts">${b?`<h2>${label(b.name)}</h2>${ext(b.url,t('صفحة الفرع لدى الأسرة','Original branch page'))}
 <div class="gridcharts">${join(b.charts,c=>ext(c.url,icon('tree')+' '+t('الرسم','Chart')+' '+pad(c.n)))}</div>
 ${chips(people.filter(p=>p.branch===b.id),'tree')}
 ${link('tree/branches',t('كل الفروع','All branches')+arrow(),'textlink')}`:
 `<div class="art scene2"></div><h2>${t('أيّ بيت تودّ زيارته؟','Which family would you like to visit?')}</h2><p>${t('اختر أحد الفروع لترى رسومه بترتيبها الأصلي.','Choose a branch to browse its charts in the original order.')}</p>`}</section></div>`
}
function atlas(id){
 const chosen=by(places,id)||places[0]
 const pins=places.filter(p=>p.id!=='shuwaikh')
 const atlasMarkers=join(pins,p=>{
  const active=chosen===p||chosen.id==='shuwaikh'&&p.id==='kuwait'
  const x=(p.lon-34)*100/44,y=(36-p.lat)*100/23
  return `<a href="#${lang}/atlas/${p.id}" class="pin ${p.id} ${active?'active':''}" style="left:${x}%;top:${y}%" aria-label="${label(p.name)}"><span dir="auto">${label(p.name)}</span></a>`
 })
 return `<div class="wrap page">${lead(t('جغرافيا الذاكرة','Geography of memory'),t('أطلس العائلة','Family atlas'))}
 <div class="chips">${join(places,p=>link('atlas/'+p.id,label(p.name),chosen===p?'active':''))}</div>
 <div class="atlas"><div><div class="map" dir="ltr">${atlasMarkers}<div class="compass">N<br>✧</div></div>
 <small>${t('مواقع تقريبية. تشترك الشويخ ومدينة الكويت في علامة واحدة.','Approximate locations. Shuwaikh and Kuwait City share one marker.')} · Natural Earth</small></div>
 <section><h2>${label(chosen.name)}</h2><p>${label(chosen.description)}</p>
 ${entries(events.filter(e=>e.places.includes(chosen.id)))}${refs(chosen.sources)}</section></div></div>`
}
// A host can screen-share an isolated, public-only set of readings.
// Calendar files contain no destination, invitees, personal notes or tracking.
const rounds=[
 ['sisters',2,'بيت مَن؟','Whose house?','أي بيت كان أهل الفريج يسمّونه باسم امرأة؟','Which house did people in the neighbourhood call by a woman’s name?'],
 ['summer',0,'ديوان الكتب','The reading room','منو علّمكم أول قصة أو قصيدة؟ وشلون حفظتوها؟','Who taught you your first story or poem? How did you learn it by heart?'],
 ['dhow',3,'من الميناء','From the harbour','شنو كانوا يردّون فيه من السفر؟ منو كان ينتظرهم؟','What would travellers bring back? Who waited for them?'],
 ['waqf',1,'سوق الأقمشة','The cloth market','منو كانت تختار القماش؟ شنو تذكرون عن الدكاكين؟','Who chose the fabric? What do you remember about the shops?']
]
function diwaniya(id){
 const selected=rounds.find(r=>r[0]===id)
 if(!selected)return `<div class="wrap page">
 ${lead(t('يمعة الأهل','Gather the family'),t('الديوانية','Diwaniya'),t('جهّز يمعة نص ساعة في البيت أو عبر مكالمة خاصة. اختَر بطاقة واعرضها للأهل، ولكل شخص حرية المشاركة.','Plan half an hour at home or on your own private call. Pick a card to share. Anyone can pass.'))}
 <div class="chips">${link('journey/diwan',t('تاريخ الديوان','Diwan history'))}${link('library/diwan',t('من أرشيف الديوان','Diwan collection'))}</div>
 <div class="rounds">${join(rounds,([slug,art,ar,en,qa,qe])=>link('diwaniya/'+slug,`<div class="art scene${art}"></div><h3>${t(ar,en)} ${arrow()}</h3><p>${t(qa,qe)}</p>`))}</div>
 <div class="note">
 <h2>${t('موعد اليمعة','Choose a time')}</h2>
 <p>${t('احفظ الموعد في تقويمك. أرسل الدعوة ورابط المكالمة بنفسك على الخاص. لا تُنشأ غرفة هنا.','Save a calendar file. Share the invitation and a call link privately yourself. The archive does not host calls.')}</p>
 <div class="actions"><label>${t('وقت الكويت','Kuwait time')} <input type="datetime-local" required id="when" autocomplete="off"></label>
 <button class="btn" data-calendar>${icon('down')}${t('حفظ الموعد','Save calendar file')}</button></div></div></div>`
 const [slug,pic,ar,en,qa,qe]=selected,e=by(events,slug)
 const i=rounds.indexOf(selected)
 return `<div class="wrap page">
 ${link('diwaniya',t('بطاقات اليمعة','All conversation cards'),'back')}
 <div class="feature reading"><div class="art scene${pic}"></div>
 <div><span class="kicker">${t('سؤال الديوانية','Diwaniya')} · ${pad(i+1)} / ${pad(rounds.length)}</span>
 <h1>${t(qa,qe)}</h1><p>${t('نسمع منكم أول. التسجيل والنشر يحتاجان إذناً مستقلاً لكل منهما.','Listen first. Ask separately before recording or sharing.')}</p>
 <details><summary>${t('اقرأ من الأرشيف','Read from the archive')} · ${label(e.date)}</summary>
 <p>${label(e.text)}</p>${link('story/'+slug,t('الحكاية والمصادر','Story and sources'),'textlink')}</details>
 <div class="actions">${i+1<rounds.length?link('diwaniya/'+rounds[i+1][0],t('السؤال التالي','Next card')+arrow(),'btn'):link('diwaniya',t('ختام اليمعة','Finish session'),'btn')}
 <button class="textlink" data-print>${icon('print')}${t('طباعة البطاقة','Print card')}</button></div>
 </div></div></div>`
}
function calendar(date){
 if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(date))throw Error('Invalid date')
 const stamp=d=>d.toISOString().replace(/[-:]|\.\d{3}/g,'')
 const start=new Date(date+':00+03:00')
 const id=stamp(start)
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//AlQenaei//Family Archive//EN','BEGIN:VEVENT',
 'UID:'+id+'-family-gathering@alqenaei.invalid','DTSTAMP:'+stamp(new Date()),'DTSTART:'+id,
 'DTEND:'+stamp(new Date(+start+30*60*1000)),'SUMMARY:ديوانية العائلة / Family Diwaniya',
 'END:VEVENT','END:VCALENDAR',''].join('\r\n')
}

function library(id){
 const current=by(collections,id)||collections[0]
 return `<div class="wrap page">${lead(t('من أرشيف الأسرة وخارجه','Family collections & further reading'),t('المكتبة','Library'))}
 <div class="chips">${join(collections,c=>link('library/'+c.id,label(c.title),current===c&&id!=='sources'?'active':''))}
 ${link('library/sources',t('مراجع البحث','Research sources'),id==='sources'?'active':'')}</div>
 <div class="books"><div class="art ${['diwan','recordings'].includes(current.id)?'scene0':'scene1'}"></div>
 <section>${id==='sources'?`<h2>${t('مراجع البحث','Research sources')}</h2>
 ${join(sources.filter((s,i)=>sources.findIndex(x=>x.url===s.url)===i),s=>ext(s.url,label(s.title)))}`:
 `<h2>${label(current.title)}</h2><p>${label(current.description)}</p>
 ${join(current.items,(item,i)=>ext(item.url,`<bdi>${pad(i+1)}</bdi> ${label(item.title)}`))}`}</section></div></div>`
}
function about(){
 return `<div class="wrap page measure">${lead(t('عن المشروع','About this project'),t('ذاكرة القناعات','AlQenaei family archive'))}
 <p>${t('هذه مبادرة مستقلة. بدأ المرحوم منجد بدر خالد البدر القناعي جمع مواد موقع الأسرة مطلع الألفية، وشارك عدد من أبناء الأسرة في إعداد الشجرة. هنا نعيد قراءة بعض هذه المواد مع مصادر أخرى.','An independent project. Munjid Bader Khalid Al-Bader Al-Qenaei began gathering material for the family website around the turn of the millennium. Family members helped compile its tree. This edition reads a selection alongside other records.')}</p>
 ${ext('https://alqenaei.net/',t('موقع الأسرة الأصلي','Original family website'))}
 <h2>${t('قراءة السجلّ','Reading these records')}</h2>
 <p>${t('التواريخ تقرّب زمن الحدث حين نجهله، وليست بالضرورة تواريخ حياة الأشخاص. تتبع كل قصة إحالاتها. وصف الوثيقة في كتاب لا يعني أننا عاينّا أصلها. رسوم المشاهد مولّدة بالذكاء الاصطناعي للتوضيح.','When the date is uncertain we give an approximate period. Dates beside names can mark activity. Each story credits its sources. A record described in a book does not imply inspection of the original deed. AI illustrations evoke the period and are not documentary images.')}</p>
 <h2>${t('خصوصيتك والتصحيح','Privacy and corrections')}</h2>
 <p>${t('يبقى الدفتر في ذاكرة هذه الصفحة حتى تغلقها أو تعيد تحميلها. صدّر نسخة مشفّرة قبل المغادرة. لا تُرسل الملاحظات أو عمليات البحث إلى خادم. تخضع الروابط الخارجية لسياسة ناشرها.','Your notebook lives in this page until you close or reload it. Export an encrypted copy before leaving. Searches and notes stay on this device. External links use the publisher’s privacy policy.')}</p>
 <p>${t('للتصحيح أو طلب الإزالة، تواصل مع صاحب المشروع على انفراد مع عنوان الصفحة ورقم السجل. لا تضع معلومات خاصة في التعليقات العامة. قد تبقى نسخ من الإصدارات السابقة خارج سيطرتنا.','For a correction or removal, contact the maintainer privately with the page and record reference. Keep personal details off public issues. Independent copies of earlier versions may survive.')}</p>
 ${link('contribute',t('راسل خالد','Email Khalid'),'btn')} <button class="textlink" data-correction>${t('إعداد طلب خاص','Prepare private request')}</button>
 <div id="request"></div>
 <h2>${t('نسخة للحفظ','Preservation copies')}</h2>
 <p>${t('تقتصر الملفات على السجلات المنشورة ولا تتضمن محتوى دفترك.','Only the public edition is included. Your notebook is excluded.')}</p>
 <div class="actions"><button class="btn" data-export="json">${icon('down')}JSON</button>
 <button class="btn" data-export="ged">${icon('down')}GEDCOM</button></div></div>`
}
function normalized(v){
 return v.toLowerCase().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).normalize('NFKD').replace(/[\u0300-\u036f\u0640\u064b-\u065f\u0670'’.-]/g,'').replace(/ى/g,'ي').replace(/ة/g,'ه')
 .replace(/الجناعات|al\s*(?:qenaei|qenaat|qenaie|qanaat|jenaat|qenai)(?![a-z])/g,'القناعات')
}
function find(q){
 const rows=[]
 function add(items,group,route,fields){
   for(const item of items){
     const title=item.title||item.name
     const haystack=normalized(fields(item).flatMap(x=>typeof x==='object'?Object.values(x):[x]).join(' '))
     const terms=normalized(q).trim().split(/\s+/)
     if(terms.every(term=>haystack.includes(term))){
       rows.push({score:terms.every(term=>normalized(title.ar+' '+title.en).includes(term))?1:0,html:link(route+'/'+item.id,
         `<span>${label(title)}</span><small>${group}</small>`)})
     }
   }
 }
 if(normalized(t('الديوانية','Diwaniya')+' الديوانية ديوانيه ديوان diwaniya diwan gathering').includes(normalized(q).trim())){
   rows.push({score:1,html:link('diwaniya',t('الديوانية','Diwaniya'))})
 }
 add(events,t('حكاية','Story'),'story',e=>[e.title,e.text,guide[e.id],e.date,e.year,topics()[e.topic]])
 add(people,t('شخص','Person'),'tree',p=>[p.name,p.bio,p.branch?by(branches,p.branch).name:''])
 add(places,t('مكان','Place'),'atlas',p=>[p.name])
 add(branches,t('فرع','Branch'),'tree',b=>[b.name])
 add(collections,t('مكتبة','Library'),'library',c=>[c.title,...c.items.map(i=>i.title)])
 $('#results').innerHTML=rows.length?join(rows.sort((a,b)=>b.score-a.score),r=>r.html):t('لا نتائج. جرّب اسماً أقصر.','No matches. Try a shorter name.')
}
function search(){
 dialog.innerHTML=`<div>${icon('search')}<input autocomplete="off" maxlength="90" type="search" id="query" autofocus
 aria-label="${t('البحث','Search')}" placeholder="${t('ابحث عن اسم أو مكان أو سنة','Search for a name, place or year')}">
 <button data-close aria-label="${t('إغلاق','Close')}">${icon('close')}</button></div><section id="results"></section>`
 find('');dialog.showModal();$('#query').focus()
}
function render(){
 if(dialog.open)dialog.close()
 const [language,section='home',id,chapter]=location.hash.slice(1).split('/')
 lang=language==='en'?'en':'ar'
 document.documentElement.lang=lang
 document.documentElement.dir=t('rtl','ltr')
 const e=by(events,id)
 const expanded=section==='tree'&&!!$('.panorama')?.open
 const pages={home,quiz,contribute:()=>contribute(id),diwaniya:()=>diwaniya(id),journey:()=>journey(id,chapter),tree:()=>tree(id),timeline,story:()=>e?story(e):timeline(),atlas:()=>atlas(id),library:()=>library(id),about,notebook:()=>'<div id="notebook" class="wrap page"></div>'}
 route=Object.hasOwn(pages,section)?section+(id?'/'+id:'')+(chapter?'/'+chapter:''):'home'
 header(['story','journey','quiz'].includes(section)?'timeline':section)
 window.Notebook.beforeRoute()
 main.innerHTML=(Object.hasOwn(pages,section)?pages[section]:home)()
 if($('#rows'))filter()
 const panorama=$('.panorama')
 if(panorama)panorama.ontoggle=()=>{
   const panel=$('.scrollmap'),focus=$('.cell.chosen')
   if(panorama.open&&focus){
     panel.scrollLeft=focus.offsetLeft-panel.clientWidth/2
     panel.scrollTop=focus.offsetTop-panel.clientHeight/2
   }
 }
 if(expanded&&panorama)panorama.open=true
 narr.route(section)
 if($('#notebook'))window.Notebook.mount($('#notebook'),lang)
 document.title=(section==='home'?'':(main.querySelector('h1')?.textContent||'')+' · ')+t('ذاكرة القناعات','AlQenaei')
 main.focus({preventScroll:true})
 if(expanded&&panorama){
   panorama.scrollIntoView({block:'center'})
   $('.cell.chosen')?.focus({preventScroll:true})
 }else window.scrollTo(0,0)
}
function download(name,text,type='application/octet-stream'){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([text],{type}))
 a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
}
document.addEventListener('click',ev=>{
 const el=ev.target.closest('button,a')
 if(ev.target===dialog)dialog.close()
 if(!el||el.closest('#notebook'))return
 if(el.matches('[data-search]'))search()
 if(el.matches('[data-size]')){
   big=!big
   document.documentElement.classList.toggle('large',big)
   el.setAttribute('aria-pressed',big)
 }
 if(el.dataset.audio)narr.press(el.dataset.audio)
 if(el.dataset.listen)narr.play(el.dataset.listen)
 if(el.dataset.tour){
   const key=el.dataset.tour
   const tour=key==='visit'?visit:key==='filter'?filtered().map(e=>e.id):key==='all'?events.map(e=>e.id):trails.find(r=>r[0]===key)[4]
   narr.play(el.dataset.start||tour[0],tour,true)
 }
 if(el.dataset.shelf){
   currentShelf=(currentShelf+Number(el.dataset.shelf)+displays.length/4)%(displays.length/4)
   $('#shelf').innerHTML=shelf()
   $('#position').textContent=pad(currentShelf+1)+' / '+pad(displays.length/4)
   narr.reflect()
 }
 if(el.dataset.layout){
   layout=el.dataset.layout
   for(const b of document.querySelectorAll('[data-layout]'))b.setAttribute('aria-pressed',b===el)
   filter()
 }
 if(el.matches('[data-answer]'))answer(Number(el.dataset.answer))
 if(el.matches('[data-next-question]')){answers.push(+el.dataset.nextQuestion);render()}
 if(el.matches('[data-again]')){answers=[];render()}
 if(el.matches('[data-close]')||el.closest('#results'))dialog.close()
 if(el.matches('[data-lang]'))location.hash=t('en','ar')+'/'+route
 if(el.matches('.skip')){ev.preventDefault();main.focus()}
 if(el.matches('#hamb'))el.setAttribute('aria-expanded',$('nav').classList.toggle('open'))
 if(el.matches('a[href^="#"]')){$('nav').classList.remove('open');$('#hamb').setAttribute('aria-expanded','false')}
 if(el.dataset.topic){
  $('#topics [aria-pressed=true]').setAttribute('aria-pressed','false')
  el.setAttribute('aria-pressed','true');filter()
 }
 if(el.matches('[data-calendar]')&&$('#when').reportValidity()){
   download('diwaniya.ics',calendar($('#when').value),'text/calendar;charset=utf-8')
 }
 if(el.matches('[data-print]'))window.print()
 if(el.matches('[data-export]')){
   const ged=el.dataset.export==='ged'
   download(ged?'alqenaei.ged':'alqenaei.json',ged?window.PUBLIC_GED:JSON.stringify({history:window.HISTORY_DATA,catalog:window.CATALOG,guide},null,2))
 }
 if(el.matches('[data-correction]')){
   $('#request').innerHTML=`<p>${t('اكتب عنوان السجل فقط. احفظ الطلب وأرسله بنفسك إلى المشرف.','Enter a reference only. Save the request and send it privately to the maintainer yourself.')}</p>
   <label>${t('عنوان الصفحة أو السجل','Page or record')} <input autocomplete="off" maxlength="160" id="record"></label>
   <select id="action" aria-label="${t('الطلب','Action')}"><option>${t('تصحيح','Correction')}</option><option>${t('إزالة','Removal')}</option></select>
   <button class="textlink" data-save>${icon('down')} ${t('حفظ الطلب','Save request')}</button>`
   $('#record').focus()
 }
 if(el.matches('[data-save]'))download('request.txt',$('#action').value+' — '+$('#record').value)
})
document.addEventListener('input',e=>{if(e.target.id==='query')find(e.target.value)
 if(e.target.id==='person-filter'){
   const terms=normalized(e.target.value).trim().split(/\s+/)
   let count=0
   for(const a of document.querySelectorAll('#people-list a')){
     const p=person(a.hash.split('/').at(-1))
     const names=normalized(p.name.ar+' '+p.name.en)
     a.hidden=!terms.every(term=>names.includes(term))
     if(!a.hidden)count++
   }
   $('#person-none').hidden=count>0
 }})
document.addEventListener('change',e=>{
 const el=e.target
 if(el.closest('#notebook'))return
 if(el.id==='focus')location.hash=lang+'/tree/'+el.value
 if(el.id==='era')filter()
 if(['from','to'].includes(el.id))$('.trail').innerHTML=connection(person($('#from').value),person($('#to').value))
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){$('nav').classList.remove('open');$('#hamb').setAttribute('aria-expanded','false')}
 if(e.key==='Enter'&&e.target.id==='query')$('#results a')?.click()
 if(!dialog.open&&!e.target.closest('input,select,textarea,[contenteditable]')&&(e.key==='/'||((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'))){e.preventDefault();search()}
})
window.addEventListener('hashchange',render)
render()
})()
