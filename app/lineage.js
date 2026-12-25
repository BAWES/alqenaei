// A route selects a public record. Only view preferences live in this module.
// The parent edges in the reviewed history are the sole source of the drawing.
;(() => {
  'use strict'
  const {people, events, sources} = window.HISTORY_DATA
  const {branches} = window.CATALOG
  const index = rows => new Map(rows.map(row => [row.id, row]))
  const persons = index(people), families = index(branches), citations = index(sources)
  const womenInRecords = new Set([
    'l-moudhi', 'l-latifa-mutawa', 'l-maryam-waqf', 'l-salha', 'l-munira-badr',
    'l-hessa', 'l-sharifa', 'fatima', 'fatima-badr', 'lulwa', 'aisha'
  ])
  const ancestors = person => [person.father, person.mother].filter(Boolean).map(id => persons.get(id))
  const offspring = new Map(people.map(p => [p, []]))
  for (const child of people) for (const parent of ancestors(child)) offspring.get(parent).push(child)
  const immediate = p => [...ancestors(p), ...offspring.get(p)]

  // BFS over explicit parent links in either direction. Co-occurrence in a
  // publication or on a branch page does not create a family link.
  function path(start, end) {
    if (!offspring.has(start) || !offspring.has(end)) return []
    const previous = new Map([[start, null]])
    for (const current of previous.keys()) {
      if (current === end) {
        const steps = []
        for (let p = end; p; p = previous.get(p)) steps.unshift(p)
        return steps
      }
      for (const neighbor of immediate(current)) {
        if (!previous.has(neighbor)) previous.set(neighbor, current)
      }
    }
    return []
  }

  const escape = s => String(s).replace(/[&<>"']/g, c => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[c])
  const state = {
    person: 'yusuf', a: 'faisal', b: 'husain', people: '', women: '', branches: '',
    overview: false, scale: 1, expanded: new Set(), pans: new Map()
  }
  let lang = 'ar', view = ''
  const tr = (ar, en) => lang === 'ar' ? ar : en
  const name = p => escape(p.name[lang])
  const n = value => lang === 'ar' ? String(value).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : String(value)
  const ordered = arr => [...arr].sort((a,b) => a.name[lang].localeCompare(b.name[lang],lang))
  const treeUrl = id => '#' + lang + '/tree/' + id
  const outward = (href,text) =>
    `<a href="${escape(href)}" target="_blank" rel="noopener noreferrer">${text} ${symbol('out')}</a>`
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
      [state.person, 'tree', tr('الشجرة','Tree')],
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
        <strong>${name(p)}</strong>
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
      ${linked ? `<button type="button" data-lg-wide>${symbol('tree')}${tr('شوف كل الأجيال المتصلة','See connected generations')}</button>` : ''}
    </div>`
  }

  // Layout uses the selected person’s connected component only. Parent links
  // are the sole constraint on generation. Unknown relatives stay unplotted.
  function graph(center) {
    const rank = new Map([[center, 0]])
    for (const [p,r] of rank) {
      for (const next of immediate(p)) {
        if (!rank.has(next)) rank.set(next,r+(next===persons.get(p.father)||next===persons.get(p.mother)?-1:1))
      }
    }
    const low = Math.min(...rank.values())
    const rows = Array.from({length:Math.max(...rank.values())-low+1},()=>[])
    // Use the same order for every focus in a component. Following a link
    // moves the viewport to the next record without rearranging the tree.
    for (const p of people) if (rank.has(p)) rows[rank.get(p)-low].push(p)
    // Alternate barycentric passes to keep related parents and children near
    // each other without implying any relationship between two co-parents.
    const mean = (p,side) => {
      const row = rows[rank.get(p)-low+side]
      const near = side < 0 ? ancestors(p) : offspring.get(p)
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
      for(const par of ancestors(p)){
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
  function profile(p) {
    const stories=events.filter(event=>event.people.includes(p.id))
    const branch=families.get(p.branch)
    const dates=p.years==='—'?'':n(p.years).replace(/^c\. /,tr('نحو ','c. '))
    const wide=state.overview && immediate(p).length>0
    return `<div class="lg-spread${wide?' lg-wide':''}">
      <div class="lg-garden">${wide?graph(p):closeFamily(p)}</div>
      <article class="lg-life">
        ${wide?`<h2>${name(p)}</h2>`:''}
        ${dates?`<p class="lg-dates">${tr('تواريخ مذكورة في السجلّ','Dates in the record')} · <bdi>${escape(dates)}</bdi></p>`:''}
        <p class="lg-bio">${escape(p.bio[lang])}</p>
        ${stories.length?`<h3>${tr('من الحكايات','In the stories')}</h3>
          ${stories.map(e=>`<a class="lg-entry" href="#${lang}/story/${e.id}">${symbol('book')}
            <span>${escape(e.title[lang])}</span>${symbol('next')}</a>`).join('')}`:''}
        ${branch?`<a class="lg-entry" href="${treeUrl(branch.id)}">${symbol('papers')}<span>${tr('رسوم الفرع','Branch charts')} · ${name(branch)}</span>${symbol('next')}</a>`:''}
        ${fold('refs-'+p.id,tr('المصادر','Sources')+' · '+n(p.sources.length),
          p.sources.map(key=>citations.get(key)).map(s=>outward(s.url,escape(s.title[lang]))).join(''))}
      </article>
    </div>`
  }

  function simplify(s) {
    return s.toLowerCase().normalize('NFKD')
      .replace(/[\u0300-\u036f\u0640\u064b-\u065f\u0670'’.-]/g,'')
      .replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/الجناعات/g,'القناعات')
      .replace(/\b(?:youssef|yousef|yousuf)\b/g,'yusuf')
      .replace(/\b(?:eissa|isa)\b/g,'issa').replace(/\bhuss(?:ein|ain)\b/g,'husain')
      .replace(/\b(?:mohammad|mohamed|mohammed)\b/g,'muhammad')
      .replace(/\b(?:hissa|hessa)\b/g,'hessa').replace(/\bmutaw[ae]a?\b/g,'mutawa')
  }
  const bothNames = item => item?item.name.ar+' '+item.name.en:''
  const ready = new Map([...branches,...people].map(r=>[r.id,simplify(
    bothNames(r)+' '+bothNames(families.get(r.branch))
  )]))
  function row(person) {
    const branch=families.get(person.branch)
    return `<a class="lg-entry" href="${treeUrl(person.id)}" data-lg-record="${person.id}">
      <span>${name(person)}${branch?`<small>${name(branch)}</small>`:''}</span>
      ${symbol('next')}</a>`
  }
  function chartRow(b) {
    return `<a class="lg-entry" href="${treeUrl(b.id)}" data-lg-record="${b.id}">
      <span>${name(b)}</span>
      <small>${n(b.charts.length)} ${tr('رسم',b.charts.length===1?'chart':'charts')}</small>
      ${symbol('next')}</a>`
  }
  function directory(kind) {
    const women=kind==='women', branch=kind==='branches'
    const records=ordered(branch?branches:women?people.filter(p=>womenInRecords.has(p.id)):people)
    const terms=simplify(state[kind]).trim().split(/\s+/)
    const found=records.filter(r=>terms.every(term=>ready.get(r.id).includes(term)))
    const placeholder=branch?tr('ابحث عن فرع','Find a branch'):tr('ابحث عن اسم أو فرع','Find a person or branch')
    return `<div class="lg-ledger">
      ${branch?`<p>${n(branches.length)} ${tr('فرعاً','branches')} · ${n(branches.reduce((sum,b)=>sum+b.charts.length,0))} ${tr('رسماً في موقع الأسرة. اختَر الفرع لعرض رسومه.','charts on the family website. Choose a branch to see its charts.')}</p>`
      :`<div class="lg-filter">
          <a href="${treeUrl('people')}" ${women?'':'aria-current="page"'}>${tr('الكل','Everyone')}</a>
          <a href="${treeUrl('women')}" ${women?'aria-current="page"':''}>${tr('نساء العائلة','Women in the records')}</a>
        </div>`}
      <label class="lg-search">${symbol('search')}
        <input data-lg-search="${kind}" type="search" placeholder="${placeholder}" aria-label="${placeholder}"
          maxlength="100" autocomplete="off" value="${escape(state[kind])}">
      </label>
      <div class="lg-count" role="status">${countLabel(found.length,records.length)}</div>
      <div class="lg-directory">${records.map(r=> (branch?chartRow(r):row(r)).replace(
        'data-lg-record',found.includes(r)?'data-lg-record':'hidden data-lg-record')).join('')}</div>
    </div>`
  }
  function countLabel(m,total) {
    return m?n(m)+' '+tr('من','of')+' '+n(total):tr('ما لقينا الاسم. جرّب جزءاً منه.','No matches. Try a shorter name.')
  }
  function charts(b) {
    const group=ordered(people.filter(p=>p.branch===b.id))
    return `<div class="lg-branch">
      <a class="lg-back" href="${treeUrl('branches')}">${symbol('next')}${tr('كل الفروع','All branches')}</a>
      <h2>${name(b)}</h2>
      ${group.length ? `<div class="lg-directory">${group.map(row).join('')}</div>`
       : `<p>${tr('تقدر تشوف هذا الفرع في الرسوم الأصلية. ما أضفنا منه أسماء للشجرة التفاعلية للحين.','This branch is available in the original charts. Its names are still to be added to the interactive tree.')}</p>`}
      <div class="lg-original">
        <h3>${tr('الرسوم الأصلية','Original charts')}</h3>
        <p>${tr('كل رابط يفتح موقع الأسرة في صفحة ثانية.','Each link opens the family website in a new tab.')}</p>
        ${outward(b.url,tr('صفحة الفرع','Branch page'))}
        <div>${b.charts.map(c=>outward(c.url,tr('الرسم','Chart')+' '+n(c.n))).join('')}</div>
      </div></div>`
  }
  function routeBetween(a,b) {
    const steps=path(a,b)
    if(!steps.length) return `<p>${tr(
      'ما عندنا صلة موثّقة بين الاسمين في هذا السجلّ. يمكن نحتاج وثائق ثانية.',
      'No link appears in these records yet. More documents may help.'
    )}</p>`
    if(a===b)return `<p>${tr('اختر شخصاً ثانياً عشان تبيّن الصلة.','Select a different person to trace a link.')}</p>`
    return `<ol>${steps.map((p,i)=>`<li>
      ${i?`<span>${labelStep(steps[i-1],p)}</span>`:''}
      <a href="${treeUrl(p.id)}">${name(p)}</a>
    </li>`).join('')}</ol>`
  }
  function comparison() {
    const list=ordered(people)
    const picker=(key,title)=>`<label>${title}
      <select data-lg-pick="${key}">${list.map(p=>`<option value="${p.id}"${state[key]===p.id?' selected':''}>${name(p)}</option>`).join('')}</select>
    </label>`
    return `<div class="lg-comparison">
      <h2>${tr('شنو صلة القرابة؟','How are they connected?')}</h2>
      <p>${tr('اختَر اسمين. كل خطوة تبيّن صلة الشخص باللي قبله.','Pick two names. Each step shows the link to the person above.')}</p>
      <div class="lg-pair">${picker('a',tr('من','From'))}${picker('b',tr('إلى','To'))}</div>
      <div class="lg-pathway" role="status">${routeBetween(persons.get(state.a), persons.get(state.b))}</div>
      <a class="lg-entry" href="#${lang}/notebook"><span>${tr('ابحث عن صلة في دفتر العائلة الخاص','Trace a connection in your private notebook')}</span>${symbol('next')}</a>
    </div>`
  }

  function render(id, language) {
    lang = language === 'en' ? 'en' : 'ar'
    view = id || state.person
    let section='tree', body
    if (view === 'branches' || families.has(view)) {
      section='papers'
      body=view==='branches'?directory(view):charts(families.get(view))
    } else if (view==='compare') {
      section='path'
      body=comparison()
    } else if (view==='people'||view==='women') {
      section='search'
      body=directory(view)
    } else {
      if(persons.has(view))state.person=view
      view=state.person
      body=profile(persons.get(state.person))
    }
    return `<section class="lineage" lang="${lang}" dir="${tr('rtl','ltr')}">
      ${top(section)}
      ${body}
      <p class="lg-scope">${tr(
        'هذي مجموعة من الأسماء والصلات الموثّقة. غياب اسم من الشجرة ما ينفي القرابة.',
        'This tree shows documented links from a selection of records. Missing names leave relationships open.'
      )}</p>
    </section>`
  }

  // Bind to this mounted root only. No listeners are attached to the page
  // shell and a language change can replace this view without a teardown.
  function mount() {
    const root=document.querySelector('.lineage')
    if (!root?.dataset||root.dataset.lgReady) return
    root.dataset.lgReady='true'
    const get=selector=>root.querySelector(selector)
    const field=get('[data-lg-search]')
    if (field) {
      const kind=field.dataset.lgSearch
      const entries=root.querySelectorAll('[data-lg-record]')
      field.addEventListener('input',()=>{
        state[kind]=field.value
        const terms=simplify(field.value).trim().split(/\s+/)
        let count=0
        for(const item of entries){
          const haystack=ready.get(item.dataset.lgRecord)
          item.hidden=!terms.every(word=>haystack.includes(word))
          if(!item.hidden)count++
        }
        get('.lg-count').textContent=countLabel(count,entries.length)
      })
    }
    for (const select of root.querySelectorAll('[data-lg-pick]')) select.onchange=()=>{
      if(!persons.has(select.value))return
      state[select.dataset.lgPick]=select.value
      get('.lg-pathway').innerHTML=routeBetween(persons.get(state.a),persons.get(state.b))
    }
    for(const panel of root.querySelectorAll('[data-lg-details]')){
      panel.ontoggle=()=>{
        if (panel.open) state.expanded.add(panel.dataset.lgDetails)
        else state.expanded.delete(panel.dataset.lgDetails)
      }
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
      if (button.hasAttribute('data-lg-wide')){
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
  window.lineage={render, mount, path}
})()
