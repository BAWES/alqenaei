/* In-memory only. A backup is a local, authenticated file. No client storage or telemetry. */
(() => {
  'use strict';
  const encoder = new TextEncoder();
  const FORMAT = 'alqenaei-notebook/v1';
  const LIMIT = 4 * 1024 * 1024;
  const fresh = () => ({version:1, people:[{id:1, name:'', sex:'u', father:0, mother:0, source:'', note:''}], interviews:[]});
  let book = fresh(), lang = 'ar', root, focus = 1, page = 'tree', panel = '', prompt = 0;
  let edit = 0, role = '', other = 0, dirty = false, busy = false, generation = 0;
  // Only the two data-entry panels can generate a recoverable draft.
  let draft = null, initial = '';
  const draftKeys = new Set(['alias','sex','as','mother','father','source','note',
    'speaker','date','about','audience','question','text','permission']);
  const t = (ar, en) => lang === 'ar' ? ar : en;
  const escape = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[ch]);
  const person = id => book.people.find(p => p.id === id);
  const display = p => p?.name || t('أنا','Me');
  const label = p => display(p) + (p.id === 1 && p.name ? t(' (أنا)',' (me)') : '');
  const historyPeople = () => window.HISTORY_DATA?.people || [];
  const historyLabel = p => p.name[lang] + (p.years ? ' · ' + p.years : '');
  const relation = (p, male, female, neutral) => p.sex === 'm' ? male : p.sex === 'f' ? female : neutral;
  const newId = list => Math.max(0,...list.map(row => row.id)) + 1;
  const validId = id => Number.isSafeInteger(id) && id > 0 && id <= 1e9;
  const str = (value, max) => typeof value === 'string' && value.length <= max;
  const fields = (obj, keys) => obj && Object.getPrototypeOf(obj) === Object.prototype
    && Object.keys(obj).sort().join(' ') === keys.split(' ').sort().join(' ');
  function validate(data) {
    if (!fields(data,'version people interviews') || data.version !== 1 ||
        !Array.isArray(data.people) || !Array.isArray(data.interviews) ||
        data.people.length > 3000 || data.interviews.length > 3000) return false;
    const index = new Map(), interviews = new Set(), mothers = new Set(), fathers = new Set();
    for (const p of data.people) {
      if (!fields(p, 'id name sex father mother source note') || !validId(p.id) || index.has(p.id) ||
          !str(p.name,120) || (!p.name.trim() && p.id !== 1) || !['u','m','f'].includes(p.sex) ||
          !str(p.source,180) || !str(p.note,1600) || p.father && p.father === p.mother) return false;
      if (mothers.has(p.father) || fathers.has(p.mother)) return false;
      if (p.mother) mothers.add(p.mother);
      if (p.father) fathers.add(p.father);
      index.set(p.id, p);
    }
    if (!index.has(1)) return false;
    // Check every component for dangling references, incorrect roles and ancestral cycles.
    const visited = new Set(), visiting = new Set();
    function walk(id) {
      if (!id) return id === 0;
      if (visiting.has(id) || !index.has(id)) return false;
      if (visited.has(id)) return true;
      visiting.add(id);
      const p = index.get(id);
      if (index.get(p.father)?.sex === 'f' || index.get(p.mother)?.sex === 'm' ||
          !walk(p.father) || !walk(p.mother)) return false;
      visiting.delete(id);
      visited.add(id);
      return true;
    }
    for (const id of index.keys()) if (!walk(id)) return false;
    for (const n of data.interviews) {
      if (!fields(n,'id speaker about date question text audience') || !validId(n.id) || interviews.has(n.id) ||
          !index.has(n.about) || !str(n.speaker,120) || !n.speaker.trim() || !str(n.question,350) ||
          !str(n.text,12000) || !n.text.trim() || !['private','ask','withdrawn'].includes(n.audience) ||
          !str(n.date,10) || (n.date && !/^\d{4}-\d{2}-\d{2}$/.test(n.date))) return false;
      interviews.add(n.id);
    }
    return encoder.encode(JSON.stringify(data)).length < LIMIT;
  }
  // Trace upwards from each person. Co-parenting alone does not prove kinship.
  function kin(people, a, b) {
    const index = new Map(people.map(p => [p.id,p]));
    function ancestors(id) {
      const previous = new Map([[id,0]]), depths = new Map([[id,0]]);
      for (const [child,depth] of depths) {
        const p = index.get(child);
        for (const parent of [p.father,p.mother]) if (parent && !previous.has(parent)) {
          previous.set(parent,child);
          depths.set(parent,depth+1);
        }
      }
      return {depths, chain(id) {
        const path = [];
        while (id) { path.push(id); id = previous.get(id); }
        return path;
      }};
    }
    const left = ancestors(a), right = ancestors(b);
    const overlaps = [...left.depths.keys()].filter(id => right.depths.has(id));
    const score = id => left.depths.get(id) + right.depths.get(id);
    return overlaps.sort((x,y) => score(x)-score(y)).filter(id => score(id) === score(overlaps[0])).map(id => ({
      path:left.chain(id).reverse().slice(0,-1).concat(right.chain(id)), up:left.depths.get(id), down:right.depths.get(id)
    }));
  }
  function kinName({up,down,path}) {
    const p = person(path.at(-1)), branch = person(path[0]);
    if (!up && !down) return t('الشخص نفسه','Same person');
    if (!down && up === 1) return branch.mother === p.id ? t('الأم','Mother') : t('الأب','Father');
    if (!up && down === 1) return relation(p,t('الابن','Son'),t('الابنة','Daughter'),t('الابن أو الابنة','Child'));
    if (!down && up === 2) return person(path[1]).mother === p.id ? t('الجدة','Grandmother') : t('الجد','Grandfather');
    if (!up && down === 2) return relation(p,t('الحفيد','Grandson'),t('الحفيدة','Granddaughter'),t('من الأحفاد','Grandchild'));
    if (!down) return t('من الأجداد قبل '+up+' أجيال','Ancestor, '+up+' generations back');
    if (!up) return t('من الذرية بعد '+down+' أجيال','Descendant, '+down+' generations down');
    if (up === 1 && down === 1) return relation(p,t('الأخ','Brother'),t('الأخت','Sister'),t('من الإخوة','Sibling'));
    if (up === 2 && down <= 2) {
      const maternal = branch.mother === path[1];
      const kinship = relation(person(path[3]),maternal?'الخال':'العم',maternal?'الخالة':'العمة',maternal?'إخوة الأم':'إخوة الأب');
      if (down === 1) return t(kinship,relation(p,'Uncle','Aunt','Parent’s sibling'));
      return t(relation(p,'ابن ','بنت ','من أبناء ')+kinship,'First cousin');
    }
    if (up === 1 && down === 2) return t('من أبناء الإخوة',relation(p,'Nephew','Niece','Sibling’s child'));
    return t('صلة عبر جدّ مشترك','Related through a shared ancestor');
  }
  function b64(bytes) {
    let binary = '';
    for (let i=0;i<bytes.length;i+=8192) binary += String.fromCharCode(...bytes.subarray(i,i+8192));
    return btoa(binary);
  }
  function bytes(encoded) {
    if (!str(encoded, LIMIT*2)) throw Error();
    return Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
  }
  async function key(password, salt) {
    const material = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},material,
      {name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  }
  const params = iv => ({name:'AES-GCM',iv,additionalData:encoder.encode(FORMAT)});
  async function seal(data,password) {
    if (!validate(data) || password.length < 12) throw Error();
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const cipher = await crypto.subtle.encrypt(params(iv),await key(password,salt),encoder.encode(JSON.stringify(data)));
    return JSON.stringify({format:FORMAT,salt:b64(salt),iv:b64(iv),cipher:b64(new Uint8Array(cipher))});
  }
  async function unseal(raw,password) {
    if (raw.length > LIMIT*2) throw Error();
    const envelope = JSON.parse(raw);
    if (!fields(envelope,'format salt iv cipher') || envelope.format !== FORMAT) throw Error();
    const salt = bytes(envelope.salt), iv = bytes(envelope.iv), cipher = bytes(envelope.cipher);
    if (salt.length !== 16 || iv.length !== 12 || cipher.length > LIMIT+16) throw Error();
    const data = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(
      await crypto.subtle.decrypt(params(iv),await key(password,salt),cipher)));
    if (!validate(data)) throw Error();
    return data;
  }
  const prompts = [
    ['يدتي، لو نرد حق يوم من أيّام طفولتج، شنو اليوم اللي تختارينه؟','Grandma, if we could go back to one day of your childhood, which day would you choose?'],
    ['منو كانت تلمّكم بالبيت؟ وشنو كنتوا تنادونها؟','Who used to bring everyone together at home? What did you call her?'],
    ['منو خوات أمج وأبوج؟ شنو أكثر شي تتذكرينه عن كل وحدة؟','Who were your maternal and paternal aunts? What do you remember most about each one?'],
    ['لو نطلع من باب بيتكم، شنو أول شي نشوفه؟ ووين بيت ييرانكم؟','Walking out of your front door, what would we see first? Where did your neighbours live?'],
    ['وين كانوا يتيمّعون الأهل قبل ديوان الشويخ؟ ومنو قال لج هالسالفة؟','Where did the family gather before the Shuwaikh Diwan? Who told you about it?'],
    ['منو صوّر هالصورة؟ وشنو صار عقبها؟','Who took this picture, and what happened afterwards?'],
    ['شنو ودّج عيال عيالنا يعرفون عنج؟','What do you wish our grandchildren knew about you?']
  ];
  const choices = (items, selected) => items.map(([key,name]) => '<option value="'+escape(key)+'"'+(key === selected?' selected':'')+'>'+escape(name)+'</option>').join('');
  const list = () => book.people.map(p => [p.id, label(p)]);
  const btn = (action, text, cls='', id='') => '<button type="button" class="nb-btn '+cls+'" data-nb="'+action+'" data-id="'+id+'">'+text+'</button>';
  const node = (p, tag) => '<button class="nb-node" type="button" data-nb="select" data-id="'+p.id+'"><small>'+tag+'</small><bdi>'+escape(label(p))+'</bdi></button>';
  function tree() {
    const p = person(focus), source = historyPeople().find(s => s.id===p.source);
    const children = book.people.filter(c=> c.father===focus || c.mother===focus);
    const parent = (field,title) => p[field] ? node(person(p[field]),title) :
      btn(field,'＋ '+title,'nb-node nb-empty');
    return `<div class="nb-board">
      <div class="nb-parents">${parent('father',t('الأب','Father'))}${parent('mother',t('الأم','Mother'))}</div>
      <div class="nb-center"><span>${t('الفرع الحالي','Current branch')}</span><h3><bdi>${escape(label(p))}</bdi></h3>
      ${btn('edit',p.name?t('تعديل','Edit'):t('أضف اسماً مستعاراً','Set a nickname'),'nb-link',focus)}</div>
      <div class="nb-children">${children.map(c => node(c,t('من الأبناء','Child'))).join('')}${btn('child', t('＋ ابن أو ابنة','＋ Add a child'),'nb-node nb-empty')}</div>
    </div>
    <aside class="nb-card">
      <label>${t('انتقل إلى شخص','Go to a person')}<select data-rel="person">${choices(list(),focus)}</select></label>
      ${p.note ? '<p class="nb-copy" dir="auto">'+escape(p.note)+'</p>':''}
      ${p.source?'<p>'+t('مرجع مقترح','Suggested reference')+' · <bdi>'+escape(source?historyLabel(source):p.source)+'</bdi></p>':''}
      <p>${t('اختَر أحد الوالدين لإضافة الإخوة والأخوات من خلاله. تستطيع ربط والد موجود من شاشة التعديل.','Select a parent and add another child to include a sibling. Use Edit to connect an existing parent.')}</p>
      ${btn('story',t('دوّن رواية عن هذا الشخص','Add a memory about this person'),'nb-primary')}
      ${book.interviews.filter(n=>n.about===focus).map(n=>btn('edit-log',escape(n.speaker)+' · '+escape(n.date||t('رواية','Memory')),'nb-link',n.id)).join('')}
    </aside>`;
  }
  function finder() {
    if (!person(other)) other = book.people.find(p=>p.id!==focus)?.id || focus;
    const matches = kin(book.people,focus,other);
    return `<section class="nb-card"><h3>${t('شنو يقرب لي؟','How are we related?')}</h3>
      <label>${t('ابدأ من','Start with')}<select data-rel="person">${choices(list(),focus)}</select></label>
      <label>${t('ابحث عن صلة','Find relationship to')}<select data-rel="other">${choices(list(),other)}</select></label>
      ${book.people.length===1?btn('tree',t('أضف شخصاً من فرعي','Add someone in My branch'),'nb-primary'):''}
    </section>
    <section class="nb-board"><h3>${book.people.length===1?t('أضف قريباً أولاً','Add a relative first'):matches.length?kinName(matches[0]):t('لم نجد أصلاً مشتركاً','No shared ancestor recorded')}</h3>
    ${matches.slice(0,4).map(m=>'<div class="nb-path">'+m.path.map((id,i)=>'<span class="'+(i===m.up?'nb-pivot':'')+'"><bdi>'+escape(label(person(id)))+'</bdi></span>').join('<i aria-hidden="true">—</i>')+'</div>').join('')}
    <small>${t('بحسب الروابط التي أدخلتها، حتى أربعة مسارات إلى أقرب أصول مشتركة.','Based on your entries. Up to four trails through the nearest recorded common ancestors.')}</small></section>`;
  }
  function interviewList() {
    return `<section class="nb-board"><small>${t('سؤال لبداية السالفة','A conversation starter')} · ${prompt+1} / ${prompts.length}</small>
      <h3>${t(...prompts[prompt])}</h3><div class="nb-row">${btn('next',t('سؤال آخر','Another prompt'))}
      ${btn('story',t('دوّن رواية','Write a memory'),'nb-primary')}</div></section>
      <aside class="nb-card"><h3>${t('سجل الروايات','Interview log')} · ${book.interviews.length}</h3>
        <p>${t('استأذن قبل التدوين. هذا الدفتر لا يسجّل الصوت. احتفظ بالتسجيل الأصلي بإذن منفصل وفي مكان آمن.','Ask first. This notebook takes written notes only. Keep any recordings separately with explicit permission.')}</p>
        ${book.interviews.map(n => btn('edit-log','<bdi>'+escape(n.speaker)+'</bdi> · '+escape(n.date||'—')+' → <bdi>'+escape(label(person(n.about)))+'</bdi>','nb-item',n.id)).join('')}
      </aside>`;
  }
  function personForm() {
    const p = person(edit) || {...fresh().people[0],sex:role==='father'?'m':role==='mother'?'f':'u'};
    const titles = {father:t('أضف الأب','Add father'), mother:t('أضف الأم','Add mother'),child:t('أضف ابناً أو ابنة','Add a child')};
    const slots = (field, title) => `<label>${title}<select name="${field}">${choices([[0,t('غير محدد','Unknown')],...list().filter(([id])=>id!==edit)],p[field])}</select></label>`;
    let refs = [['',t('بلا مرجع','No reference')], ...historyPeople().map(s => [s.id,historyLabel(s)])];
    if (p.source && !refs.some(([id])=>id===p.source)) refs.push([p.source,p.source]);
    return `<h3>${role?titles[role]+' · <bdi>'+escape(label(person(focus)))+'</bdi>':t('تعديل الشخص','Edit person')}</h3>
    <div class="nb-fields">
    <label>${t('الاسم أو اللقب','Name or nickname')}<input dir="auto" name="alias" value="${escape(p.name)}" required maxlength="120" spellcheck="false"></label>
    <label>${t('صيغة القرابة','Relationship terms')}<select name="sex">${choices([['u',t('غير محدد','Unspecified')],['m',t('مذكر','Masculine')],['f',t('مؤنث','Feminine')]],p.sex)}</select></label>
    ${role==='child'?`<label>${t('صلة الشخص الحالي بالطفل','Current person’s role')}<select name="as" required>${choices([['',t('حدّد الصلة','Choose a role')],['father',t('الأب','Father')],['mother',t('الأم','Mother')]],person(focus).sex==='f'?'mother':person(focus).sex==='m'?'father':'')}</select></label>`:''}
    ${!role?slots('father',t('الأب','Father'))+slots('mother',t('الأم','Mother')):''}
    </div>
    <label>${t('ربط محتمل بشخص في الأرشيف، للمراجعة فقط','Possible archive match, for reference only')}<select name="source">${choices(refs,p.source)}</select></label>
    <label>${t('ما مصدر هذه المعلومة؟','What is your source?')}<textarea rows="2" name="note" dir="auto" maxlength="1600" spellcheck="false">${escape(p.note)}</textarea></label>
    ${edit && edit!==1?btn('remove',t('حذف الشخص','Delete person'),'nb-link'):''}`;
  }
  function logForm() {
    const n = book.interviews.find(n=>n.id===edit) || {speaker:'',date:'',question:t(...prompts[prompt]),about:focus,text:'',audience:'private'};
    return `<h3>${t('رواية شفوية','Oral history')}</h3><div class="nb-fields">
      <label>${t('اسم الراوي أو لقبه','Narrator or alias')}<input dir="auto" maxlength="120" name="speaker" required value="${escape(n.speaker)}"></label>
      <label>${t('تاريخ الجلسة','Interview date')}<input type="date" name="date" value="${escape(n.date)}"></label>
      <label>${t('عن من؟','About whom?')}<select name="about">${choices(list(),n.about)}</select></label>
      <label>${t('الإذن','Permission')}<select name="audience">${choices([['private',t('خاص فقط','Private only')],['ask',t('مراجعة قبل أي مشاركة','Review before any sharing')],['withdrawn',t('سُحب إذن المشاركة','Sharing permission withdrawn')]],n.audience)}</select></label>
      </div><label>${t('السؤال','Question')}<input dir="auto" name="question" maxlength="350" value="${escape(n.question)}"></label>
      <label>${t('بكلمات الراوي، أضف توقيت المقطع ومصدره إن أمكن','In their words, including timecode and source if available')}<textarea name="text" spellcheck="false" dir="auto" required rows="5" maxlength="12000">${escape(n.text)}</textarea></label>
      <label class="nb-check"><input type="checkbox" name="permission" required>${t('أذن الراوي بحفظ هذه الملاحظات الخاصة. لا يُنشر منها شيء.','The narrator agreed to keep these notes privately. Nothing is published.')}</label>
      ${edit?btn('remove',t('حذف الرواية','Delete memory'),'nb-link'):''}`;
  }
  function vaultForm() {
    const save = panel==='save';
    return `<h3>${save?t('تنزيل نسخة مشفّرة','Download an encrypted copy'):t('فتح نسخة مشفّرة','Open an encrypted copy')}</h3>
      <p>${save?t('اختر عبارة مرور طويلة وفريدة. احتفظ بها بعيداً عن الملف. لا يمكن استعادتها.','Choose a unique, long passphrase. Keep it separately. There is no password recovery.'):t('سيحل الملف محل الدفتر في هذا التبويب فقط. احتفظ بنسخة من عملك أولاً.','Opening this file replaces the notebook in this tab. Save your work first.')}</p>
      ${save?'':'<label>'+t('ملف الدفتر','Notebook file')+'<input type="file" name="file" required accept=".alq"></label>'}
      <label>${t('عبارة المرور، ١٢ حرفاً على الأقل','Passphrase, at least 12 characters')}<input type="password" name="pass" autocomplete="new-password" required minlength="12" maxlength="256"></label>
      ${save?'<label>'+t('أعد كتابة العبارة','Repeat passphrase')+'<input type="password" name="repeat" autocomplete="new-password" required minlength="12" maxlength="256"></label>':''}`;
  }
  function editor() {
    const backup = ['save','load'].includes(panel);
    const inner = backup?vaultForm():panel==='log'?logForm():personForm();
    return `<form method="dialog" autocomplete="off" spellcheck="false" class="nb-card nb-form">
      ${inner}<p class="nb-alert" role="alert"></p><div class="nb-row">
      <button type="submit" class="nb-btn nb-primary">${panel==='save'?t('تنزيل','Download'):panel==='load'?t('استبدال الدفتر','Replace notebook'):t('أضف للدفتر','Save to notebook')}</button>
      ${btn('close',t('إلغاء','Cancel'))}</div></form>`;
  }
  function snapshot() {
    if (panel !== 'person' && panel !== 'log') return null;
    const form = root?.querySelector('.nb-form');
    if (!form) return null;
    const values = {};
    for (const field of form.elements) {
      if (draftKeys.has(field.name) && !['file','password'].includes(field.type))
        values[field.name] = field.type==='checkbox' ? field.checked : field.value;
    }
    return values;
  }
  function hasDraft() {
    const values = snapshot() || draft;
    return values !== null && JSON.stringify(values) !== initial;
  }
  function restoreDraft() {
    const values = snapshot();
    if (!values) { initial=''; return; }
    if (!draft) {
      initial = JSON.stringify(values);
      return;
    }
    for (const field of root.querySelector('.nb-form').elements) {
      if (!Object.hasOwn(draft,field.name) || ['file','password'].includes(field.type)) continue;
      if (field.type==='checkbox') field.checked = draft[field.name];
      else field.value = draft[field.name];
    }
    draft=null;
  }
  function beforeRoute() {
    if (!root) return;
    draft = snapshot();
    // Never carry passphrases or files across views. Cancel any pending Web Crypto result.
    if (!draft) panel='';
    for (const field of root.querySelectorAll('input[type=password],input[type=file]')) field.value='';
    root.removeEventListener('click',click);
    root.removeEventListener('change',change);
    root.removeEventListener('submit',submit);
    root.replaceChildren();
    root=null;
    busy=false;
    generation++;
  }
  function draw(status='',move=false) {
    if (!root) return;
    const tabs = [['tree',t('فرعي','My branch')],['finder',t('القرابة','Kinship')],['interviews',t('السوالف','Interviews')]];
    root.innerHTML = `<div class="nb" dir="${lang==='ar'?'rtl':'ltr'}" lang="${lang}">
      <div class="nb-top"><div><span class="nb-status">● ${dirty?t('تغييرات بلا نسخة','Changes without backup'):t('خاص في هذا التبويب','Private to this tab')}</span>
        <h1>${t('دفتري العائلي','My family notebook')}</h1></div>
        ${panel?'':'<div class="nb-row">'+btn('save',t('تنزيل نسخة مشفّرة','Encrypted backup'),'nb-primary')+btn('load',t('فتح نسخة','Open backup'))+btn('reset',t('مسح','Clear'),'nb-link')+'</div>'}
      </div>
      <p class="nb-warning">${t('استخدم ألقاباً وبإذن أصحابها. لا يرسل الدفتر بياناتك لأي جهة. عند إعادة تحميل الصفحة أو إغلاقها تُفقد التغييرات. نزّل نسخة مشفّرة للاحتفاظ بها.','Use nicknames and ask permission. This notebook sends nothing out. Reloading or closing this tab loses your work unless you download an encrypted copy.')}</p>
      <p role="status" class="nb-alert">${escape(status)}</p>
      ${panel?editor():`<div class="nb-nav" role="group" aria-label="${t('أقسام الدفتر','Notebook sections')}">${tabs.map(([key,name])=>'<button type="button" data-nb="'+key+'" aria-pressed="'+(page===key)+'">'+name+'</button>').join('')}</div>
        <div class="nb-content ${page==='finder'?'nb-reverse':''}">${page==='tree'?tree():page==='finder'?finder():interviewList()}</div>`}
      </div>`;
    restoreDraft();
    if (move) (root.querySelector('form h3, .nb-content') || root).setAttribute('tabindex','-1');
    if (move) root.querySelector('[tabindex="-1"]')?.focus();
  }
  function update(next) {
    if (!validate(next)) {
      root.querySelector('.nb-form .nb-alert').textContent=t('راجع الأسماء وصلة الوالدين. لا يمكن تكرار أحد الوالدين أو إنشاء حلقة أو تجاوز سعة الدفتر.','Check names and parent roles. Duplicate parents, conflicting roles, cycles and oversized books cannot be saved.');
      return false;
    }
    book = next;
    dirty = true;
    return true;
  }
  function remove() {
    if (panel==='person' && book.interviews.some(n=>n.about===edit)) {
      root.querySelector('.nb-form .nb-alert').textContent=t('انقل الروايات المرتبطة أو احذفها أولاً.','Move or delete linked memories first.');
      return;
    }
    if (!confirm(t('حذف هذا السجل وروابطه من هذا التبويب؟','Delete this record and its links from this tab?'))) return;
    if (panel==='person') {
      book.people = book.people.filter(p=>p.id!==edit);
      for(const p of book.people) for (const field of ['mother','father']) if (p[field]===edit) p[field]=0;
      focus = 1;
    } else book.interviews=book.interviews.filter(n=>n.id!==edit);
    dirty=true; panel=''; draw('',true);
  }
  function approveRestore(opened, stamp, original) {
    // Called only after authentication and validation. Always check current state, even
    // if marked clean. A completed download is not proof of a recoverable backup.
    const current = () => generation===stamp && root?.isConnected && panel==='load' &&
      JSON.stringify(book)===original;
    if (!current()) return false;
    if (original!==JSON.stringify(fresh()) && !confirm(t(
      'هل تريد استبدال جميع الأشخاص والروايات في الدفتر المفتوح؟ لا يمكن التراجع عن الاستبدال.',
      'Replace every person and interview in the open notebook? This cannot be undone.'
    ))) return false;
    if (!current()) return false;
    book=opened; focus=1; other=0; page='tree';
    return true;
  }
  async function submit(event) {
    if (!event.target.matches('.nb-form')) return;
    event.preventDefault();
    if (busy) return;
    const form = event.target, fields = new FormData(form);
    const get = name => String(fields.get(name)||'').trim();
    const show = text => {form.querySelector('.nb-alert').textContent=text;};
    const next = JSON.parse(JSON.stringify(book));
    if (panel==='person') {
      const id = edit || newId(book.people);
      const row = {id,name:get('alias'),sex:get('sex'),father:+get('father'),mother:+get('mother'),note:get('note'),source:get('source')};
      if (!row.name) return show(t('أدخل اسماً أو لقباً.','Enter a name or nickname.'));
      next.people = next.people.filter(p=>p.id!==id);
      next.people.push(row);
      if (role==='child') row[get('as')]=focus;
      if (role==='mother'||role==='father') next.people.find(p=>p.id===focus)[role]=id;
      if (!update(next)) return;
      if (!role) focus=id;
    } else if (panel==='log') {
      if (!get('speaker')||!get('text')) return show(t('أدخل الراوي والرواية.','Enter the narrator and memory.'));
      const row={id:edit||newId(book.interviews),speaker:get('speaker'),date:get('date'),about:+get('about'),question:get('question'),text:get('text'),audience:get('audience')};
      next.interviews=next.interviews.filter(n=>n.id!==edit);
      next.interviews.unshift(row);
      if (!update(next)) return;
      page='interviews';
    } else {
      const save=panel==='save', password=fields.get('pass'), stamp=generation;
      if (!window.crypto?.subtle) return show(t('يتطلب التشفير متصفحاً حديثاً واتصالاً آمناً أو خادماً محلياً.','Encryption requires a modern browser on HTTPS or localhost.'));
      if (save && password!==fields.get('repeat')) return show(t('العبارتان مختلفتان.','Passphrases do not match.'));
      for (const field of form.querySelectorAll('input[type=password]')) field.value='';
      busy=true;
      for (const field of form.elements) field.disabled=true;
      show(t('لحظة من فضلك…','Working…'));
      try {
        if (save) {
          const raw=await seal(next,password);
          if (generation!==stamp || !root.isConnected) return;
          const a=document.createElement('a');
          const url=URL.createObjectURL(new Blob([raw],{type:'application/octet-stream'}));
          a.href=url; a.download='notebook.alq'; a.click();
          setTimeout(()=>URL.revokeObjectURL(url),30000);
        } else {
          const file=fields.get('file');
          if (!file || file.size>LIMIT*2) throw Error();
          const opened=await unseal(await file.text(),password);
          if (!approveRestore(opened,stamp,JSON.stringify(next)))
            return show(t('بقي الدفتر كما هو.','Your notebook is unchanged.'));
        }
        dirty=false; panel=''; draw(save?t('تحقق من اكتمال التنزيل قبل المغادرة.','Verify your download before leaving.'):t('فُتحت النسخة في هذا التبويب.','Backup opened in this tab.'),true);
      } catch {
        show(save?t('تعذّر إنشاء النسخة.','Unable to create a backup.'):t('تحقق من عبارة المرور والملف. بقي الدفتر كما هو.','Check your passphrase and file. Your notebook is unchanged.'));
      } finally {
        if (generation===stamp) busy=false;
        for (const field of form.elements) field.disabled=false;
      }
      return;
    }
    panel=''; draw('',true);
  }
  function click(event) {
    const button=event.target.closest('button[data-nb]');
    if (!button || !root.contains(button) || busy) return;
    const action=button.dataset.nb, id=+button.dataset.id;
    if (action==='reset') {
      if (!confirm(t('مسح الدفتر من هذا التبويب؟ تبقى النسخ التي نزّلتها.','Clear this tab’s notebook? Downloaded files remain.'))) return;
      book=fresh(); focus=1; other=0; dirty=false; page='tree';
    } else if (action==='save'||action==='load') panel=action;
    else if (action==='close') {
      if (hasDraft() && !confirm(t('تجاهل التغييرات غير المحفوظة؟','Discard your unsaved edits?'))) return;
      panel='';
    }
    else if (action==='remove') return remove();
    else if (action==='next') prompt=(prompt+1)%prompts.length;
    else if (action==='select') focus=id;
    else if (['tree','finder','interviews'].includes(action)) page=action;
    else if (action==='story'||action==='edit-log') {panel='log'; edit=id;}
    else {panel='person'; role=action==='edit'?'':action; edit=id;}
    draw('',true);
  }
  function change(event) {
    const key=event.target.dataset.rel;
    if (!key) return;
    if(key==='other') other=+event.target.value;
    if(key==='person') focus=+event.target.value;
    draw(); root.querySelector('select[data-rel="'+key+'"]')?.focus({preventScroll:true});
  }
  window.addEventListener('beforeunload', event=>{
    if (!dirty && !hasDraft()) return;
    event.preventDefault();event.returnValue=true;
  });
  window.addEventListener('pagehide', ()=>{
    book=fresh(); dirty=false; focus=1; other=0; panel=''; generation++;
    draft=null; initial=''; busy=false;
    if (root?.querySelector('.nb')) draw();
  });
  window.Notebook = Object.freeze({beforeRoute,mount(element,language) {
    beforeRoute();
    generation++;
    lang=language==='en'?'en':'ar';
    root=element;
    root.addEventListener('click',click);root.addEventListener('change',change);root.addEventListener('submit',submit);
    draw();
  }});
})();
