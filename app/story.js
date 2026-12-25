// The cursor lives in the story, independent of the language and audio element.
;(() => {
  const {BOOK,GUIDE,TRACKS} = window
  const library = new Map()
  const visits = new Map()
  const stamps = new Set(), finished = new Set()
  const key = 'alqenaei:visit:v1'
  let last = '', save = false
  const find = id => BOOK.find(c=>c.scenes.some(s=>s.id===id))
  for (const chapter of BOOK) {
    const lines = {ar:[],en:[]}
    let gate = 0
    for (const lang of ['ar','en']) {
      const {starts,duration,pause} = chapter.audio[lang]
      chapter.scenes.forEach(({id,[lang]:sizes},i)=>{
        const words=GUIDE[id][lang].split(/\s+/)
        const times=TRACKS[id][lang].marks.map(m=>starts[i]+m/100)
        let n=0
        for(const size of sizes) {
          lines[lang].push({
            id, words:words.slice(n,n+size), times:times.slice(n,n+size),
            start:n===0?starts[i]:times[n]
          })
          n+=size
        }
        if(id===chapter.after)gate=lines[lang].length
      })
      lines[lang].forEach((line,i)=>{
        line.end=(i+1===gate?pause:lines[lang][i+1]?.start)??duration
      })
    }
    library.set(chapter.key,{chapter,lines,gate,count:lines.ar.length})
  }
  function fresh(book) {
    return {book,i:0,part:0,phase:'story',step:0,passed:false,read:false}
  }
  function open(id,scene) {
    const book=library.get(id)
    if(!book)return
    let visit=visits.get(id)||fresh(book)
    if(scene) {
      const idx=book.lines.ar.findIndex(l=>l.id===scene)
      if(idx>=0 && (visit.phase!=='story'||book.lines.ar[visit.i].id!==scene)) {
        visit=fresh(book)
        seek(visit,idx)
      }
    }
    visits.set(id,visit)
    last=id
    return visit
  }
  function seek(v,i,part=0){
    v.phase='story'
    v.i=Math.max(0,Math.min(v.book.count-1,i))
    v.part=Math.max(0,Math.min(.999,part))
    if(v.i>=v.book.gate)v.passed=true
  }
  function time(v,lang) {
    const line=v.book.lines[lang][v.i]
    return line.start+(line.end-line.start)*v.part
  }
  function locate(v,lang,t) {
    const lines=v.book.lines[lang]
    const i=Math.max(0,lines.findLastIndex(l=>l.start<=t))
    const line=lines[i]
    seek(v,i,(t-line.start)/Math.max(.01,line.end-line.start))
  }
  function stopAt(v,i) {
    v.i=i-1
    v.part=.999
    if(i===v.book.gate&&!v.passed)v.phase='moment'
    else {
      v.phase='end'
      finished.add(v.book.chapter.key)
    }
    persist()
  }
  function tick(v,lang,t,ended=false) {
    if(v.phase!=='story')return
    const {pause,duration}=v.book.chapter.audio[lang]
    if(!v.passed&&(t>=pause||ended))stopAt(v,v.book.gate)
    else if(ended||t>=duration)stopAt(v,v.book.count)
    else locate(v,lang,t)
  }
  function forward(v) {
    if(v.phase==='end')return
    if(v.phase==='moment')v.passed=true
    if(v.i+1===v.book.count||(!v.passed&&v.i+1===v.book.gate))stopAt(v,v.i+1)
    else seek(v,v.i+1)
  }
  function turn(v) {
    const id=v.book.chapter.key, max=window.moments.length(id)
    if(v.phase!=='moment'||v.step>=max)return
    if(++v.step===max)stamps.add(id)
    persist()
  }
  // The optional bookmark contains only public identifiers and reading positions.
  function persist() {
    if(!save)return true
    try {
      localStorage.setItem(key,JSON.stringify({version:2,last,finished:[...finished],stamps:[...stamps],
        pages:[...visits].map(([k,v])=>[k,v.i,v.phase,v.step,v.passed,v.read])}))
      return true
    } catch { save=false; return false }
  }
  function remember(yes) {
    save=yes
    if(yes)return persist()
    try {localStorage.removeItem(key);return true} catch {return false}
  }
  try {
    const s=JSON.parse(localStorage.getItem(key))
    if(s&&Array.isArray(s.stamps)){
      for(const {key:k,scenes} of BOOK){
        if(s.stamps.includes(k))stamps.add(k)
        if(s.finished?.includes?.(k)||scenes.every(scene=>s.read?.includes?.(scene.id)))finished.add(k)
      }
      if(s.version===2&&Array.isArray(s.pages)){
        for(const row of s.pages){
          if(!Array.isArray(row))continue
          const [k,i,phase,step,passed,read]=row
          const book=library.get(k)
          if(!book||!Number.isInteger(i)||i<0||i>=book.count)continue
          const v=open(k)
          seek(v,i)
          v.passed=v.passed||passed===true
          v.read=read===true
          if(phase==='end'&&i===book.count-1)v.phase=phase
          if(phase==='moment'&&i===book.gate-1)v.phase=phase
          if(Number.isInteger(step)&&step>=0&&step<=window.moments.length(k))v.step=step
        }
      }else if(Array.isArray(s.positions)){
        for(const id of s.positions)if(find(id))open(find(id).key,id)
      }
      last=library.has(s.last)?s.last:find(s.last)?.key||''
      save=true
    }
  }catch{ /* Storage may be unavailable in a private tab. */ }
  window.story={open,seek,time,tick,locate,forward,turn,remember,persist,find,library,visits,finished,stamps,
    get last(){return last},get saved(){return save}}
})()
