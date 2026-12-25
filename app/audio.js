// One page, one recording. Never advance as a side effect of an audio event.
window.createPlayer=function({t,icon,language,tracks,guide,onEnd,onStart}){
 const $=s=>document.querySelector(s)
 let media=null,id='',lang='',rate=1,run=0,last=-1,playing=false,pendingSeek=null
 const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
 const time=key=>clock(tracks[key][language()].duration)
 const script=text=>text.trim().split(/\s+/).map(w=>`<span>${w}</span>`).join(' ')
 // Cut at punctuation when possible, never across a word. A complete transcript
 // remains visible to assistive technology without tracking the changing captions.
 function captions(text){
   const list=text.split(/\s+/),groups=[]
   let start=0
   for(let i=0;i<list.length;i++){
     if(i===list.length-1||/[.؟!?…]$/.test(list[i])||i-start>=12||i-start>=6&&/[,،]$/.test(list[i])){
       groups.push({start,words:list.slice(start,i+1)})
       start=i+1
     }
   }
   return groups.map(g=>`<span class="line" data-offset="${g.start}"${g.start?' hidden':''}>${script(g.words.join(' '))}</span>`).join('')
 }
 function frame(e){
   const text=guide[e.id][language()],duration=tracks[e.id][language()].duration
   return `<div class="voicebox" data-reader="${e.id}">
    <div class="cue" aria-hidden="true">${captions(text)}</div>
    <div class="transportbar">
     <button class="vplay" data-listen="${e.id}" aria-label="${t('استمع إلى الحكاية','Play summary')}">${icon('play')}<span>${t('استمع','Listen')}</span></button>
     <button class="vskip" data-rewind aria-label="${t('ارجع خمس ثوانٍ','Back five seconds')}"><svg class="i" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 8a12 12 0 1 1-3 10M7 2v7h7"/><text x="12" y="22" font-size="15" stroke="none" fill="currentColor">5</text></svg></button>
     <label class="vtime" dir="ltr"><input type="range" min="0" max="${duration}" step=".05" value="0" id="seek" aria-label="${t('موضع القراءة','Position')}"><bdi id="clock">0:00 / ${time(e.id)}</bdi></label>
     <button class="vspeed" data-speed aria-label="${t('سرعة القراءة','Playback speed')}">${rate}×</button>
    </div>
    <div class="player-error" role="status"></div>
   </div>`
 }
 function reflect(){
   const b=$('.vplay')
   if(!media||!b)return
   const action=playing?t('وقّف','Pause'):media.ended?t('إعادة','Replay'):media.currentTime?t('كمّل','Resume'):t('استمع','Play')
   b.innerHTML=icon(playing?'pause':'play')+`<span>${action}</span>`
   b.setAttribute('aria-label',action)
   b.closest('.voicebox').classList.toggle('live',playing)
 }
 function paint(){
   if(!media||!$('#seek'))return
   const s=media.currentTime,info=tracks[id][lang],d=Number.isFinite(media.duration)?media.duration:info.duration
   const bar=$('#seek')
   bar.max=d
   bar.value=s
   bar.setAttribute('aria-valuetext',clock(s)+' / '+clock(d))
   bar.style.setProperty('--fill',Math.min(100,100*s/d)+'%')
   $('#clock').textContent=clock(s)+' / '+clock(d)
   let n=info.marks.length-1
   while(n>0&&info.marks[n]>s*100)n--
   if(n===last)return
   last=n
   $('.speaking')?.classList.remove('speaking')
   for(const line of document.querySelectorAll('.cue .line')){
      const k=n-Number(line.dataset.offset)
      line.hidden=k<0||k>=line.children.length
      if(!line.hidden){
        for(let i=0;i<line.children.length;i++)line.children[i].classList.toggle('speaking',i===k)
      }
   }
   $('.transcript .reading-now')?.classList.remove('reading-now')
   $('.transcript [data-caption]')?.children[n]?.classList.add('reading-now')
 }
 function stop(){
   run++
   if(media){media.pause();media.removeAttribute('src');media.load()}
   pendingSeek=null
   media=null
   id=''
   last=-1
   playing=false
 }
 function pause(){
   if(media){run++;media.pause();playing=false;reflect()}
 }
 function mount(key){
   if(id===key&&media&&!media.error)return
   stop()
   id=key;lang=language()
   const file=id+'-'+lang+'.mp3',m=media=new Audio()
   const listen=(name,fn)=>m.addEventListener(name,()=>{if(m===media)fn()})
   listen('loadedmetadata',()=>{
     if(pendingSeek!==null)seek(pendingSeek)
   })
   listen('timeupdate',paint)
   listen('playing',()=>{playing=!m.paused;if(playing)onStart();reflect()})
   listen('pause',()=>{playing=false;reflect()})
   listen('ended',()=>{
     if(!m.ended)return
     playing=false
     paint()
     reflect()
     onEnd(key)
   })
   listen('error',failed)
   m.preload='none'
   m.src=window.INLINE_AUDIO?.[file]||'narration/'+file+'?v='+tracks[id][lang].sha256.slice(0,12)
   m.defaultPlaybackRate=m.playbackRate=rate
 }
 function failed(){
   playing=false
   reflect()
   if($('.player-error'))$('.player-error').textContent=t('تعذّر تشغيل الصوت. جرّب مرّة ثانية أو افتح النص الكامل.','Playback failed. Try again or open the transcript.')
 }
 function play(key){
   if($('.voicebox')?.dataset.reader!==key)return
   mount(key)
   if(playing||!media.paused&&!media.ended)return pause()
   if(media.ended)media.currentTime=0
   paint()
   $('.player-error').textContent=''
   const token=++run
   const m=media
   m.play().catch(()=>{if(token===run&&media===m)failed()})
 }
 function seek(s){
   const key=$('.voicebox')?.dataset.reader
   if(!key)return
   mount(key)
   const m=media
   if(!m.readyState){
     pendingSeek=s
     m.preload='auto'
     return
   }
   pendingSeek=null
   m.currentTime=Math.min(Math.max(0,s),m.duration||tracks[key][lang].duration)
   if(!m.ended)onStart()
   paint()
   reflect()
 }
 function speed(){
   rate=rate===1?0.8:rate===0.8?1.2:1
   if(media)media.defaultPlaybackRate=media.playbackRate=rate
   $('[data-speed]').textContent=rate+'×'
 }
 return {time,script,play,frame,pause,stop,seek,speed,rewind:()=>seek((media?.currentTime||0)-5)}
}
