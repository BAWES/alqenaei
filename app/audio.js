// Only public story IDs enter this player. Playback starts with an explicit gesture.
window.createPlayer=function({t,icon,link,event,language,art,tracks,events}){
 const $=selector=>document.querySelector(selector)
 const dock=$('#player')
 let media,items=[],index=0,continuous=false,locale='',rate=1,attempt=0,highlight=-1,failed=false
 const current=()=>items[index]
 const meta=(id,lang=language())=>tracks[id][lang]
 const clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')
 const time=id=>clock(meta(id).duration)
 const script=text=>text.trim().split(/\s+/).map(word=>`<span>${word}</span>`).join(' ')
 const playing=()=>media&&!media.paused&&!media.ended
 const title=id=>event(id).title[language()]
 function reflect(){
   if(!dock)return
   for(const btn of document.querySelectorAll('[data-listen]')){
     const on=btn.dataset.listen===current()&&playing()
     btn.querySelector('svg').outerHTML=icon(on?'pause':'play')
     btn.querySelector('span').textContent=on?t('إيقاف مؤقت','Pause'):t('استمع','Listen')
     btn.setAttribute('aria-label',(on?t('إيقاف مؤقت','Pause'):t('استمع إلى','Listen to'))+' · '+title(btn.dataset.listen))
   }
   if(!current())return
   const control=$('[data-audio=toggle]')
   const state=playing()?['pause',t('إيقاف مؤقت','Pause')]:['play',t('استمع','Play')]
   control.innerHTML=icon(state[0])
   control.setAttribute('aria-label',state[1])
   control.title=state[1]
   $('[data-audio=next]').disabled=index===items.length-1
   $('[data-audio=previous]').disabled=index===0
   $('[data-audio=queue]').setAttribute('aria-pressed',continuous)
   $('[data-audio=queue]').textContent=continuous?t('متواصل ✓','Auto ✓'):t('متواصل','Auto')
   $('[data-audio=rate]').textContent=rate+'×'
   $('[data-status]').textContent=failed?t('تعذّر التشغيل، اضغط للمحاولة','Playback interrupted. Press play to retry.'):t('الدليل الصوتي','Audio guide')+' · \u200e'+(index+1)+' / '+items.length
 }
 function update(){
   if(!current()||!media)return
   const info=meta(current(),locale)
   const duration=Number.isFinite(media.duration)?media.duration:info.duration
   const pos=media.currentTime
   const range=$('#position-audio')
   range.max=duration
   range.value=pos
   range.setAttribute('aria-valuetext',clock(pos)+' / '+clock(duration))
   $('#played').textContent=clock(pos)+' / '+clock(info.duration)
   const text=$('[data-caption="'+current()+'"]')
   if(text&&info.marks){
     const n=media.ended?-1:info.marks.findLastIndex(start=>start<=Math.round(pos*100))
     if(n!==highlight){
       text.querySelector('.reading-now')?.classList.remove('reading-now')
       text.children[n]?.classList.add('reading-now')
       highlight=n
     }
   }
 }
 function error(){
   failed=true
   continuous=false
   reflect()
 }
 function resume(){
   failed=false
   const token=++attempt
   media.play().catch(()=>{if(token===attempt)error()})
 }
 function start(){
   if(!media){
     media=new Audio()
     media.preload='none'
     media.addEventListener('timeupdate',update)
     media.addEventListener('playing',reflect)
     media.addEventListener('pause',reflect)
     media.addEventListener('ended',()=>{
       if(continuous&&index+1<items.length)skip(1)
       else {reflect();update()}
     })
   }
   const id=current()
   const file=id+'-'+locale+'.mp3'
   media.src=window.INLINE_AUDIO?.[file]||'narration/'+file+'?v='+meta(id).sha256.slice(0,12)
   media.playbackRate=rate
   const btn=(action,shape,label)=>`<button data-audio="${action}" aria-label="${label}" title="${label}">${icon(shape)}</button>`
   dock.hidden=false
   document.body.classList.add('listening')
   dock.innerHTML=`<div class="wrap player-inside">
   <div class="track"><div class="art scene${art(event(id))}"></div>
   <div><small data-status role="status"></small>${link('story/'+id,title(id))}</div></div>
   <div class="transport" dir="ltr">
   ${btn('previous','previous',t('الحكاية السابقة','Previous story'))}
   ${btn('toggle','play',t('استمع','Play'))}
   ${btn('next','next',t('الحكاية التالية','Next story'))}</div>
   <div class="meter" dir="ltr"><input type="range" min="0" max="${meta(id).duration}" step="0.1" value="0" id="position-audio" aria-label="${t('موضع التسجيل','Playback position')}">
   <bdi id="played">0:00 / ${time(id)}</bdi></div>
   <div class="options"><button data-audio="rate" aria-label="${t('تغيير السرعة','Change speed')}"></button>
   <button data-audio="queue" aria-label="${t('انتقل تلقائياً إلى الحكاية التالية','Automatically play the next story')}"></button></div>
   ${btn('stop','close',t('إغلاق المشغّل','Close player'))}</div>`
   $('#position-audio').oninput=e=>{if(media.readyState)media.currentTime=Number(e.target.value)}
   $('.reading-now')?.classList.remove('reading-now')
   highlight=-1
   resume()
   reflect()
 }
 function skip(step){
   if(!items[index+step])return
   const follow=location.hash==='#'+locale+'/story/'+current()
   index+=step
   start()
   if(follow)location.hash=locale+'/story/'+current()
 }
 function stop(){
   if(!media||!items.length)return
   attempt++
   items=[]
   media.pause()
   media.removeAttribute('src')
   media.load()
   dock.hidden=true
   dock.replaceChildren()
   document.body.classList.remove('listening')
   $('.reading-now')?.classList.remove('reading-now')
   reflect()
 }
 function press(action){
   if(action==='stop')return stop()
   if(action==='toggle'){
     if(playing())media.pause()
     else resume()
   }
   if(action==='next')skip(1)
   if(action==='previous')skip(-1)
   if(action==='queue')continuous=!continuous
   if(action==='rate'){
     rate=rate===1?0.8:rate===0.8?1.2:1
     media.playbackRate=rate
   }
   reflect()
 }
 function play(id,queue,auto=false){
   if(!auto&&id===current())return press('toggle')
   const ids=queue?.length?queue:events.map(e=>e.id)
   if(!ids.includes(id))return
   items=ids
   index=items.indexOf(id)
   locale=language()
   continuous=auto
   start()
   if(auto&&location.hash!=='#'+locale+'/story/'+id)location.hash=locale+'/story/'+id
 }
 function route(section){
   if(current()&&(language()!==locale||['notebook','contribute'].includes(section)))stop()
   highlight=-1
   reflect()
   update()
 }
 return {time,script,play,press,reflect,route}
}
