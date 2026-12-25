// The miniatures are symbols of the stories, not replicas of historical objects.
// Each scene has three captions in reading order. The tray uses a different order.
;(() => {
  const exhibits = {
    school: {
      title: 'من الديوان إلى المدرسة', tray: [1, 2, 0],
      clues: [
        ['تعهّد يوسف', 'شنو وعد الشيخ يوسف يدفع يوم تيسّر له المبلغ؟', 'coins', '٥٠ روبية', 'الشيخ يوسف وفّى بوعده ودفع الخمسين روبية.', 'دوّر على النقود.'],
        ['أسرة الخالد', 'شنو قدّمت أسرة الخالد عشان يدرسون فيه العيال؟', 'home', 'بيت', 'أسرة الخالد قدّمت بيت للمباركية.', 'العيال يحتاجون مكان يجتمعون فيه.'],
        ['عطلة بدر', 'شنو كان بدر يطالع في ديوان الشيخ يوسف بالصيف؟', 'book', 'كتاب الشيخ', 'كان بدر يطالع كتاب الشيخ ويدرس الفقه.', 'شي تقلب صفحاته.']
      ]
    },
    door: {
      title: 'من بيوت الفريج', tray: [2, 0, 1],
      clues: [
        ['رقم ٧', 'أيّ مكان من قائمة البيوت حمل اسم علي المطوّع؟', 'bench', 'الديوانية', 'رقم سبعة ديوانية علي المطوّع.', 'مكان يقعدون فيه أهل الفريج.'],
        ['رقم ٨', 'مرّة باسم الأب ومرّة باسم حصّة وشريفة. شنو هو؟', 'home', 'بيت الأختين', 'البيت واحد، والاسم يختلف بين الوثيقتين.', 'اختار الدار اللي حملت اسم البنتين.'],
        ['لوحة أيوب', 'شنو شالوه مع مبنى مسجد العَوْد وبقى شكله في اللوحة؟', 'door', 'باب خشبي', 'لوحات أيوب حفظت شكل باب المسجد.', 'منه تدخل المسجد.']
      ]
    },
    market: {
      title: 'ثلاث نساء وثلاث أوراق', tray: [2, 1, 0],
      clues: [
        ['لولوة', 'شنو باعت لولوة بثمانين قرش وكم فلس؟', 'stall', 'دكّان', 'باعت لولوة دكّانها بوكالة زوجها شهاب.', 'تذكّر محلّها اللي شماله دكّان سلمان.'],
        ['فاطمة', 'من أجرة شنو اشترطت فاطمة يشترون أضحية كل سنة؟', 'textiles', 'المخزن', 'فاطمة وقفت المخزن على ولدها قاسم.', 'تلقاه في سوق البزّازة.'],
        ['بنت عثمان', 'وصيّة عرفنا فيها اسم الأب. شنو جعلت بنته وقف؟', 'land', 'أرض', 'أوصت بنت عثمان بأرض، واسمها للحين ندوّر عليه.', 'قطعة ما عليها بناء في هالرسمة.']
      ]
    },
    quarter: {
      title: 'دروب القناعات', tray: [1, 0, 2],
      clues: [
        ['القصب', 'من نجد، أُسَر ظلّت وأُسَر سافرت. أيّ رسمة تبيّن دروبهم؟', 'map', 'دروب متفرّقة', 'من القصب تفرّقت الدروب إلى أكثر من بلد.', 'في الرسم أكثر من درب له نفس البداية.'],
        ['عثمان', 'شنو لقى الشيخ يوسف بخطّ عثمان في بيت الشيخ فرج؟', 'folio', 'مخطوط', 'نسخ عثمان كتاب فيه شِعر وحكايات.', 'شي له دفّتين وصفحات.'],
        ['العَوْد', 'أيّ معلم في فريج الكويت أخذ لقب عبدالعزيز المطوّع؟', 'mosque', 'مسجد', 'مسجد المطوّع ومسجد العَوْد اسمين لمكان واحد.', 'تدلّك عليه المنارة.']
      ]
    },
    letter: {
      title: 'من ورقة إلى قرابة', tray: [1, 2, 0],
      clues: [
        ['مكّة', 'أيّ ورقة صدّقها شريف مكّة وتاريخها ما يحدّد يوم العرس؟', 'paper', 'وثيقة إقامة', 'التاريخ يخصّ إقامة الشيخ أحمد في مكّة.', 'تثبت وين كان الشيخ أحمد مقيم.'],
        ['الكويت', 'وين نلقى براحة الدولة وبيت عيال عبدالعزيز كدليل للمكان؟', 'deed', 'عقد بيع', 'عقد الدار يدلّنا على البيت من جيرانه.', 'سليمان بن بدر كان المشتري.'],
        ['البصرة', 'أيّ خبر فيه كلمة «خاله» اللي تدلّنا على أهل أمّ يوسف؟', 'rings', 'خبر عرس', 'حضر يوسف العرس في بيت خاله سالم البدر.', 'كان يوسف وأبوه في مناسبة فرح.']
      ]
    },
    sea: {
      title: 'من الكويت إلى بومباي', tray: [2, 0, 1],
      clues: [
        ['سليمان', 'حسين تولّى التصدير. شنو كان من نصيب أخوه سليمان؟', 'pearl', 'اللؤلؤ', 'سليمان تولّى تجارة اللؤلؤ.', 'شي ثمين يطلع من المحار.'],
        ['بوم مرزوق', 'شنو شحن حمد بن سلطان في ألف ومية صندوق؟', 'crate', 'الشمع', 'رسالة حمد ذكرت الشمع واسم النوخذة يعقوب بشارة.', 'فكّر في شي يذوب بالحرارة.'],
        ['تشرش غيت', 'عيسى تعلّم في مكتب عمّه. شنو جهّز حق عيال العرب؟', 'school', 'مدرسة', 'جهّز عيسى مقر المدرسة وأشرف على إدارتها.', 'مكان يروح له التلاميذ.']
      ]
    },
    film: {
      title: 'صفحات وصوت وصورة', tray: [1, 2, 0],
      clues: [
        ['بومباي', 'شنو خلّى بدر يشدّ الرحال عشان يتعلّم الطيران؟', 'flight', 'مجلّة طيران', 'قرأ بدر المجلّة في بومباي والتحق بمدرسة هامبل.', 'كان يقدر يقلّب صفحاتها بإيده.'],
        ['أربع حلقات', 'وين حاور سيف الشملان الشيخ يوسف سنة ١٩٦٦؟', 'tv', 'التلفزيون', 'الحلقات من برنامج «صفحات من تاريخ الكويت».', 'جهاز له شاشة.'],
        ['عام ١٩٧١', 'بدر شارك بتأسيس مركز في الديوان الأميري. شنو يحفظ؟', 'archive', 'الوثائق', 'شارك بدر في تأسيس مركز الوثائق.', 'أوراق تنحفظ في ملفّات.']
      ]
    },
    coffee: {
      title: 'يمعات الديوان', tray: [2, 1, 0],
      clues: [
        ['رمضان', 'أيّ يمعة خصّت القبس شبابها بالذِّكر في عنوان التغطية؟', 'cup', 'الغَبْقة', 'نشرت القبس تغطية الغبقة في مايو ٢٠١٩.', 'يمعة رمضانية بالليل.'],
        ['الشويخ', 'شنو كان موضوع محاضرة صلاح الفاضل في ديسمبر ٢٠٢٤؟', 'landmarks', 'كتاب معالم', 'الجزء الرابع يذكر دكّان لولوة وبيت الأختين.', 'فيه صفحات تردّنا للفريج.'],
        ['يناير ٢٠٢٥', 'شنو نشرت قناة الأسرة عقب المحاضرة بشهر تقريباً؟', 'video', 'التسجيل', 'المحاضرة في ديسمبر والتسجيل اننشر في يناير.', 'تقدر تشوفه من البيت.']
      ]
    }
  }

  // A simple two-ink engraving with washes of brass, cedar and turquoise.
  const art = {
    coins: `<path fill="#e2ae50" d="M9 43v12a18 5 0 0 0 36 0V43z"/><ellipse cx="27" cy="43" rx="18" ry="5" fill="#ffe2a0"/><path d="M9 49a18 5 0 0 0 36 0M15 48v9m6-8v10m6-10v10"/>
      <circle cx="55" cy="33" r="21" fill="#e9b34e"/><circle cx="55" cy="33" r="16" fill="#ffdf8b"/><path d="m55 22 3 8 7 3-7 3-3 8-3-8-7-3 7-3z" fill="#c48c33"/>`,
    home: `<path fill="#dfb374" d="M6 58V23l22 5v30z"/><path fill="#ffe7b5" d="M27 58V26l51-10v42z"/><path d="M6 22l22 5 50-10M6 16l22 5 50-10v7l-50 10-22-5z" fill="#d1a361"/>
      <path d="M41 58V36l23-3v25Z" fill="#54877f"/><path d="M53 36v22m-5-10h1m8 0h1M34 25v6m38-13v6M12 33l8 2v9l-8-1zM5 59h76"/>`,
    book: `<path fill="#4c887d" d="M6 19q23-6 36 7 15-13 36-7v42q-21-6-36 1-17-7-36-1z"/><path d="M11 12q18-3 31 6 15-9 31-6v42q-17-4-31 5-14-9-31-5Z" fill="#fff3d0"/>
      <path d="M42 18v41M18 23q8-1 17 3m-17 6q8-1 17 3m14-1q8-4 16-3m-16 12q8-4 16-3M18 42h8"/><path d="M54 15v14l4-4 4 3V13" fill="#c77049"/>`,
    bench: `<path d="M9 52V27q0-5 5-5h56q5 0 5 5v25" fill="#c67954"/><path d="M31 22v21m22-21v21M9 44h66v13H9z" fill="#e6b56f"/>
      <path d="M5 37h10v19H5zm64 0h10v19H69z" fill="#527c76"/><path d="m15 29 11-3 4 13-11 3zm40 10 3-13 11 3-3 13z" fill="#ffe8af"/><path d="m37 33 5-5 5 5-5 5zM12 57v4m60-4v4M20 50h44"/>`,
    door: `<path d="M15 61V23Q15 8 42 6q27 2 27 17v38z" fill="#dda669"/><path d="M22 61V25q0-10 20-12 20 2 20 12v36z" fill="#ac6943"/><path d="M42 13v48M22 29h40M22 51h40M29 19v10m26-10v10"/>
      <g fill="#ffda8c"><circle cx="33" cy="39" r="4"/><circle cx="51" cy="39" r="4"/></g><path d="M10 61h64M26 56h1m30 0h1"/>`,
    stall: `<path fill="#e2b97c" d="M12 22h60v37H12z"/><path fill="#326e65" d="M20 30h44v24H20z"/><path d="M7 24 14 9h56l7 15v4q-7 9-14 0-7 9-14 0-7 9-14 0-7 9-14 0-7 9-14 0z" fill="#f5e2ab"/>
      <path d="M21 28v-4l4-15h11l-1 15v4q-7 9-14 0ZM49 28v-4L48 9h11l4 15v4q-7 9-14 0Z" fill="#c9744c"/><path d="M7 24h70M14 47h56v12H14z" fill="#eab258"/>`,
    textiles: `<path d="M18 39h49a10 10 0 0 1 0 20H18z" fill="#ce7a4b"/><circle cx="18" cy="49" r="10" fill="#fadba8"/>
      <path d="M18 49q4 3 4-1 0-5-6-4m13-19h34q9 0 9 8t-9 8H29z" fill="#548b82"/><circle cx="29" cy="33" r="8" fill="#ecd7ad"/>
      <path d="M24 11h35q9 0 9 8t-9 8H24Z" fill="#ecc064"/><circle cx="24" cy="19" r="8" fill="#fff0bf"/><path d="M24 19h3M29 33h3M43 27v14M49 27v14M56 11v16M38 41v18m5-18v18"/>`,
    land: `<path d="m5 42 40-24 34 16-41 24z" fill="#ebc384"/><path d="m5 42 33 16 41-24v6L38 64 5 48z" fill="#cc9562"/>
      <path d="M5 42V31m40-13V7m34 27V23M38 58V47M5 31l40-24 34 16-41 24Z" stroke-dasharray="4 3"/><path d="m23 38 22-13M31 42l22-13m-13 17 22-13" opacity=".6"/>`,
    map: `<path d="m6 16 24-7 25 8 23-7v44l-23 7-25-8-24 7Z" fill="#ffe6ab"/><path d="M30 9v44l25 8V17Z" fill="#e8bd77"/><path d="M18 37q17-2 20-13 18 6 28-2M18 37q25-2 27 8t21-1" stroke-dasharray="4 4"/>
      <g fill="#b45837"><circle cx="18" cy="37" r="4"/><circle cx="66" cy="22" r="4"/><circle cx="66" cy="44" r="4"/></g>`,
    folio: `<path d="M17 10h44l-6 49H11z" fill="#b86544"/><path d="M21 9h38v46H21z" transform="rotate(5 40 32)" fill="#ffefc2"/>
      <path d="M31 17h18v5H31zM29 29h20M28 35h21M27 41h15"/><path d="M44 55Q51 14 76 9q-5 26-27 35Z" fill="#68a39a"/><path d="M47 43 67 21m-12 13 9-3"/>`,
    mosque: `<path d="M10 61V40h47v21Zm5-21q0-14 18-20 17 6 17 20Z" fill="#edd2a1"/><path d="M23 61V50q9-13 18 0v11M33 20v-7" fill="#45857f"/>
      <path d="M60 61V29l-4-6h20l-4 6v32zm0-38V14l6-8 6 8v9z" fill="#deb06c"/><path d="M60 30h12m-7 6v6M6 61h72"/>`,
    paper: `<path d="M17 12h46v49H17z" fill="#dda45a"/><path d="M23 7h46v49H23Z" fill="#fff0c6"/>
      <path d="M32 19h27m-27 8h27m-23 8h23m-29 8h10"/><path d="M48 50v14l6-5 7 5V50" fill="#dda45a"/><circle cx="54" cy="46" r="9" fill="#b35e43"/><path d="m51 46 2 2 4-4" stroke="#ffe7b4"/>`,
    deed: `<path d="M10 12h44v47H10z" fill="#fff0c6"/><path d="M10 12h44v9H10z" fill="#dba95e"/><path d="M19 29h25m-25 8h25m-25 8h13m-13 7h8"/>
      <circle cx="62" cy="37" r="12" fill="#e6ae51"/><circle cx="62" cy="37" r="5" fill="#ffefd0"/><path d="M52 43 34 61m8-7 6 6m-2-10 5 5" stroke-width="4"/>`,
    rings: `<circle cx="30" cy="39" r="17" stroke-width="8"/><circle cx="30" cy="39" r="17" stroke="#efbb56" stroke-width="4"/><circle cx="54" cy="39" r="17" stroke-width="8"/><circle cx="54" cy="39" r="17" stroke="#efbb56" stroke-width="4"/>
      <path d="m42 6 3 6 6 3-6 3-3 6-3-6-6-3 6-3ZM18 10v7m-4-3h8m42-4v7m-4-3h8" fill="#f3be63"/>`,
    pearl: `<path d="M38 52Q-8 31 13 20q1-11 14-9 5-8 15-3 12-5 17 5 13-1 14 10 16 16-26 30Z" fill="#76b6a7"/><path d="m13 20 23 26m-9-35 13 34m2-37v40m17-35L45 46m28-23L49 46"/>
      <path d="M7 47q35-15 70 0-32 28-70 0Z" fill="#efc486"/><circle cx="42" cy="40" r="12" fill="#fff5d8"/><path d="M36 39q1-5 6-5" stroke="#9f815a"/>`,
    crate: `<path fill="#d3965f" d="M10 20h63v39H10Z"/><path fill="#f0c785" d="M7 14h69v11H7zm0 38h69v9H7z"/><path d="M20 25v27m43-27v27M14 19h2m50 0h2M14 56h2m50 0h2"/>
      <path d="M28 47h27V30H28z" fill="#ffefc9"/><path d="M34 36h15m-15 5h8"/>`,
    school: `<path d="M8 21h68v38H8Z" fill="#e1ad65"/><path d="M26 59V21l16-12 16 12v38z" fill="#ffdf9f"/><path d="M35 59V41a7 7 0 0 1 14 0v18" fill="#46887c"/>
      <path d="M4 59h76M14 31h6v7h-6zm50 0h6v7h-6zM14 45h6v7h-6zm50 0h6v7h-6z"/><circle cx="42" cy="23" r="5" fill="#fdf5e1"/>`,
    flight: `<g transform="rotate(-9 42 36)"><path d="M18 8h47v54H18z" fill="#e1ae69"/><path d="M23 8h42v50H23z" fill="#ffebbb"/><path d="M29 15h30M29 51h23"/>
      <path d="m34 31-4-6 4-1 6 5 6-3-7-7 4-1 10 5 5-2q6 1 1 5l-6 3-4 13-5 2 1-12-7 2-3 5-4 1z" fill="#5a9c92"/></g>`,
    tv: `<path d="M41 21 29 7m12 14L56 6M19 56l-3 6m49-6 3 6"/><rect x="6" y="19" width="72" height="37" rx="5" fill="#bf754f"/>
      <rect x="12" y="24" width="46" height="27" rx="6" fill="#9bc8bb"/><path d="m20 36 6-6m-3 12 11-11"/><circle cx="68" cy="30" r="4" fill="#ffe2a2"/><path d="M65 41h6m-6 5h6"/>`,
    archive: `<path d="M12 57 7 15h23l6 6h34v36Z" fill="#dc9b48"/><path d="m23 46-9-28 41-9 7 38z" fill="#fff1ce"/><path d="M26 45V15h40v29z" fill="#f5dfb8"/>
      <path d="M34 21h23M34 26h15M12 59l6-27h60l-7 27z" fill="#e4b25e"/><path d="M32 40h24v9H32z" fill="#fff0cf"/>`,
    cup: `<path d="M12 54q30 12 60 0l-10 7H22Z" fill="#e7b864"/><path d="M19 28q2 19 12 26h22q10-8 12-26Z" fill="#ffefcd"/><ellipse cx="42" cy="28" rx="23" ry="5" fill="#93603e"/>
      <path d="M22 38q19 8 40 0l-4 7q-14 6-32 0z" fill="#ebbd5e"/><path d="M37 19C25 10 44 10 34 4m15 15c-9-5 4-8-1-12"/>`,
    landmarks: `<path d="M18 6h49v48H18q-6 4 0 8h49v-8" fill="#ffedbd"/><path d="M23 6h44v48H23z" fill="#45867b"/><path d="M30 15h29m-26 6h22" stroke="#ffedbd"/>
      <path d="M31 46V32h10v4h11V26h6v20z" fill="#f8d99d"/><path d="M38 46v-6m9 6v-5M15 56V9l3-3"/>`,
    video: `<rect x="7" y="11" width="70" height="49" rx="5" fill="#477d74"/><path d="M7 21h70M7 50h70M16 16h52m-52 39h52" stroke="#ffe7b1" stroke-dasharray="5 6"/>
      <path d="m35 24 18 11-18 12z" fill="#f8cf7f"/>`
  }

  const sessions = new Map()
  const numeral = ['١', '٢', '٣']
  const state = key => {
    if (!sessions.has(key)) sessions.set(key, {step:0, missed:-1})
    return sessions.get(key)
  }
  const draw = id => `<svg aria-hidden="true" focusable="false" viewBox="0 0 84 72" stroke="#243f39" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"><ellipse cx="42" cy="62" rx="33" ry="4" fill="#94561e" opacity=".15" stroke="none"/>${art[id]}</svg>`
  const tick = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10 4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'

  function choose(key, index) {
    if (!Object.hasOwn(exhibits,key) || !Number.isInteger(index) || index < 0 || index > 2) return false
    const s = state(key)
    const piece = exhibits[key].tray[index]
    if (piece < s.step) return false
    if (piece !== s.step) {
      s.missed = index
      return false
    }
    s.step += 1
    s.missed = -1
    return s.step === 3
  }

  function render(key) {
    if (!Object.hasOwn(exhibits,key)) return ''
    const {title, tray, clues} = exhibits[key]
    const {step, missed} = state(key)
    const slots = clues.map(([caption, , id, name], i) => {
      const done = i < step
      const active = i === step
      return `<li class="${done ? 'cb-filled' : active ? 'cb-target' : ''}"${active ? ' aria-current="step"' : ''}>
        <span>${caption}</span>
        <div>${done ? draw(id) + '<strong>' + name + '</strong><i>' + tick + '</i>' : '<b>' + numeral[i] + '</b>'}</div>
      </li>`
    }).join('')
    const cards = tray.map((item, i) => {
      const [, , id, name] = clues[item]
      if (item < step) return `<div class="cb-shadow" aria-hidden="true">${tick}</div>`
      return `<button type="button" data-piece="${i}" aria-describedby="cb-clue"${missed === i ? ' class="cb-miss"' : ''}>${draw(id)}<span>${name}</span></button>`
    }).join('')
    const feedback = missed !== -1
      ? `مكان هالقطعة تحت «${clues[tray[missed]][0]}». ${clues[step][5]}`
      : step > 0 ? `صح! ${clues[step - 1][4]}` : 'اضغط على القطعة اللي تناسب الوصف.'
    return `<section class="cabinet" lang="ar" dir="rtl" aria-label="رتّب المعرض">
      <div class="cb-title"><strong>${title}</strong><span>${step === 3 ? 'اكتمل المعرض' : 'القطعة ' + numeral[step] + ' من ٣'}</span></div>
      <ol>${slots}</ol>
      <div class="cb-clue" aria-live="polite" aria-atomic="true">
        <h2 id="cb-clue" tabindex="-1">${step === 3 ? 'كل قطعة في مكانها!' : clues[step][1]}</h2>
        <div class="${missed !== -1 ? 'cb-retry' : step > 0 ? 'cb-right' : ''}">${feedback}</div>
      </div>
      ${step === 3 ? '' : `<div class="cb-tray">${cards}</div>`}
    </section>`
  }

  window.cabinet = {render, draw, choose, reset(key) { sessions.delete(key) }}
})()
