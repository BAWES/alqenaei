// A reading room for the public edition. Search, filters and downloads stay on device.
;(() => {
  'use strict'
  const history = window.HISTORY_DATA, catalog = window.CATALOG, guide = window.GUIDE
  const { people, places, sources } = history
  const events = [...history.events].sort((a,b) => a.year - b.year)
  const { branches, collections } = catalog
  const state = { query:'', topic:'', century:'', type:'' }
  const transcripts = new Set()
  let lang
  const t = (ar,en) => lang === 'ar' ? ar : en
  const esc = value => String(value).replace(/[<>&"']/g, c => ({'<':'&lt;', '>':'&gt;', '&':'&amp;', '"':'&quot;', "'":'&#39;'}[c]))
  const n = value => String(value).replace(/\d/g, d => t('٠١٢٣٤٥٦٧٨٩'[d],d))
  const label = pair => esc(pair[lang])
  const by = (rows,id) => rows.find(r => r.id === id)
  const name = item => label(item.title || item.name)
  const many = (rows,fn) => rows.map(fn).join('')
  const heading = (text,html) => html ? `<h2>${text}</h2>${html}` : ''
  const link = (route,text,cls='') => `<a class="${cls}" href="#${lang}/${route}">${text}</a>`
  const titles = {
    archive:['الأرشيف','Archive'], search:['البحث في الأرشيف','Search the archive'],
    timeline:['خطّ الزمن','Timeline'], places:['خريطة الأماكن','Map of places'],
    library:['المكتبة','Library'], sources:['المصادر','Sources'],
    about:['عن الأرشيف والخصوصية','About the archive and privacy'],
    contribute:['مشاركة أو تصحيح','Share a story or correction'],
    download:['نسخة للحفظ','Download the records']
  }
  const topics = {
    women:['المرأة','Women'], community:['المجتمع','Community'], trade:['التجارة','Trade'],
    education:['التعليم','Education'], heritage:['التراث','Heritage']
  }
  const evidence = {
    document:['وثيقة','Document'], account:['رواية','Account'], report:['تقرير','Report']
  }
  const title = key => t(...titles[key])
  const route = key => key === 'archive' ? 'archive' : 'archive/'+key
  function row(path,text,hint='') {
    return link(path, `<span>${hint ? `<small>${hint}</small>` : ''}${text}</span>`, 'sh-row')
  }
  function outward(url,text) {
    return `<a class="sh-row sh-out" href="${esc(url)}" rel="noreferrer noopener" target="_blank">
      <span>${text}<small><bdi>${esc(new URL(url).hostname)}</bdi> · ${t('يفتح في تبويب جديد','Opens in a new tab')}</small></span></a>`
  }
  const eventRow = e => row('archive/event/'+e.id, name(e), label(e.date))
  const personRow = p => row('tree/'+p.id, name(p))
  const placeRow = p => row('archive/place/'+p.id, name(p))
  const sourceRow = s => row('archive/source/'+s.id, name(s))
  const refs = ids => many(ids, id => sourceRow(by(sources,id)))
  const locations = ids => many(ids, id => placeRow(by(places,id)))
  const indexLinks = (keys) => many(keys, k => row(route(k), title(k)))
  function plate(name,body,parent='archive',intro='') {
    const back = parent ? route(parent) : 'home'
    return `<section class="shelves">
      <nav>${link(back,t('→ ','← ')+(parent ? title(parent) : t('البداية','Home')))}
        ${name === title('search') ? '' : link('archive/search',t('بحث','Search'))}</nav>
      <h1>${name}</h1>${intro ? `<p class="sh-intro">${intro}</p>` : ''}
      ${body}
    </section>`
  }

  function front() {
    const entries = [
      ['timeline',t('من رحلات العائلة الأولى إلى محاضرة الشويخ','From the first journeys to the Shuwaikh talk')],
      ['places',t('من الكويت إلى البصرة وبومباي ومكة','From Kuwait to Basra, Bombay and Mecca')],
      ['library',t('كتب ومقابلات ووثائق من الأرشيف الأصلي','Books, interviews and documents from the original archive')],
      ['sources',t('ما مرجع كل حكاية؟','Where does each story come from?')]
    ]
    return plate(title('archive'),
      `<p class="sh-intro">${t('أيّ أثر تودّ أن تتبّع؟','Which thread would you like to follow?')}</p>
       <div class="sh-index">${many(entries, ([key,hint],i) =>
         link(route(key),`<b aria-hidden="true">${n('0'+(i+1))}</b><span>${title(key)}<small>${hint}</small></span>`,'sh-row'))}</div>
       ${indexLinks(['contribute','about','download'])}
       ${row('notebook',t('دفتري الخاص','My private notebook'))}`, null)
  }
  function choose(key,caption,options) {
    return `<label>${caption}<select data-sh-filter="${key}">${many(options, ([value,text]) =>
      `<option value="${esc(value)}"${state[key] === value ? ' selected' : ''}>${text}</option>`
    )}</select></label>`
  }
  function results(rows,empty) {
    return `<p role="status">${rows.length ? t('عدد النتائج','Results')+' · '+n(rows.length) : empty}</p>${rows.join('')}`
  }
  function timeRows() {
    const items = events.filter(e =>
      (!state.topic || state.topic === e.topic) &&
      (!state.century || Math.floor(e.year / 100)*100 === Number(state.century)))
    return results(items.map(eventRow), t('جرّب فترة أخرى أو اختر كل المواضيع.','Try a different period or select all topics.'))
  }
  function timeline() {
    const centuries = [...new Set(events.map(e => Math.floor(e.year/100)*100))]
    return plate(title('timeline'),
      `<div class="sh-tools">
        ${choose('topic',t('الموضوع','Topic'),[['',t('كل المواضيع','All topics')],...Object.entries(topics).map(([k,v])=>[k,t(...v)])])}
        ${choose('century',t('الفترة','Period'),[['',t('كل الفترات','All periods')],...centuries.map(y=>[String(y),n(y)+' – '+n(y+99)])])}
       </div><div data-sh-results>${timeRows()}</div>`,
      'archive',t('افتح أيّ سجل لقراءة أصله أو لسماع حكايته. بعض التواريخ تقريبية.','Open a record for its sources or the narrated scene. Some dates are approximate.'))
  }
  function event(e) {
    return plate(name(e),
      `<p class="sh-byline">${label(e.date)} · ${t(...evidence[e.evidence])} · ${t(...topics[e.topic])}</p>
      <p class="sh-intro">${label(e.text)}</p>
      ${link('story/'+e.id,t('استمع لهذا المشهد','Listen from this scene'),'sh-action')}
      <details data-sh-transcript="${e.id}"${transcripts.has(e.id) ? ' open' : ''}><summary>${t('نصّ الراوي باللغتين','Narration in both languages')}</summary>
        <p>${label(guide[e.id])}</p>
        <p lang="${t('en','ar')}" dir="${t('ltr','rtl')}">${esc(guide[e.id][t('en','ar')])}</p>
      </details>
      <h2>${t('أين ورد الخبر؟','Where to look')}</h2>
      <p class="sh-note">${label(e.locator)}</p>${refs(e.sources)}
      ${heading(t('الأماكن','Places'),locations(e.places))}
      ${heading(t('أسماء مرتبطة بالسجلّ','People connected to the record'),many(e.people, id => personRow(by(people,id))))}
      ${e.people.length ? `<p>${t('قد يكون الاسم لراوٍ أو لشخص ذُكر في سياق الحكاية.','This may include a narrator or someone mentioned in passing.')}</p>` : ''}
      ${row('archive/contribute/'+e.id,t('اقترح تصحيحاً أو إضافة','Suggest a correction or addition'))}`, 'timeline')
  }
  function source(s) {
    const related = rows => rows.filter(x => x.sources.includes(s.id))
    return plate(name(s),
      `${lang === 'en' ? `<p dir="rtl" lang="ar">${esc(s.title.ar)}</p>` : ''}
      ${outward(s.url,t('افتح المرجع الأصلي','Open the original source'))}
      ${heading(t('سجلّات تذكر المرجع','Records citing this source'),many(related(events), eventRow))}
      ${heading(t('أشخاص','People'),many(related(people), personRow))}
      ${heading(t('أماكن','Places'),many(related(places), placeRow))}`, 'sources')
  }
  function library() {
    return plate(title('library'),many(collections,c =>
      row('archive/library/'+c.id, name(c)+' · '+n(c.items.length))),
      'archive', t('اختر رفّاً لتصفّح روابط الناشرين. بعض التسجيلات القديمة قد لا تعمل.','Choose a shelf to browse publisher links. Some old recordings may no longer play.'))
  }
  function collection(c) {
    return plate(name(c),
      `${many(c.items,i => outward(i.url,name(i)))}
       ${heading(t('للمزيد','Further reading'),outward(c.url,t('صفحة المرجع','Reference page')))}`,
      'library', label(c.description))
  }
  // Leader lines point to city-scale anchors on the bundled Natural Earth outline.
  // Nearby Shuwaikh and Kuwait City intentionally share a region at this scale.
  // Spread the numbered labels further apart on phones for 50px touch targets.
  const sockets = {
    kuwait:[197,161,110,110], shuwaikh:[231,220,229,274], basra:[269,57,303,96],
    ahsa:[300,294,425,395], manama:[399,185,493,144],
    mecca:[118,370,94,404], bombay:[748,322,764,329]
  }
  function atlas(place) {
    const lines = many(places,p => {
      const [x,y,sx,sy] = sockets[p.id], cx = (p.lon - 34)*20, cy = (36 - p.lat)*22
      return `<g stroke-width="3" stroke="#284e46">
        <path class="sh-wide" d="M${cx} ${cy} L${x} ${y}"/>
        <path class="sh-small" d="M${cx} ${cy} L${sx} ${sy}"/>
        <circle cx="${cx}" cy="${cy}" r="6" fill="#284e46"/></g>`
    })
    const markers = many(places,(p,i) => {
      const [x,y,sx,sy] = sockets[p.id]
      return `<a href="#${lang}/archive/place/${p.id}" style="--x:${x*100/880}%;--y:${y*100/506}%;--sx:${sx*100/880}%;--sy:${sy*100/506}%"
        aria-label="${name(p)}" title="${name(p)}"${p === place ? ' aria-current="page"' : ''}>${n(i+1)}</a>`
    })
    const key = many(places,(p,i) =>
      `<a href="#${lang}/archive/place/${p.id}"${p === place ? ' aria-current="page"' : ''}><b>${n(i+1)}</b> ${name(p)}</a>`)
    const map = `<div class="sh-map" dir="ltr">
      <svg viewBox="0 0 880 506" aria-hidden="true">${lines}</svg>${markers}
      <span aria-hidden="true">N<br>✥</span></div>
      <small>${t('مواقع تقريبية على مستوى المدينة أو المنطقة.','Approximate city or district locations.')} · Natural Earth</small>`
    if (!place) return plate(title('places'),map+`<div class="sh-key">${key}</div>`,
      'archive',t('اختر رقماً أو اسم مكان لتتبع ما جرى فيه.','Pick a number or a name to see what happened there.'))
    return plate(name(place),
      `<p class="sh-intro">${label(place.description)}</p>
       ${heading(t('في هذا المكان','At this place'),many(events.filter(e=>e.places.includes(place.id)),eventRow))}
       ${heading(title('sources'),refs(place.sources))}
       ${heading(title('places'),map)}<div class="sh-key">${key}</div>`, 'places')
  }

  const groups = {
    event:['سجلّ','Record'],person:['شخص','Person'],branch:['فرع','Branch'],
    place:['مكان','Place'],source:['مرجع','Source'],collection:['رفّ','Shelf'],item:['عنوان في المكتبة','Library item']
  }
  const index = []
  function normalize(s) {
    return s.toLowerCase().replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c))
      .normalize('NFKD').replace(/[\u0300-\u036f\u0640\u064b-\u065f\u0670'’.-]/g,'')
      .replace(/ى/g,'ي').replace(/ة/g,'ه')
      .replace(/الجناعات|al\s*(?:qenaei|qenaat|qenaie|qanaat|jenaat|qenai)(?![a-z])/g,'القناعات')
      .replace(/\b(?:youssef|yousef|yousuf)\b/g,'yusuf')
      .replace(/\b(?:eissa|isa)\b/g,'issa').replace(/\bhuss(?:ein|ain)\b/g,'husain')
      .replace(/\b(?:mohammad|mohamed|mohammed)\b/g,'muhammad')
      .replace(/\bhissa\b/g,'hessa').replace(/\bmutaw[ae]a?\b/g,'mutawa')
  }
  function add(type,item,path,...fields) {
    const title = item.title || item.name
    const caption = normalize(title.ar+' '+title.en)
    const text = normalize(fields.flatMap(x => x && typeof x === 'object' ? Object.values(x) : x).join(' '))
    index.push({type,item,path,caption,text:caption+' '+text})
  }
  for (const p of people) add('person',p,'tree/'+p.id,p.years,p.bio,by(branches,p.branch)?.name)
  for (const b of branches) add('branch',b,'tree/'+b.id)
  for (const e of events) add('event',e,'archive/event/'+e.id,e.text,e.year,e.date,e.locator,guide[e.id],topics[e.topic],evidence[e.evidence])
  for (const p of places) add('place',p,'archive/place/'+p.id,p.description)
  for (const s of sources) add('source',s,'archive/source/'+s.id)
  for (const c of collections) {
    add('collection',c,'archive/library/'+c.id,c.description)
    for (const item of c.items) add('item',item,'archive/library/'+c.id,c.title)
  }
  function matches() {
    const terms = normalize(state.query).trim().split(/\s+/).filter(Boolean)
    if (!terms.length && !state.type) return indexLinks(['timeline','places','library','sources'])
    const includes = text => terms.every(term => text.includes(term))
    const hits = index.filter(r => (!state.type || r.type === state.type) && includes(r.text))
      .sort((a,b) => Number(includes(b.caption))-Number(includes(a.caption)))
    return results(hits.map(r => row(r.path, name(r.item),t(...groups[r.type]))),
      t('لا نتائج. جرّب جزءاً من الاسم أو اختر كل الأنواع.','No matches. Try part of the name or choose all types.'))
  }
  function search() {
    return plate(title('search'),
      `<div class="sh-tools"><label>${t('اسم أو مكان أو سنة','Name, place or year')}
       <input data-sh-query type="search" autocomplete="off" spellcheck="false" dir="auto" maxlength="100"
        value="${esc(state.query)}" placeholder="${t('مثلاً لولوة أو ١٨٠٢','Try Lulwa or 1802')}"></label>
       ${choose('type',t('النوع','Type'),[['',t('كل الأنواع','All types')],...Object.entries(groups).map(([k,v])=>[k,t(...v)])])}
       </div><div data-sh-results>${matches()}</div>`)
  }

  function contribute(e) {
    const address = 'Khalid@bawes.net'
    const subject = t('حكايات القناعات','AlQenaei Stories')+(e?' · '+e.title[lang]:'')
    const body = t('الموضوع (إضافة أو تصحيح أو طلب إزالة)\n\nالمرجع إن وجد\n\n',
      'Subject (addition, correction or removal)\n\nSource if available\n\n').replaceAll('\n','\r\n')
    const mail = `mailto:${address}?subject=${encodeURIComponent(subject)}&amp;body=${encodeURIComponent(body)}`
    return plate(title('contribute'),
      `${e ? `<p class="sh-byline">${name(e)}</p>` : ''}
       <p class="sh-intro">${t('عندك حكاية أو مصدر؟ تقدر تراسل خالد باقتراح أو تصحيح أو طلب إزالة.','Have a story or a source? Email Khalid with a suggestion, correction or removal request.')}</p>
       <p class="sh-note">${t('اكتفِ بوصف قصير ومرجع منشور إن وجد. استأذن قبل ذكر شخص حي، وتجنّب بيانات الأطفال والعناوين والوثائق الخاصة.','Start with a brief description and a published reference if available. Ask permission before naming living people. Leave out children’s details, addresses and private documents.')}</p>
       <p>${t('يفتح الزر مسوّدة في تطبيق بريدك. راجعها وأرسلها بنفسك. لا نرفق شيئاً من دفترك، ولا ننشر رسالتك تلقائياً.','You can review the draft in your mail app and send it yourself. Your notebook stays private. Messages are never published automatically.')}</p>
       <a class="sh-action" href="${mail}">${t('افتح البريد','Open mail app')}</a>
       <p>${t('إذا لم يفتح التطبيق، اكتب إلى','If the app does not open, write to')} <bdi>${address}</bdi></p>`)
  }
  function about() {
    return plate(title('about'),
      `<p>${t('هذا مشروع عائلي مستقل. بدأ المرحوم منجد بدر خالد البدر القناعي بجمع مواد موقع العائلة مطلع الألفية، وشارك عدد من أفرادها في إعداد الشجرة. هنا نقرأ مختارات من عملهم مع مراجع أخرى.','Munjid Bader Khalid Al-Bader Al-Qenaei began gathering material for the family website around the turn of the millennium. Relatives helped compile its tree. This independent edition reads selections from their work alongside other sources.')}</p>
       ${outward('https://alqenaei.net/',t('موقع العائلة الأصلي','Original family website'))}
       <h2>${t('كيف نقرأ السجلّ؟','Reading the evidence')}</h2>
       <p>${t('نحفظ اختلاف التواريخ بين المراجع. قد تدلّ السنة بجانب الاسم على تاريخ ورود ذكره. تشابه الأسماء وحده لا يثبت القرابة. تبقى في الشجرة فجوات، منها أسماء نساء لم تصلنا بعد.','We retain differences between sources. A year beside a name can mark a mention in a record. Matching names alone cannot establish kinship. Gaps remain in the tree, including women whose names we have yet to find.')}</p>
       <p>${t('قد نعرف الوثيقة من نصّها المنشور أو وصف باحث لها. لم نفحص الأصول. وتصلنا الرواية من الأسرة أو الراوي أو كتاب سيرة. أمّا التقرير فمصدره صحيفة أو دراسة أو فهرس منشور.','For a document, we read a published transcription or description. We have not inspected the originals. An account comes from the family, a narrator or a biography. A report draws on a newspaper, study or published index.')}</p>
       <p>${t('الرسوم وأصوات الرواة من صنع الذكاء الاصطناعي للتوضيح. حقوق المواد الخارجية لأصحابها. اعتمدنا في فهرسة التسجيلات على وصف ناشريها.','AI illustrations and narration interpret the stories. External material belongs to its respective owners. Recording listings rely on publishers’ descriptions.')}</p>
       <h2>${t('الخصوصية','Privacy')}</h2>
       <p>${t('يبقى البحث والدفتر على جهازك. صدّر نسخة مشفّرة من دفترك قبل إغلاق الصفحة أو إعادة تحميلها. حفظ تقدّمك في الحكايات اختياري ومنفصل عن الدفتر. تسري سياسات الناشرين عند فتح روابطهم.','Searches and notebook entries stay on this device. Export an encrypted notebook copy before closing or reloading this page. Optional story progress is separate. Publisher policies apply when you open external links.')}</p>
       <p>${t('لطلب إزالة مادة، راسلنا على انفراد واذكر عنوان السجلّ. قد تبقى نسخ قديمة لدى آخرين.','To request a removal, send us the record title privately. Others may retain copies of earlier editions.')}</p>
       ${indexLinks(['contribute','download'])}`)
  }
  function downloads() {
    const buttons = [
      ['json',t('السجلّ الكامل','Full edition')],
      ['ged',t('شجرة الأسماء والقرابة','Names and family links')],
      ['jsonl',t('سجلّ في كلّ سطر','One record per line')]
    ]
    return plate(title('download'), many(buttons,([format,caption]) =>
      `<button class="sh-save" data-sh-save="${format}">${caption} · <bdi>${format === 'ged' ? 'GEDCOM' : format.toUpperCase()}</bdi> ↓</button>`),
      'archive',t('تضمّ هذه الملفات السجلّات العلنية فقط، ويظلّ دفترك الخاص منفصلاً.','These files contain only public records. Your private notebook stays separate.'))
  }
  function save(format) {
    const edition = {history,catalog,guide}
    const [filename,data] = format === 'ged' ? ['history.ged',window.PUBLIC_GED] :
      format === 'jsonl' ? ['records.jsonl',Array.from(window.publicRecords(edition),r=>JSON.stringify(r)).join('\n')+'\n'] :
        ['alqenaei.json',JSON.stringify(edition,null,2)]
    const anchor = document.createElement('a')
    const url = URL.createObjectURL(new Blob([data], {type:'application/octet-stream'}))
    anchor.href = url
    anchor.download = filename
    document.body.append(anchor)
    anchor.click()
    anchor.remove()
    setTimeout(()=>URL.revokeObjectURL(url),30000)
  }

  function render(path,language) {
    lang = language
    const [,view,id] = path.split('/')
    switch(view) {
      case 'timeline': return timeline()
      case 'event': return by(events,id) ? event(by(events,id)) : timeline()
      case 'sources': return plate(title('sources'),many(sources,sourceRow),'archive',
        t('اختر مرجعاً لمعرفة السجلّات التي استندت إليه.','Choose a source to see which records cite it.'))
      case 'source': return by(sources,id) ? source(by(sources,id)) : render('archive/sources',lang)
      case 'places': case 'place': return atlas(by(places,id))
      case 'library': case 'collection': return by(collections,id) ? collection(by(collections,id)) : library()
      case 'search': return search()
      case 'contribute': return contribute(by(events,id))
      case 'about': return about()
      case 'download': return downloads()
      default: return front()
    }
  }
  function mount() {
    const root = document.querySelector('.shelves')
    if (!root) return
    const input = root.querySelector('[data-sh-query]')
    function update() {
      root.querySelector('[data-sh-results]').innerHTML = input ? matches() : timeRows()
    }
    if (input) input.oninput = () => { state.query = input.value; update() }
    for (const panel of root.querySelectorAll('[data-sh-transcript]')) {
      panel.ontoggle = () => {
        if (panel.open) transcripts.add(panel.dataset.shTranscript)
        else transcripts.delete(panel.dataset.shTranscript)
      }
    }
    for (const select of root.querySelectorAll('[data-sh-filter]')) {
      select.onchange = () => { state[select.dataset.shFilter] = select.value; update() }
    }
    for (const button of root.querySelectorAll('[data-sh-save]')) {
      button.onclick = () => save(button.dataset.shSave)
    }
  }
  window.shelves = {render,mount}
})()
