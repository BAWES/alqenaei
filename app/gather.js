// Everything in this room is local until the visitor opens one of the two links.
// An invitation contains only a fixed greeting and the destination they choose.
;(() => {
  const visits = [
    {
      key: 'courtyard',
      url: 'https://universe.bawes.net/@/bawes/bawes/diwaniya',
      title: ['ديوانية كوت', 'Kout Diwaniya'],
      description: ['تمشّوا في ديوانية افتراضية على BAWES Universe. سولفوا أو اقعدوا على طاولة الكوت.', 'Meet in the virtual courtyard on BAWES Universe. Walk around, have a chat or take a seat at the Kout table.'],
      action: ['ادخل الديوانية', 'Enter the Diwaniya'],
      greeting: ['حيّاكم، خل نتيمّع في ديوانية كوت على BAWES Universe!', 'Come join us in the Kout Diwaniya on BAWES Universe!']
    },
    {
      key: 'kout',
      url: 'https://kout.bawes.net',
      title: ['كوت مع الربع', 'Multiplayer Kout'],
      description: ['افتحوا لعبة الكوت مباشرة وادعوا الربع. ما تحتاجون تدخلون الديوانية.', 'Ready for a round of cards? Go straight to Kout and invite your friends. You can play without entering the Diwaniya.'],
      action: ['العب كوت', 'Play Kout'],
      greeting: ['منو يلعب كوت معانا؟', 'Who’s up for a game of Kout?']
    }
  ]

  const questions = [
    ['sisters', 'بيت مَن؟', 'Whose house?', 'أي بيت كان أهل الفريج يسمّونه باسم امرأة؟', 'Which house did people in the neighbourhood call by a woman’s name?'],
    ['summer', 'ديوان الكتب', 'The reading room', 'منو علّمكم أول قصة أو قصيدة؟ وشلون حفظتوها؟', 'Who taught you your first story or poem? How did you learn it by heart?'],
    ['dhow', 'من الميناء', 'From the harbour', 'شنو كانوا يردّون فيه من السفر؟ منو كان ينتظرهم؟', 'What would travellers bring back? Who waited for them?'],
    ['waqf', 'سوق الأقمشة', 'The cloth market', 'منو كانت تختار القماش؟ شنو تذكرون عن الدكاكين؟', 'Who chose the fabric? What do you remember about the shops?']
  ]
  const mark = path => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`
  const outside = mark('M8 16 20 4M11 4h9v9M6 5H3v16h16v-3')
  const copy = mark('M8 8h12v13H8zM4 16V3h12')
  const next = mark('M4 12h16m-7-7 7 7-7 7')
  const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  let lang, when = '', openCard = ''
  const t = (ar, en) => lang === 'ar' ? ar : en
  const number = n => n.toLocaleString(t('ar-KW-u-nu-arab', 'en'))
  const link = (path, text, style = '') => `<a href="#${lang}/${path}" class="${style}">${text}</a>`

  function portal(v, index) {
    const action = t(...v.action)
    return `<article class="visit">
      <div class="visit-art ${v.key}" aria-hidden="true"></div>
      <div class="visit-body">
        <h2>${t(...v.title)}</h2>
        <p>${t(...v.description)}</p>
        <div class="visit-actions">
          <a class="g-main" href="${v.url}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" aria-label="${action} · ${t('يفتح في نافذة جديدة','Opens in a new tab')}">${action} ${outside}</a>
          <button type="button" data-invitation="${index}" aria-label="${t('انسخ دعوة','Copy invite')} · ${t(...v.title)}">${copy} ${t('انسخ دعوة', 'Copy invite')}</button>
        </div>
        <div role="status"></div>
      </div>
    </article>`
  }

  function room() {
    return `<div class="gather">
      <h1>${t('حيّاكم في الديوانية', 'Welcome to the Diwaniya')}</h1>
      <p>${t('اليمعة أونلاين على راحتكم. كل رابط يفتح بصفحة يديدة، وكل الحكايات والأنشطة تشتغل هني من غيره.', 'Meeting online is optional. Both links open in a new tab. You can enjoy every story and activity here without them.')}</p>
      <div class="visits">${visits.map(portal).join('')}</div>
      <div class="g-local">
        <section>
          <h2>${t('سوالف اليمعة', 'Stories around the room')}</h2>
          <p>${t('قاعدين مع الأهل أو على مكالمة خاصة؟ اختاروا سؤال واقروه بصوت عالٍ. اللي يبي يشارك، حيّاه.', 'Together at home or on a private call? Pick a question to read aloud. Anyone can pass.')}</p>
          <div class="g-questions">${questions.map(([slug, ar, en], i) =>
            link('diwaniya/' + slug, `<span>${number(i + 1)}</span>${t(ar, en)}${next}`)).join('')}</div>
        </section>
        <section class="g-schedule">
          <h2>${t('موعد اليمعة', 'Plan a gathering')}</h2>
          <p>${t('احفظ نص ساعة في تقويمك. الموعد خاص فيك، وما نرسل دعوات لأحد.', 'Set aside half an hour in your calendar. The reminder stays with you. No invitations are sent.')}</p>
          <label for="g-when">${t('التاريخ والساعة بتوقيت الكويت', 'Date and time in Kuwait')}</label>
          <input id="g-when" type="datetime-local" autocomplete="off" required min="0001-01-01T00:00" max="9999-12-31T23:59">
          <button class="g-main" type="button" data-reminder>${t('حفظ ملف الموعد', 'Save calendar file')}</button>
        </section>
      </div>
      <section class="g-history">
        <h2>${t('من تاريخ الديوان في الكويت', 'The Diwan in Kuwait')}</h2>
        <div>${link('archive/event/diwan', t('مجلس الشيخ يوسف', 'Sheikh Yusuf’s gathering'))}
          ${link('story/ghabga', t('حكاية غبقة الديوان', 'A Ramadan night at the Diwan'))}
          ${link('archive/library/diwan', t('أرشيف الديوان', 'Diwan collection'))}</div>
      </section>
    </div>`
  }

  function card(i) {
    const [id, ar, en, qa, qe] = questions[i]
    const e = window.HISTORY_DATA.events.find(row => row.id === id)
    const onward = questions[i + 1]
    return `<div class="gather g-card">
      ${link('diwaniya', t('كل الأسئلة', 'All questions'))}
      <article>
        <div class="painting art-${id}" aria-hidden="true"></div>
        <div class="g-prompt">
          <strong>${t(ar, en)} · ${number(i + 1)} ${t('من', 'of')} ${number(questions.length)}</strong>
          <h1>${t(qa, qe)}</h1>
          <p>${t('اسمعوا السالفة أول. استأذنوا قبل التسجيل، ومرّة ثانية قبل النشر.', 'Listen first. Ask separately before recording or sharing.')}</p>
          <details data-question="${id}" ${openCard === id ? 'open' : ''}>
            <summary>${t('اقرأ من الأرشيف', 'Read from the archive')}</summary>
            <strong>${escape(e.date[lang])}</strong>
            <p>${escape(e.text[lang])}</p>
            <div class="visit-actions">
              ${link('story/' + id, t('اسمع الحكاية', 'Hear the story'))}
              ${link('archive/event/' + id, t('السجل والمصادر', 'Record and sources'))}
            </div>
          </details>
          <div class="visit-actions">
            ${link(onward ? 'diwaniya/' + onward[0] : 'diwaniya', (onward ? t('السؤال التالي', 'Next question') : t('ختام اليمعة', 'Finish gathering')) + next, 'g-main')}
            <button type="button" data-gather-print>${t('اطبع البطاقة', 'Print card')}</button>
          </div>
        </div>
      </article>
    </div>`
  }

  function render(path, language) {
    lang = language === 'en' ? 'en' : 'ar'
    const i = questions.findIndex(([id]) => path === 'diwaniya/' + id)
    if (questions[i]?.[0] !== openCard) openCard = ''
    return i < 0 ? room() : card(i)
  }

  // Kuwait is UTC+3. Only the chosen time goes into this unsent reminder.
  function calendar(date) {
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(date)) throw Error('Invalid date')
    const civil = new Date(date + ':00Z')
    if (!Number.isFinite(+civil) || civil.toISOString().slice(0,16) !== date) throw Error('Invalid date')
    const stamp = d => d.toISOString().replace(/[-:]|\.\d{3}/g,'')
    const start = new Date(+civil - 3 * 3600000)
    const id = stamp(start)
    return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//AlQenaei//Family Archive//EN','BEGIN:VEVENT',
      'UID:' + id + '-family-gathering@alqenaei.invalid','DTSTAMP:' + stamp(new Date()),'DTSTART:' + id,
      'DTEND:' + stamp(new Date(+start + 30 * 60000)),'SUMMARY:ديوانية العائلة / Family Diwaniya',
      'END:VEVENT','END:VCALENDAR',''].join('\r\n')
  }

  async function invite(button) {
    const destination = visits[button.dataset.invitation]
    const text = t(...destination.greeting) + '\n' + destination.url
    const status = button.closest('.visit-body').querySelector('[role="status"]')
    try {
      await navigator.clipboard.writeText(text)
      status.textContent = t('نسخنا الدعوة. الصقها في محادثتكم.', 'Invitation copied. Paste it in your chat.')
    } catch {
      if (!status.isConnected) return
      const manual = document.createElement('textarea')
      manual.value = text
      manual.readOnly = true
      manual.rows = 4
      manual.setAttribute('aria-label', t('نص الدعوة', 'Invitation text'))
      status.textContent = t('انسخ الدعوة من هنا.', 'Copy the invitation from here.')
      status.append(manual)
      manual.focus()
      manual.select()
    }
  }

  function mount() {
    const root = document.querySelector('.gather')
    if (!root) return
    const disclosure = root.querySelector('[data-question]')
    if (disclosure) {
      disclosure.ontoggle = () => {
        if (disclosure.isConnected) openCard = disclosure.open ? disclosure.dataset.question : ''
      }
      root.querySelector('[data-gather-print]').onclick = () => window.print()
      return
    }
    for (const button of root.querySelectorAll('[data-invitation]')) button.onclick = () => invite(button)
    const date = root.querySelector('#g-when')
    date.value = when
    date.oninput = () => { when = date.value }
    root.querySelector('[data-reminder]').onclick = () => {
      if (!date.reportValidity()) return
      const file = new Blob([calendar(date.value)], {type:'text/calendar;charset=utf-8'})
      const anchor = document.createElement('a')
      anchor.download = 'diwaniya.ics'
      anchor.href = URL.createObjectURL(file)
      root.append(anchor)
      anchor.click()
      anchor.remove()
      setTimeout(() => URL.revokeObjectURL(anchor.href), 30000)
    }
  }

  window.gather = {render, mount, calendar}
})()
