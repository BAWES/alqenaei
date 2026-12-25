// The historical record and the browsable family tree have separate lifetimes.
// Existing story IDs remain valid. No names or queries go to a remote service.
;(() => {
  'use strict'
  const {events} = window.HISTORY_DATA
  const tree = window.TREE_DATA
  const branches = [...window.CATALOG.branches, ...(tree?.extra || [])]
  const index = rows => new Map(rows.map(row => [row.id, row]))
  const families = index(branches)
  const people = tree ? window.HISTORY_DATA.people.map(p=>({...p})) : window.HISTORY_DATA.people
  const persons = index(people), suggestions = new Map(), partners = new Map()
  const womenInRecords = new Set([
    'l-moudhi', 'l-latifa-mutawa', 'l-maryam-waqf', 'l-salha', 'l-munira-badr',
    'l-hessa', 'l-sharifa', 'fatima', 'fatima-badr', 'lulwa', 'aisha'
  ])
  const bucket = (map,k,v) => {
    if(!map.has(k))map.set(k,[])
    map.get(k).push(v)
  }
  function relative(map,a,b) {
    bucket(map,a,b)
    bucket(map,b,a)
  }
  if(tree){
    const idFor = i => tree.matches[i] || 't-'+i
    const pair = ar => ar ? {ar,en:tree.names[ar]} : {ar:'اسم غير مسجّل',en:'Name unrecorded'}
    for(const [branch,rows] of Object.entries(tree.branches)) {
      for(const [key,ar,flags,father,mother] of rows) {
        const id=idFor(key)
        let p=persons.get(id)
        if(!p){
          p={id,name:pair(ar)}
          persons.set(id,p)
          people.push(p)
        }
        p.given=pair(ar)
        p.aliases=(tree.aliases[key]||[]).map(pair)
        p.unnamed=!ar
        p.uncertain=flags.includes('q')
        p.outside=branch==='unplaced'
        if(!p.outside)p.family=branch
        p.branch ||= p.family
        if(flags.startsWith('F'))womenInRecords.add(id)
        if(father) {
          if(flags.includes('f'))relative(suggestions,id,idFor(father))
          else p.father=idFor(father)
        }
        if(mother) {
          if(flags.includes('m'))relative(suggestions,id,idFor(mother))
          else p.mother=idFor(mother)
        }
      }
    }
    for(const [a,b,uncertain] of tree.couples)relative(uncertain?suggestions:partners,idFor(a),idFor(b))
  }
  const branchIds=p=>[...new Set([p.branch,p.family].filter(Boolean))]
  const grouped=new Map(branches.map(b=>[b.id,[]]))
  const ancestors = person => [person.father,person.mother].filter(Boolean).map(id => persons.get(id))
  const offspring = new Map(people.map(p => [p, []]))
  for (const p of people) {
    for (const parent of ancestors(p)) offspring.get(parent).push(p)
    for (const b of branchIds(p)) grouped.get(b).push(p)
  }
  const immediate = p => [...ancestors(p), ...offspring.get(p)]
  const spouses = p => (partners.get(p.id)||[]).map(id=>persons.get(id))
  function lineageOf(p) {
    const list=[]
    while(p?.father){
      p=persons.get(p.father)
      list.push(p)
    }
    return list
  }
  const short=p=>p.given||p.name
  const equivalent=new Map()
  for(const p of people)bucket(equivalent,[p.father||p.mother||'',p.branch||'',short(p).ar].join('/'),p)
  const twins=new Map()
  for(const group of equivalent.values())if(group.length>1)group.forEach((p,i)=>twins.set(p,i+1))
  // Prefer a path composed solely of recorded parent links. Only try marriage
  // when requested and no such route exists. Tentative links are never used.
  function path(start,end,marriage=false) {
    if(!offspring.has(start)||!offspring.has(end))return []
    const previous=new Map([[start,null]])
    for(const current of previous.keys()){
      if(current===end){
        const steps=[]
        for(let p=end;p;p=previous.get(p))steps.unshift(p)
        return steps
      }
      const adjacent=immediate(current)
      if(marriage)adjacent.push(...spouses(current))
      for(const neighbor of adjacent)if(!previous.has(neighbor))previous.set(neighbor,current)
    }
    return []
  }

  const escape = s => String(s).replace(/[&<>"']/g, c => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[c])
  const state = {
    person:'', a:'', b:'', queries:Object.create(null), limits:Object.create(null),
    overview: false, scale: 1, expanded: new Set(), pans: new Map()
  }
  let lang = 'ar', view = ''
  const tr = (ar, en) => lang === 'ar' ? ar : en
  const name = p => escape(p.name[lang])
  const n = value => lang === 'ar' ? String(value).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : String(value)
  const collators={ar:new Intl.Collator('ar'),en:new Intl.Collator('en')}
  const ordered = arr => [...arr].sort((a,b) => collators[lang].compare(a.name[lang],b.name[lang]))
  const treeUrl = id => '#' + lang + '/tree/' + id
  const glyphs = {
    tree:'M10 3h4v5h-4zM12 8v4m-8 4v-4h16v4M2 16h4v5H2zM10 16h4v5h-4zm2-4v4m6 0h4v5h-4z',
    search:'M21 21l-5-5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z',
    papers:'M4 6v15h12M8 3h12v15H8zm3 4h6m-6 4h4',
    path:'M8 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0zm14 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM8 6h9a3 3 0 1 1 0 6H7a3 3 0 0 0 0 6h9',
    next:'M5 12h14m-6-6 6 6-6 6', out:'M14 4h6v6m0-6L9 15M9 5H4v15h15v-5',
    book:'M12 7Q7 4 2 5v14q6-1 10 2 4-3 10-2V5q-5-1-10 2v14',
    fold:'m5 9 7 7 7-7', center:'M12 2v4m0 12v4M2 12h4m12 0h4M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z'
  }
  function symbol(which) {
    return `<svg class="lg-ico lg-${which}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${glyphs[which]}"/></svg>`
  }
  function sprig() {
    return `<svg class="lg-leaves" aria-hidden="true" viewBox="0 0 124 90">
      <path d="M120 80Q46 68 15 18M59 58Q33 51 16 54M77 65Q65 46 63 29" fill="none" stroke="#a87831" stroke-width="2"/>
      <g fill="currentColor">
        <path d="M29 37Q7 32 4 6q22 10 25 31M50 53Q27 30 42 10q10 24 8 43M68 53Q52 27 61 12q9 17 7 41"/>
        <path d="M61 59Q19 47 6 60q29 5 55-1M87 70Q56 79 36 67q21-4 51 3M107 77Q86 91 70 84q12-8 37-7"/>
        <path d="M79 64Q76 28 99 23Q83 45 79 64M99 74Q88 57 109 46Q107 61 99 74"/>
      </g>
      <g fill="#bf7937"><circle cx="23" cy="46" r="4"/><circle cx="77" cy="24" r="3"/><circle cx="114" cy="68" r="4"/></g>
    </svg>`
  }
  const crest = p => `<div class="lg-crest" aria-hidden="true">${sprig()}<b lang="ar">${escape(p.name.ar[0])}</b>${sprig()}</div>`

  function top(section) {
    const options = [
      ['home', 'tree', tr('الشجرة','Tree')],
      ['people', 'search', tr('الأسماء','Names')],
      ['branches', 'papers', tr('الفروع','Branches')],
      ['compare', 'path', tr('القرابة','Kinship')]
    ]
    return `<div class="lg-top"><h1>${tr('شجرة العائلة','Family tree')}</h1>
      <nav class="lg-tabs" aria-label="${tr('تصفّح الشجرة','Explore the tree')}">
      ${options.map(([id,icon,title]) => `<a href="${treeUrl(id)}"${section===icon?' aria-current="page"':''}>${symbol(icon)}${title}</a>`).join('')}
      </nav></div>`
  }

  function labelStep(previous, current) {
    if (spouses(previous).includes(current)) return tr('زواج','Marriage')
    if (previous.father === current.id) return tr('الأب','Father')
    if (previous.mother === current.id) return tr('الأم','Mother')
    if (current.mother === previous.id) return tr('ابن أو ابنة من جهة الأم','Child through mother')
    return tr('ابن أو ابنة من جهة الأب','Child through father')
  }

  function kinGroup(center, relatives, upper) {
    if (!relatives.length) return ''
    const label = upper ? tr('الوالدان','Parents') : tr('الأبناء والبنات','Children')
    return `<div class="lg-kin ${upper?'lg-above':'lg-below'}" role="group" aria-label="${label}">
      ${relatives.map(p => `<a href="${treeUrl(p.id)}">
        <span>${upper?labelStep(center,p):tr('من الأبناء','Child')}</span>
        <strong>${name(p)}${twins.has(p)?` · ${n(twins.get(p))}`:''}</strong>
      </a>`).join('')}</div>`
  }
  function closeFamily(p) {
    const linked = immediate(p).length
    return `<div class="lg-near">
      ${kinGroup(p, ancestors(p), true)}
      <div class="lg-focus">${crest(p)}<h2>${name(p)}</h2></div>
      ${kinGroup(p, offspring.get(p), false)}
      <p class="lg-hint">${linked
        ? tr('اختَر اسماً لتتبع صلته بالعائلة.','Select a name to follow that person’s family.')
        : tr('ما لقينا في السجلّ صلة موثّقة لهالاسم حتى الآن.','No parent or child link is recorded here yet.')}</p>
      ${linked ? `<button type="button" data-lg-wide>${symbol('tree')}${tr('شوف جيلين فوق وتحت','See two generations each way')}</button>` : ''}
    </div>`
  }

  // Layout uses the selected person’s connected component only. Parent links
  // are the sole constraint on generation. Unknown relatives stay unplotted.
  function graph(center) {
    // Explore both sides without drawing thousands of nodes at once.
    // Moving focus reveals the next two steps. A branch outline has no cap.
    const rank = new Map([[center,0]])
    const depth = new Map([[center,0]])
    for(const [p,r] of rank){
      if(tree && depth.get(p)===2)continue
      for(const next of immediate(p)){
        if(rank.has(next))continue
        depth.set(next,depth.get(p)+1)
        rank.set(next,r+(ancestors(p).includes(next)?-1:1))
      }
    }
    const upper=p=>ancestors(p).filter(q=>rank.get(q)===rank.get(p)-1)
    const lower=p=>offspring.get(p).filter(q=>rank.get(q)===rank.get(p)+1)
    const low = Math.min(...rank.values())
    const rows = Array.from({length:Math.max(...rank.values())-low+1},()=>[])
    // Stable starting order keeps the layout consistent across languages.
    for (const p of people) if (rank.has(p)) rows[rank.get(p)-low].push(p)
    // Alternate barycentric passes to keep related parents and children near
    // each other without implying any relationship between two co-parents.
    const mean = (p,side) => {
      const row = rows[rank.get(p)-low+side]
      const near = side < 0 ? upper(p) : lower(p)
      if (!near.length) return Number.POSITIVE_INFINITY
      return near.reduce((sum,q) => sum+row.indexOf(q),0)/near.length
    }
    for (let pass=0;pass<3;pass++){
      for (let i=rows.length-2;i>=0;i--) rows[i].sort((a,b)=>mean(a,1)-mean(b,1))
      for (let i=1;i<rows.length;i++) rows[i].sort((a,b)=>mean(a,-1)-mean(b,-1))
    }
    const cell=17, stride=10, width=cell*Math.max(...rows.map(row=>row.length)),height=stride*rows.length
    const points=new Map()
    rows.forEach((row,level)=>row.forEach((p,i)=>points.set(p,{
      x:width/2+(i-(row.length-1)/2)*cell, y:stride*(level+.5)
    })))
    const lines=[],nodes=[]
    for(const [p,{x,y}] of points){
      for(const par of upper(p)){
        const parent=points.get(par), midway=(parent.y+y)/2
        lines.push(`<path d="M${parent.x} ${parent.y} C${parent.x} ${midway+3} ${x} ${midway-3} ${x} ${y}"
          class="${par===center||p===center?'lg-hot':''}" vector-effect="non-scaling-stroke"/>`)
      }
      nodes.push(`<a href="${treeUrl(p.id)}" dir="${tr('rtl','ltr')}" ${center===p?'aria-current="page"':''}
        style="left:${x}em;top:${y}em">${name(p)}</a>`)
    }
    return `<div class="lg-chart">
      <div class="lg-controls">
        <button type="button" data-lg-wide>${tr('العائلة القريبة','Close family')}</button>
        <div>
          <button type="button" data-lg-zoom="-1" aria-label="${tr('تصغير','Zoom out')}">−</button>
          <button type="button" data-lg-center aria-label="${tr('رجوع إلى الاسم المختار','Centre selected person')}">${symbol('center')}</button>
          <button type="button" data-lg-zoom="1" aria-label="${tr('تكبير','Zoom in')}">+</button>
        </div>
      </div>
      <div class="lg-viewport" dir="ltr" tabindex="0" role="region" aria-label="${tr('الأجيال المتصلة','Connected generations')}">
        <div class="lg-mat" style="width:${width}em;height:${height}em;font-size:${state.scale}rem">
          <svg aria-hidden="true" viewBox="0 0 ${width} ${height}">${lines.join('')}</svg>
          ${nodes.join('')}
        </div>
      </div>
      <p class="lg-hint">${tr('حرّك الشجرة بإصبعك، واختَر أي اسم.','Scroll the tree and select any name.')}</p>
    </div>`
  }

  function fold(key, title, content) {
    return `<details data-lg-details="${key}"${state.expanded.has(key)?' open':''}>
      <summary>${title}${symbol('fold')}</summary>${content}</details>`
  }
  function simplify(s) {
    return s.toLowerCase().normalize('NFKD').replace(/[\p{M}\u0640'’]/gu,'')
      .replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/الجناعات/g,'القناعات')
      .replace(/[-‐‑–—]/g,' ').replace(/\byou?(?:ss|s)[ueo]f\b/g,'yusuf')
      .replace(/\b(?:eissa|isa)\b/g,'issa').replace(/\bhuss(?:ein|ain)\b/g,'husain')
      .replace(/\bm[ou]hamm?[ae]d\b/g,'muhammad').replace(/\b(?:hissa|hessa)\b/g,'hessa')
      .replace(/\bkhaled\b/g,'khalid').replace(/\bahmed\b/g,'ahmad')
      .replace(/\bmutaw[ae]a?\b/g,'mutawa').replace(/\babd[ue]?l?\s+/g,'abdul')
      .replace(/\b(?:sayyab|siab|siyab)\b/g,'sayyab')
      .replace(/\s+/g,' ').trim()
  }
  const compact=s=>simplify(s).replace(/\s/g,'')
  // Keep an exact branch query scoped. Short forms such as Badr also work
  // as given names, so leave those available to both kinds of search.
  const familyKeys=branches.map(b=>{
    const {ar,en}=b.name
    const exact=[compact(ar),compact(en)]
    const keys=new Set(exact)
    if(/^Al-/.test(en)){
      keys.add(compact(en.slice(3)))
      keys.add(compact(ar.slice(2)))
    }
    return {b,exact,keys:[...keys]}
  })
  const normalized=new Map()
  function terms(pair){
    const key=pair.en+'/'+pair.ar
    if(!normalized.has(key))normalized.set(key,[compact(pair.ar),compact(pair.en)])
    return normalized.get(key)
  }
  function queryKeys(text){
    const plain=text.replace(/\s/g,'')
    const line=text.replace(/(^| )(?:bin|ibn|bint|بن|ابن|بنت)(?= )/gu,'').replace(/\s/g,'')
    return {plain,line,mixed:/[a-z]/.test(line)&&/[ء-ي]/.test(line)}
  }
  function follows(parts,key){
    for(const part of parts){
      const next=part.find(v=>key.startsWith(v))
      if(!next)return part.some(v=>v.startsWith(key))
      key=key.slice(next.length)
      if(!key)return true
    }
    return false
  }
  function rank({names,lines,chain},{plain,line,mixed}){
    if(!plain)return 4
    if(names.includes(plain))return 0
    if(line&&(mixed?follows(chain,line):lines.some(v=>v.startsWith(line))))return 1
    if(names.some(v=>v.startsWith(plain)))return 2
    if(names.some(v=>v.includes(plain)))return 3
    return 5
  }
  let directoryIndex
  function search(query='') {
    const q=simplify(query).replace(/^ال (ال)/,'$1'),key=q.replace(/\s/g,'')
    if(!key)return {branches,people}
    const matched=[], filtered=new Map()
    for(const {b,exact,keys} of familyKeys){
      if(exact.includes(key))return {branches:[b],people:grouped.get(b.id)}
      if(keys.some(k=>k.includes(key)))matched.push(b)
      // Test both surname-first and surname-last spellings. Count the
      // characters without spaces so that Al Foo and AlFoo are equivalent.
      for(const k of keys){
        const front=key.startsWith(k)
        if(!front&&!key.endsWith(k))continue
        let rest=q,chars=k.length
        while(chars>0){
          if(rest.at(front?0:-1)!==' ')chars--
          rest=front?rest.slice(1):rest.slice(0,-1)
        }
        filtered.set(b.id,queryKeys(rest.trim()))
        break
      }
    }
    if(!directoryIndex){
      directoryIndex=people.map(p=>{
        const chain=[p,...lineageOf(p)].map(q=>terms(short(q)))
        const names=new Set([short(p),p.name,...p.aliases||[]].flatMap(terms))
        return {p,branches:branchIds(p),names:[...names],chain,
          lines:[0,1].map(i=>chain.map(a=>a[i]).join(''))}
      }).sort((a,b)=>collators.ar.compare(a.lines[0],b.lines[0]))
    }
    const whole=queryKeys(q)
    const hits=[[],[],[],[],[]]
    for(const record of directoryIndex){
      let score=rank(record,whole)
      for(const id of record.branches)if(filtered.has(id))score=Math.min(score,rank(record,filtered.get(id)))
      if(score<5)hits[score].push(record.p)
    }
    return {branches:matched,people:hits.flat()}
  }

  // Extend only the ambiguous result rows beyond the grandfather.
  const longer=new Set()
  for(const language of ['ar','en']){
    const seen=new Map()
    for(const p of people){
      if(!p.father)continue
      const key=[p.name[language],p.branch,...lineageOf(p).slice(0,3).map(q=>short(q)[language])].join('/')
      if(seen.has(key)){longer.add(p);longer.add(seen.get(key))}
      else seen.set(key,p)
    }
  }
  const digits=(v,l)=>l==='ar'?String(v).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]):String(v)
  function describe(p,l=lang){
    const ar=l==='ar'
    const parts=[]
    if(p.father){
      const line=lineageOf(p).slice(0,longer.has(p)?undefined:3).map(q=>short(q)[l]).join(' ')
      parts.push((ar?'الأب ':'Father · ')+line)
    }else if(p.mother){
      parts.push((ar?'الأم ':'Mother · ')+short(persons.get(p.mother))[l])
    }else if(!p.branch){
      const child=offspring.get(p)?.[0], spouse=spouses(p)[0]
      if(child)parts.push((ar?'من الأبناء ':'Child · ')+[child,...lineageOf(child).slice(0,2)].map(a=>short(a)[l]).join(' '))
      else if(spouse)parts.push((ar?'زواج ':'Spouse · ')+[spouse,...lineageOf(spouse).slice(0,2)].map(a=>short(a)[l]).join(' '))
    }
    for(const b of branchIds(p))parts.push(families.get(b).name[l])
    if(!p.branch)parts.push(ar?'الفرع غير محدّد':'Branch unassigned')
    if(twins.has(p))parts.push((ar?'تمييز ':'Entry ')+digits(twins.get(p),l))
    if(p.uncertain)parts.push(ar?'القراءة غير مؤكدة':'Uncertain reading')
    return parts.join(' · ')
  }

  function profile(p) {
    const stories=events.filter(event=>event.people.includes(p.id))
    const dates=p.years&&p.years!=='—'?n(p.years).replace(/^c\. /,tr('نحو ','c. ')):''
    const wide=state.overview&&immediate(p).length>0
    const trail=lineageOf(p)
    const possible=(suggestions.get(p.id)||[]).map(id=>persons.get(id))
    const links=group=>group.map(person=>row(person)).join('')
    return `<div class="lg-spread${wide?' lg-wide':''}">
      <div class="lg-garden">${wide?graph(p):closeFamily(p)}</div>
      <article class="lg-life">
        ${wide?`<h2>${name(p)}</h2>`:''}
        <p class="lg-byline">${escape(describe(p))}</p>
        ${p.given&&!p.unnamed?`<p class="lg-reading"><bdi lang="ar">${escape(p.given.ar)}</bdi> · ${tr('بالأحرف اللاتينية','Transliteration')} <bdi lang="en">${escape(p.given.en)}</bdi></p>`:''}
        ${p.aliases?.length?`<p class="lg-reading">${tr('صيغ أخرى للاسم','Other name forms')} · ${p.aliases.map(v=>`<bdi>${escape(v[lang])}</bdi>`).join(' · ')}</p>`:''}
        <a class="lg-compare" href="${treeUrl('from-'+p.id)}">${symbol('path')}${tr('ابحث عن صلة قرابة','Trace a relationship')}</a>
        ${trail.length?`<h3>${tr('سلسلة الآباء','Paternal line')}</h3>
          <ol class="lg-trail">${trail.map(q=>`<li><a href="${treeUrl(q.id)}">${escape(short(q)[lang])}</a></li>`).join('')}</ol>`:''}
        ${spouses(p).length?`<h3>${tr('روابط الزواج','Marriage')}</h3>${links(spouses(p))}`:''}
        ${possible.length?fold('possible-'+p.id,tr('صلات محتملة خارج حساب القرابة','Possible links excluded from kinship'),links(possible)):''}
        ${dates?`<p class="lg-dates">${tr('تواريخ مذكورة في السجلّ','Dates in the record')} · <bdi>${escape(dates)}</bdi></p>`:''}
        ${p.bio?`<p class="lg-bio">${escape(p.bio[lang])}</p>`:''}
        ${stories.length?`<h3>${tr('من الحكايات','In the stories')}</h3>
          ${stories.map(e=>`<a class="lg-entry" href="#${lang}/story/${e.id}">${symbol('book')}
            <span>${escape(e.title[lang])}</span>${symbol('next')}</a>`).join('')}`:''}
        ${branchIds(p).map(id=>`<a class="lg-entry" href="${treeUrl(id)}">${symbol('tree')}<span>${tr('تصفّح فرع','Explore')} ${name(families.get(id))}</span>${symbol('next')}</a>`).join('')}
      </article>
    </div>`
  }

  function row(p,picker='') {
    const content=`<span>${name(p)}<small>${escape(describe(p))}</small></span>${symbol('next')}`
    return picker ? `<button class="lg-entry" type="button" data-lg-pick="${picker}" value="${p.id}">${content}</button>`
      : `<a class="lg-entry" href="${treeUrl(p.id)}" data-lg-record="${p.id}">${content}</a>`
  }
  const branchTiles=rows=>`<div class="lg-tiles">${rows.map(b=>`<a href="${treeUrl(b.id)}" data-lg-record="${b.id}">
    <span>${name(b)}<small>${n(grouped.get(b.id).length)} ${tr('سجل','records')}</small></span>${symbol('next')}</a>`).join('')}</div>`
  function field(key,placeholder){
    return `<label class="lg-search">${symbol('search')}
      <input data-lg-search="${key}" type="search" placeholder="${placeholder}" aria-label="${placeholder}"
        dir="auto" maxlength="100" autocomplete="off" value="${escape(state.queries[key]||'')}">
    </label>`
  }
  const chunk=48
  function results(key) {
    const query=state.queries[key]?.trim()||''
    const pick=key==='a'||key==='b'
    const scoped=families.has(key)
    const found=search(query)
    const showBranches=!scoped&&!pick&&!['women','unassigned'].includes(key)&&(key!=='people'||query)
    const showPeople=key!=='branches'&&(key!=='home'||query)
    const matches=showBranches?ordered(found.branches):[]
    let names=showPeople?found.people:[]
    if(scoped)names=names.filter(p=>branchIds(p).includes(key))
    if(key==='women')names=names.filter(p=>womenInRecords.has(p.id))
    if(key==='unassigned')names=names.filter(p=>!p.branch)
    if(showPeople&&(!query||found.branches.some(b=>found.people===grouped.get(b.id))))names=ordered(names)
    const limit=state.limits[key]||chunk
    const count=names.length+matches.length
    return `<div class="lg-count" role="status">${!count?tr('ما لقينا الاسم. جرّب جزءاً منه.','No matches. Try a shorter name.'):
      [matches.length?n(matches.length)+' '+tr('فرع',matches.length===1?'branch':'branches'):'',names.length?n(names.length)+' '+tr('سجل',names.length===1?'record':'records'):''].filter(Boolean).join(' · ')}</div>
      ${matches.length?branchTiles(matches):''}
      <div class="lg-directory">${names.slice(0,limit).map(p=>row(p,pick?key:'')).join('')}</div>
      ${names.length>limit?`<button class="lg-more" type="button" data-lg-more="${key}">${tr('عرض المزيد','Show more')} · ${n(limit)} / ${n(names.length)}</button>`:''}`
  }
  function directory(kind) {
    const home=kind==='home',branch=kind==='branches',women=kind==='women'
    return `<div class="lg-ledger">
      ${home?`<p class="lg-intro">${tr('اكتب اسمك واسم الأب أو اختر فرعاً من العائلة.','Enter a name and father’s name, or choose a family branch.')}</p>`:
        branch?'':`<div class="lg-filter">
          <a href="${treeUrl('people')}" ${kind==='people'?'aria-current="page"':''}>${tr('الكل','Everyone')}</a>
          <a href="${treeUrl('women')}" ${women?'aria-current="page"':''}>${tr('نساء العائلة','Women in the records')}</a>
          <a href="${treeUrl('unassigned')}" ${kind==='unassigned'?'aria-current="page"':''}>${tr('بدون فرع','Branch unassigned')}</a>
        </div>`}
      ${field(kind,branch?tr('ابحث عن فرع','Find a branch'):tr('ابحث بالاسم أو الفرع','Search by name or branch'))}
      <div data-lg-list="${kind}">${results(kind)}</div>
    </div>`
  }

  // An outline has one position per member. Secondary parent and marriage
  // links are available on their profile, without duplicating subtrees.
  function outline(b) {
    const rows=grouped.get(b.id), members=new Set(rows)
    const children=new Map()
    for(const person of rows)bucket(children,ancestors(person).find(q=>members.has(q)),person)
    const draw=parent=>(children.get(parent)||[]).map(p=>{
      const next=children.get(p)
      const anchor=`<a href="${treeUrl(p.id)}">${name(p)}</a>`
      if(!next)return `<div class="lg-tip">${anchor}</div>`
      return `<details data-lg-details="node-${p.id}"${state.expanded.has('node-'+p.id)?' open':''}>
         <summary>${anchor}<span>${n(next.length)} ${symbol('fold')}</span></summary>
         <div>${draw(p)}</div></details>`
    }).join('')
    return `<div class="lg-outline">
      <button data-lg-unfold type="button">${tr('افتح الفرع كاملاً','Expand entire branch')}</button>
      <button data-lg-fold type="button">${tr('طيّ الكل','Collapse all')}</button>
      ${draw(undefined)}</div>`
  }
  function branchPage(b) {
    return `<div class="lg-branch">
      <a class="lg-back" href="${treeUrl('branches')}">${symbol('next')}${tr('كل الفروع','All branches')}</a>
      <h2>${name(b)}</h2>
      <div class="lg-filter">
        <a href="${treeUrl(b.id)}" aria-current="page">${tr('الأسماء','Names')}</a>
        <a href="${treeUrl('line-'+b.id)}">${tr('تتبّع الأجيال','Generations')}</a>
      </div>
      ${field(b.id,tr('ابحث داخل الفرع','Search this branch'))}
      <div data-lg-list="${b.id}">${results(b.id)}</div></div>`
  }
  function routeBetween(a,b) {
    if(!a||!b)return ''
    if(a===b)return `<p>${tr('اختر شخصاً ثانياً عشان تبيّن الصلة.','Select a different person to trace a link.')}</p>`
    let steps=path(a,b)
    const marriage=!steps.length
    if(marriage)steps=path(a,b,true)
    if(!steps.length)return `<p>${tr('ما لقينا صلة مسجّلة بين الاسمين.','No link recorded between these two people.')}</p>`
    return `<h3>${marriage?tr('صلة تشمل المصاهرة','Connection through marriage'):tr('صلة عبر الوالدين والأبناء','Parent and child links')}</h3>
      <ol>${steps.map((p,i)=>`<li>
      ${i?`<span>${labelStep(steps[i-1],p)}</span>`:''}
      <a href="${treeUrl(p.id)}">${name(p)}</a></li>`).join('')}</ol>`
  }
  function comparison() {
    function picker(key,label){
      const p=persons.get(state[key])
      return `<div><h3>${label}</h3>${p?`${row(p)}
        <button type="button" data-lg-clear="${key}">${tr('تغيير الاسم','Change person')}</button>`:
        `${field(key,tr('الاسم واسم الأب أو الفرع','Name, father or branch'))}
        <div data-lg-list="${key}">${state.queries[key]?results(key):''}</div>`}</div>`
    }
    return `<div class="lg-comparison">
      <h2>${tr('شنو صلة القرابة؟','How are they connected?')}</h2>
      <p>${tr('ابحث عن اسمين واخترهما لتشوف الصلة بينهما.','Search for two people and select each to trace the connection.')}</p>
      <div class="lg-pair">${picker('a',tr('الاسم الأول','First person'))}${picker('b',tr('الاسم الثاني','Second person'))}</div>
      <div class="lg-pathway" role="status">${routeBetween(persons.get(state.a),persons.get(state.b))}</div>
      <a class="lg-entry" href="#${lang}/notebook"><span>${tr('ابحث عن صلة في دفتر العائلة الخاص','Trace a connection in your private notebook')}</span>${symbol('next')}</a>
    </div>`
  }

  function render(id,language) {
    lang=language==='en'?'en':'ar'
    const previous=view
    view=id||'home'
    let section='tree',body
    if(view==='branches'||families.has(view)){
      section='papers'
      body=view==='branches'?directory(view):branchPage(families.get(view))
    }else if(view.startsWith('line-')&&families.has(view.slice(5))){
      section='papers'
      const b=families.get(view.slice(5))
      body=`<div class="lg-branch"><a class="lg-back" href="${treeUrl(b.id)}">${symbol('next')}${name(b)}</a>
        <h2>${tr('تتبّع الأجيال','Generations')}</h2>
        <p>${tr('اضغط السهم لتشوف الأبناء أو الاسم لعرض العائلة.','Use the arrow to reveal children. Select a name to see the family.')}</p>
        ${outline(b)}</div>`
    }else if(view==='compare'||(view.startsWith('from-')&&persons.has(view.slice(5)))){
      section='path'
      if(view.startsWith('from-')&&view!==previous){
        state.a=view.slice(5)
        state.b=''
        state.queries.a=state.queries.b=''
      }
      body=comparison()
    }else if(view==='people'||view==='women'||view==='unassigned'){
      section='search'
      body=directory(view)
    }else if(persons.has(view)){
      if(!persons.has(previous))state.overview=false
      state.person=view
      body=profile(persons.get(view))
    }else{
      body=directory('home')
    }
    return `<section class="lineage" lang="${lang}" dir="${tr('rtl','ltr')}">
      ${top(section)}${body}
      <p class="lg-scope">${tr('هذي مسوّدة عائلية. تشابه الأسماء ما يعني إنها لشخص واحد. الصلات المحتملة ما تدخل في حساب القرابة.',
        'This family tree is a draft. Names can repeat. Possible links are excluded from kinship paths.')}</p>
    </section>`
  }

  function mount() {
    const root=document.querySelector('.lineage')
    if(!root?.dataset||root.dataset.lgReady)return
    root.dataset.lgReady='true'
    const get=selector=>root.querySelector(selector)
    function refresh(key,more=false){
      const list=get(`[data-lg-list="${key}"]`)
      const picker=key==='a'||key==='b'
      const start=state.limits[key]||chunk
      state.limits[key]=more?start+chunk:chunk
      list.innerHTML=picker&&!state.queries[key]?'':results(key)
      if(more)list.querySelectorAll('.lg-directory .lg-entry')[start]?.focus()
    }
    for(const field of root.querySelectorAll('[data-lg-search]')){
      const key=field.dataset.lgSearch
      field.addEventListener('input',()=>{
        state.queries[key]=field.value
        refresh(key)
      })
    }
    for(const panel of root.querySelectorAll('[data-lg-details]')){
      panel.ontoggle=()=>{
        if(panel.open)state.expanded.add(panel.dataset.lgDetails)
        else state.expanded.delete(panel.dataset.lgDetails)
      }
    }
    function updateComparison(key,id){
      state[key]=id
      if(!id){state.queries[key]='';state.limits[key]=chunk}
      get('.lg-comparison').outerHTML=comparison()
      delete root.dataset.lgReady
      mount()
      const next=!id?key:!state.a?'a':!state.b?'b':''
      if(next)get(`[data-lg-search="${next}"]`).focus()
      else get('.lg-pathway').scrollIntoView({block:'nearest'})
    }

    function position(restore) {
      const pane=get('.lg-viewport')
      if (!pane)return
      const anchor=get('.lg-mat [aria-current]')
      const key=view+'@'+state.scale
      const saved=restore&&state.pans.get(key)
      pane.scrollLeft=saved?saved.x:anchor.offsetLeft-pane.clientWidth/2
      pane.scrollTop=saved?saved.y:anchor.offsetTop-pane.clientHeight/2
      pane.onscroll=()=>state.pans.set(key,{x:pane.scrollLeft,y:pane.scrollTop})
      get('[data-lg-zoom="-1"]').disabled=state.scale<=0.7
      get('[data-lg-zoom="1"]').disabled=state.scale>=1.6
    }
    position(true)
    root.onclick=e=>{
      const button=e.target.closest('button')
      if (!button)return
      if(button.hasAttribute('data-lg-more'))refresh(button.dataset.lgMore,true)
      else if(button.hasAttribute('data-lg-clear'))updateComparison(button.dataset.lgClear,'')
      else if(button.hasAttribute('data-lg-pick'))updateComparison(button.dataset.lgPick,button.value)
      else if(button.hasAttribute('data-lg-unfold')||button.hasAttribute('data-lg-fold')){
        for(const panel of root.querySelectorAll('.lg-outline details'))panel.open=button.hasAttribute('data-lg-unfold')
      }else if (button.hasAttribute('data-lg-wide')){
        state.overview=!state.overview
        const p=persons.get(state.person)
        get('.lg-spread').outerHTML=profile(p)
        delete root.dataset.lgReady
        mount()
        get('[data-lg-wide]').focus({preventScroll:true})
        get('.lg-garden').scrollIntoView({block:'nearest'})
      } else if (button.hasAttribute('data-lg-center')) {
        position(false)
      } else if(button.hasAttribute('data-lg-zoom')){
        state.scale=Math.max(.7,Math.min(1.6,(Math.round(state.scale*10)+Number(button.dataset.lgZoom)*2)/10))
        get('.lg-mat').style.fontSize=state.scale+'rem'
        position(false)
      }
    }
  }
  window.lineage={render,mount,path,search,describe}
})()
