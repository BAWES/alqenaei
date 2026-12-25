// Eight tactile pauses in the telling. The host owns navigation and state.
// All illustrations are interpretive. No historical document or likeness is reproduced.
;(() => {
  const ink = '#213e39', teal = '#25655e', red = '#a23b23', ivory = '#fff7e8', brass = '#cb822e'
  const times = (n, f) => Array.from({length: n}, (_, i) => f(i)).join('')
  const at = (x, y, drawing, extra = '') => `<g transform="translate(${x} ${y}) ${extra}">${drawing}</g>`
  const ring = (x, y, r, fill, stroke = 'none', w = 2) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
  const line = (d, stroke = ink, w = 2, fill = 'none') =>
    `<path d="${d}" stroke="${stroke}" stroke-width="${w}" fill="${fill}"/>`
  const label = (x, y, text, size = 23, fill = ink) =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" text-anchor="middle" fill="${fill}">${text}</text>`
  const pop = drawing => `<g class="moment-pop">${drawing}</g>`
  const hint = (x, y) => at(x, y,
    `<g class="moment-pulse">${ring(0, 0, 19, 'none', red, 4)}</g>` +
    ring(0, 0, 16, red, ivory, 3) + ring(0, 0, 6, ivory))
  const sparkle = (x, y, k = 1) => at(x, y,
    line('M0 -16 Q2 -1 11 0 Q1 1 0 16 Q-1 1 -11 0 Q-2 -1 0 -16Z', '#fff2b0', 1, '#fff8d7'),
    `scale(${k})`)
  const ticks = (n, r1, r2, color) =>
    times(n, i => at(0, 0, line(`M0 -${r1}V-${r2}`, color), `rotate(${i * 360 / n})`))
  const shade = (x, y, radius, h = 10) =>
    `<ellipse cx="${x}" cy="${y}" rx="${radius}" ry="${h}" fill="#713716" opacity=".18"/>`
  const sun = (x, y, r) => ring(x, y, r, '#f4bd63') + at(x, y, ticks(32, r + 7, r + 15, '#eac083'))
  const hills = x => at(0, x, line('M-10 8Q140 -32 257 7T510 -8V90H-10Z', 'none', 0, '#e4bb7d') +
    line('M-10 38Q115 -3 240 23T510 15V90H-10Z', 'none', 0, '#f4d7a3'))
  const palm = (x, y, k = 1) => at(x, y,
    line('M-5 108Q8 45 0 0Q11 26 8 108Z', '#744126', 1.6, '#9b6134') +
    times(7, i => at(1, 1, line('M0 1Q-18 -36 -63 -24Q-22 -60 0 1', '#244b43', 1.5, i % 2 ? '#416153' : '#557458'),
      `rotate(${-53 + 31 * i})`)), `scale(${k})`)
  const pattern = (y, colour) => at(0, y, `<rect width="500" height="29" fill="${colour}"/>` +
    times(13, i => at(i * 40, 14, line('M0 0l20 -11 20 11 -20 11Z', '#eab974', 2, ink) +
      line('M13 0l7 -4 7 4 -7 4Z', 'none', 0, '#ffedc7'))))
  const windowView = () => sun(388, 75, 38) + hills(121) + palm(89, 70, 1.13) +
    line('M0 0H500V187H450V101Q445 14 250 7Q53 10 49 101V187H0Z', '#935735', 2, '#c48551') +
    line('M37 187V102Q37 29 169 5M463 187V102Q463 29 331 5', '#f4c889', 9) +
    `<rect y="179" width="500" height="111" fill="#cf9160"/>` + pattern(241, '#9e3d28')
  const coinPile = count => times(count, i => at(0, -9 * i,
    line('M-40 -3v9c0 18 80 18 80 0V-3', '#83461d', 2, '#d78b30') +
    times(11, j => line(`M${-34 + 6.8 * j} ${12 - .2 * (5 - j) ** 2}v5`, '#9d5b1b', 1.5)) +
    '<ellipse rx="40" ry="12" fill="#fbd578" stroke="#844219" stroke-width="2"/>' +
    '<ellipse rx="31" ry="8" fill="#e8ad45" stroke="#fff1ac" stroke-width="2"/>' +
    line('M-13 0L0 -5L13 0L0 5Z', '#98581c', 1.5, '#ffdc7e')))
  const scenes = {
    school: {
      words: [
        ['اضغط على العملات عشان تحطّها في الصحن.', 'Tap the coins to put them on the tray.'],
        ['ضمّ باقي العملات لوعد الشيخ يوسف.', 'Add the remaining coins to Yusuf’s pledge.'],
        ['وفّى الشيخ يوسف بوعده. دفع خمسين روبية يوم تيسّر له المبلغ.', 'Yusuf kept his promise. He paid fifty rupees when he could.']
      ],
      paint(s, t) {
        return windowView() + shade(247, 222, 139, 16) +
          line('M107 190Q120 240 250 240T393 190Z', '#753c21', 3, '#bd722a') +
          '<ellipse cx="250" cy="188" rx="146" ry="38" fill="#f8d086" stroke="#83461d" stroke-width="3"/>' +
          '<ellipse cx="250" cy="188" rx="129" ry="29" fill="#306360" stroke="#a05a26" stroke-width="3"/>' +
          at(s ? 215 : 68, s ? 180 : 212, `<g class="${s === 1 ? 'moment-left' : ''}">${coinPile(6)}</g>`) +
          at(s === 2 ? 292 : 431, s === 2 ? 193 : 209, `<g class="${s === 2 ? 'moment-right' : ''}">${coinPile(8)}</g>`) +
          (s < 2 ? hint(s ? 431 : 68, s ? 139 : 159) : pop(
            line('M154 35H346L336 58L346 83H154L164 58Z', ink, 3, teal) +
            label(250, 69, t('٥٠ روبية', '50 rupees'), 32, ivory) + sparkle(311, 125) + sparkle(195, 107)))
      }
    },
    door: {
      words: [
        ['اضغط على الورقة عشان تشوف اسم البيت في الوثيقة الثانية.', 'Lift the slip to see who else gave this house its name.'],
        ['بيت واحد، ورقتين. وحدة باسم الأب، والثانية باسم بنتَيه حصّة وشريفة.', 'The same house appears under the father’s name and under his daughters’ names, Hessa and Sharifa.']
      ],
      paint(s, t) {
        const door = line('M132 287V120A118 101 0 0 1 368 120V287', '#7a5339', 5, '#edc280') +
          line('M150 287V121A100 84 0 0 1 350 121V287', ink, 4, '#317370') +
          times(9, i => {
            const x = 170 + i * 20
            return line(`M${x} ${122 - Math.sqrt(1 - ((250 - x) / 100) ** 2) * 83}V285`, '#194946', i === 4 ? 5 : 1.7)
          }) + times(2, i => at(152, 112 + i * 136, line('M0 0H196', ink, 12) +
            times(12, j => ring(10 + j * 16, 0, 2.6, '#dfad63')))) +
          ring(250, 76, 27, '#f9d890', ink, 3) + label(250, 86, t('٨', '8'), 31)
        const name = s ? t('حصّة وشريفة المطوّع', 'Hessa and Sharifa Al-Mutawa') : t('محمد بن يوسف المطوّع', 'Muhammad bin Yusuf Al-Mutawa')
        return '<rect width="500" height="288" fill="#ebc491"/>' + palm(-4, 4, 1.8) +
          line('M0 63L500 171V288H0Z', 'none', 0, '#d8a868') + door +
          (s ? line('M46 198H454V259H46Z', '#e8b04b', 2, ink) +
            label(250, 246, t('محمد بن يوسف المطوّع', 'Muhammad bin Yusuf Al-Mutawa'), t(25, 20), ivory) : '') +
          at(250, 173, `<g class="${s ? 'moment-fold' : ''}">` +
            shade(0, 39, 203, 8) + line('M-225 -38H224L222 35L-219 40Z', '#864d29', 2, ivory) +
            line('M-211 -29H212L210 25L-205 29Z', '#d9974c', 1.5) +
            label(0, 9, name, t(30, 21), s ? teal : ink) +
            line('M185 -38L224 -1L224 -38Z', '#ab6732', 1, '#f6ca79') + '</g>', s ? 'rotate(-2)' : 'rotate(1.5)') +
          (s ? '' : hint(453, 145))
      }
    },
    market: {
      words: [
        ['اضغط على البوصلة. منو جار لولوة من الشمال؟', 'Turn the compass north. Whose shop was next to Lulwa’s?'],
        ['شمال لولوة دكّان سلمان بن سري. جنوبها دكّان سليمان بن قاسم.', 'Salman Bin Sari’s shop was to the north. Sulaiman bin Qasim’s was to the south.']
      ],
      paint(s, t) {
        const awning = (x, y, title, color) => at(x, y,
          line('M-138 0H138V58H-138Z', ink, 2, ivory) +
          times(12, i => at(-138 + i * 23, 0, line('M3 -6H21L23 9Q12 20 0 9Z', ink, 1.4, i % 2 ? '#ffe8b7' : color))) +
          label(0, 45, title, 23))
        return line('M0 95L500 95M0 192H500M187 0V290M486 0V290', '#e2b877', 10) +
          awning(336, 18, s ? t('سلمان بن سري', 'Salman Bin Sari') : t('؟', '?'), red) +
          awning(336, 118, t('دكّان لولوة', 'Lulwa’s shop'), teal) +
          awning(336, 218, t('سليمان بن قاسم', 'Sulaiman bin Qasim'), brass) +
          at(92, 145, shade(0, 71, 73) + ring(0, 0, 79, '#cc8633', ink, 3) +
            ring(0, 0, 71, '#fff0c9', '#ffdb87') + ticks(32, 57, 67, '#956630') +
            ring(0, 0, 47, 'none', '#b59057') +
            at(0, 0, `<g class="${s ? 'moment-north' : ''}">` +
              line('M0 -58L15 0L0 58L-15 0Z', ink, 2, teal) +
              line('M-15 0L0 -58L15 0Z', ink, 2, red) +
              ring(0, 0, 8, '#ffd98e', ink, 2) + '</g>', s ? '' : 'rotate(66)')) +
          label(92, 52, t('شمال', 'North'), 23, red) + label(92, 260, t('جنوب', 'South'), 23, ink) +
          (s ? pop(line('M336 112V82m-8 8 8 -8 8 8', red, 5)) : hint(92, 145))
      }
    },
    quarter: {
      words: [
        ['اضغط على القَصَب عشان تتبّع درب البحرين.', 'Tap Al-Qasab to follow the trail toward Bahrain.'],
        ['بعض الأُسَر بقت في القصب. اضغط مرّة ثانية لباقي الدروب.', 'Some families stayed in Al-Qasab. Tap again to follow the other paths.'],
        ['تروي العايلة إن أُسَر راحت للزبارة والبحرين، وغيرها للبصرة والكويت.', 'In the family account, some households headed for Zubarah and Bahrain, others for Basra and Kuwait.']
      ],
      paint(s, t) {
        const route = (d, visible, newly) => `<path d="${d}" stroke="${visible ? red : '#b4906b'}" fill="none"
          stroke-width="${visible ? 5 : 2.5}" ${visible ? '' : 'stroke-dasharray="4 9"'} class="${newly ? 'moment-trace' : ''}"/>`
        const city = (x, y, name, shown) => at(x, y,
          ring(0, 0, 10, shown ? teal : '#d3b384', ivory, 3) +
          (shown ? pop(label(0, -18, name, 23)) : ''))
        return line('M500 0V290H354Q387 218 339 183C293 149 390 104 355 57Q348 29 293 0', '#dcab61', 6, '#a5cfc2') +
          times(5, i => at(397 + i % 2 * 25, 51 + i * 41, line('M0 0q9 9 18 0q9 9 18 0q9 9 18 0', '#e8f3dc', 3))) +
          palm(23, 111, .86) + hills(232) +
          route('M132 208Q195 250 315 221M132 208Q176 130 390 177', s >= 1, s === 1) +
          route('M132 208Q89 104 168 51M132 208Q210 80 300 89', s >= 2, s === 2) +
          city(315, 221, t('الزبارة', 'Zubarah'), s >= 1) +
          city(390, 177, t('البحرين', 'Bahrain'), s >= 1) +
          city(168, 51, t('البصرة', 'Basra'), s >= 2) +
          city(300, 89, t('الكويت', 'Kuwait'), s >= 2) +
          label(130, 260, t('القَصَب', 'Al-Qasab'), 26) +
          (s < 2 ? hint(132, 208) : ring(132, 208, 12, red, ivory, 3))
      }
    },
    letter: {
      words: [
        ['من يوسف، اتبع الخيط إلى أمّه.', 'Tap to trace the thread from Yusuf to his mother.'],
        ['اضغط عند أمّ يوسف عشان توصل لأخوها.', 'Follow the thread from Yusuf’s mother to her brother.'],
        ['خاله. كلمة في خبر عرس البصرة تدلّنا على سالم البدر، أخو أمّ يوسف.', '“His maternal uncle.” A wedding story tells us that Salem Al-Badr was the brother of Yusuf’s mother.']
      ],
      paint(s, t) {
        const block = (x, y, title, colour, active) => at(x, y,
          shade(0, 35, 86) + line('M-86 -35H86Q89 -25 101 -16V16Q88 21 86 35H-86Q-89 21 -101 16V-16Q-89 -25 -86 -35Z',
            active ? ink : '#d8ad77', 2, active ? colour : '#f2dab0') +
          line('M-75 -26H75M-75 26H75', '#efc98c', 1.5) + label(0, 8, title, 23, active ? ivory : '#80674d'))
        return line('M128 76h244v145', '#d1af79', 4) +
          (s >= 1 ? line('M372 221V76', red, 6) : '') +
          (s === 2 ? pop(line('M128 76H372', red, 6)) : '') +
          block(370, 218, t('يوسف', 'Yusuf'), teal, true) +
          block(370, 76, t('أمّ يوسف', 'His mother'), teal, s >= 1) +
          block(130, 76, t('سالم البدر', 'Salem Al-Badr'), red, s === 2) +
          (s < 2 ? hint(370, s ? 112 : 181) :
            pop(line('M130 112v45m-7 -7 7 7 7 -7', red, 4) +
              label(130, 204, t('خاله', 'Maternal'), t(41, 26), red) +
              label(130, 236, t('أخو أمّه', 'uncle'), 24, red)))
      }
    },
    sea: {
      words: [
        ['افتح قفل الصندوق على بوم مرزوق.', 'Undo the clasp on the dhow Marzouq.'],
        ['ارفع الغطا. شنو شحن حمد من بومباي؟', 'Lift the lid. What did Hamad ship from Bombay?'],
        ['شمع في ألف ومية صندوق. هالحمولة مذكورة في رسالة سنة ١٩٤٣.', 'Wax in 1,100 cases. The cargo is listed in a letter from 1943.']
      ],
      paint(s, t) {
        const plank = y => at(0, y,
          line('M-128 0H128V33H-128Z', '#764021', 2, '#c38047') +
          line('M-101 6Q-36 15 34 7T99 8M-76 25Q30 15 60 26', '#975326', 1.4))
        const lids = at(250, 143, line('M-134 -5V-52H134V-5Z', ink, 3, '#b56b34') +
          line('M-146 -46L-120 -66H120L146 -46Z', '#5c3625', 2, '#f2b16c') +
          line('M-146 -46H146V-4H-146Z', ink, 3, '#e2a260') +
          times(2, i => at(204 * i - 102, -45,
            line('M-11 0H11V40H-11Z', ink, 2, teal) + ring(0, 12, 3, '#f8d18b'))) +
          line('M-22 -5V-34H22V-5Z', ink, 2, '#d89630') +
          line('M-13 -8h26', ink, 5))
        const wax = times(3, i => at(-86 + i * 82, 0,
          line('M-35 -7l32 -17 43 4v30l-32 16 -43 -4Z', '#9f6322', 2, '#e8b641') +
          line('M-35 -7l32 -17 43 4  -32 17Z', '#a67329', 1.5, '#ffe597') +
          line('M8 -3v26', '#9f6322')))
        return sun(420, 68, 40) + line('M0 105Q110 99 258 105T500 105V206H0Z', teal, 2, '#438a86') +
          times(6, i => at(i % 2 ? 417 : 8, 121 + Math.floor(i / 2) * 21, line('M0 0q10 5 20 0t22 0t21 0', '#dae6b6', 3))) +
          line('M0 182H500V290H0Z', '#7f4826', 4, '#d69c65') +
          line('M50 200L0 281M453 200L500 281M0 226H500M72 0L34 182M420 0L459 182', '#955732', 3) +
          shade(250, 261, 173, 16) +
          (s === 2 ? at(0, -33, line('M105 155L117 57H383L395 155Z', ink, 3, '#864a27') +
            line('M119 165L130 68H370L381 165Z', '#ca844a', 5, '#9d602d') +
            line('M110 174L130 125H370L390 174Z', '#6d361a', 3, '#5f4126') +
            pop(at(250, 133, wax) + at(250, 158, wax))) : lids) +
          at(250, 139, plank(0) + plank(33) + plank(66) +
            times(2, i => at(204 * i - 102, 0, line('M-12 0H12V99H-12Z', ink, 2, teal) +
              ring(0, 13, 4, '#ffc772') + ring(0, 87, 4, '#ffc772'))) +
            line('M-130 99H130V113H-130Z', ink, 2, '#8b4e2e')) +
          (!s ? pop(line('M234 145V130A16 16 0 0 1 266 130V145', ink, 8) +
            line('M222 142H278V182H222Z', ink, 3, '#efae4a') + hint(250, 162))
            : s === 1 ? hint(250, 99) : pop(
              line('M172 166H328V220H172Z', ink, 2, ivory) +
              label(250, 203, t('شمع', 'Wax'), 32, ink) +
              sparkle(141, 80) + sparkle(351, 97, .8)))
      }
    },
    film: {
      words: [
        ['لفّ زر التلفزيون عشان تطلع حلقات الشيخ يوسف.', 'Turn the TV dial to find Sheikh Yusuf’s interviews.'],
        ['أربع حلقات مع سيف مرزوق الشملان سنة ١٩٦٦، بحسب فهرس العايلة.', 'The family index lists four episodes with Saif Marzouq Al-Shamlan in 1966.']
      ],
      paint(s, t) {
        const tube = `<rect x="70" y="78" width="279" height="148" rx="38" fill="${s ? '#dbe2cc' : '#24423e'}" stroke="${ink}" stroke-width="7"/>`
        return shade(250, 262, 215, 14) +
          line('M147 268l14 -35M379 268l-12 -35M177 13l65 54 93 -56', ink, 6) +
          ring(177, 13, 6, teal) + ring(335, 11, 6, teal) +
          `<rect x="39" y="52" width="422" height="199" rx="23" stroke="${ink}" stroke-width="4" fill="#8e4e2f"/>
          <rect x="50" y="62" width="400" height="177" rx="16" stroke="#ffc981" stroke-width="3" fill="#c78244"/>` +
          tube + (s ? pop(label(210, 130, t('١٩٦٦', '1966'), 36) +
            times(4, i => at(132 + i * 52, 175, ring(0, 0, 21, teal) +
              label(0, 7, t('١٢٣٤'[i], String(i + 1)), 22, ivory)))) :
            line('M93 154H325', '#e4edcc', 3)) +
          times(15, i => line(`M91 ${92 + 8 * i}H328`, '#ffffff21', 1.6)) +
          at(404, 123, ring(0, 0, 42, '#874124', ink, 2) + ticks(16, 32, 38, ivory) +
            ring(0, 0, 28, ink, '#d7a452', 3) +
            `<g class="${s ? 'moment-dial' : ''}">${line('M0 17V-19', ivory, 6)}</g>`) +
          times(5, i => line(`M377 ${177 + i * 9}h54`, '#663f27', 4)) +
          (s ? sparkle(91, 86) : hint(404, 123))
      }
    },
    coffee: {
      words: [
        ['صبّ القهوة لضيوف الديوان. اضغط على الدلّة.', 'Tap the dallah to pour coffee for the Diwan guests.'],
        ['في تغطية غبقة ديوان القناعات، خصّت القبس الشباب بالذِّكر.', 'Al-Qabas drew attention to younger guests at the family Ramadan gathering.']
      ],
      paint(s, t) {
        const pot = line('M-27 -45Q-125 -80 -52 34Q-79 -40 -26 -29', ink, 3, '#d2903c') +
          line('M19 -37C71 -32 90 -66 100 -81Q95 4 27 15', ink, 3, '#d59539') +
          line('M-28 -48Q-40 -28 -23 -16C-5 2 -88 48 -45 78Q0 95 45 78C88 48 5 2 23 -16Q40 -28 28 -48Z', ink, 3, '#e8a747') +
          line('M-28 -48H28M-20 -13H20M-55 61Q0 80 55 61M-52 71Q0 87 52 71', '#85401a', 4) +
          line('M-40 -49Q-32 -69 0 -84Q32 -69 40 -49Z', ink, 3, '#f9c870') +
          ring(0, -87, 7, brass, ink) +
          line('M-27 -55L-11 -68M-27 50Q-26 32 -17 24M-14 -35L-12 -27', '#fff2be', 6) +
          times(5, i => at(-40 + 20 * i, 48 - 0.01 * (i * 20 - 40) ** 2,
            line('M0 -8L7 0L0 8L-7 0Z', '#92451b', 2, '#fbe3a5')))
        const cup = full => line('M-38 0L-24 48Q0 57 24 48L38 0Z', ink, 2.5, ivory) +
          line('M-33 12Q0 22 33 12M-27 34Q0 45 27 34', teal, 5) +
          `<ellipse rx="38" ry="8" fill="${full ? '#844819' : '#e5c995'}" stroke="${ink}" stroke-width="2"/>`
        return windowView() + shade(260, 239, 188, 12) +
          at(152, 145, s ? `<g class="moment-tilt">${pot}</g>` : pot) + at(386, 170, cup(false), 'scale(.83)') +
          at(279, 193, cup(s)) +
          (s ? `<g class="moment-pour">${line('M280 146Q299 158 283 191', '#9c5d1d', 6)}${line('M281 146Q296 158 283 191', '#f3b04e', 2)}</g>` +
            pop(sparkle(242, 177)) : hint(150, 135))
      }
    }
  }
  // Rebuild from just the chapter, language and step. No timers or hidden input.
  window.moments = {
    length(key) {
      return Object.hasOwn(scenes, key) ? scenes[key].words.length - 1 : 0
    },
    render(key, lang, step = 0) {
      if (!Object.hasOwn(scenes, key)) return ''
      const {words, paint} = scenes[key]
      const ar = lang !== 'en'
      const t = (a, e) => ar ? a : e
      const s = Math.max(0, Math.min(Number.isInteger(step) ? step : 0, words.length - 1))
      const done = s === words.length - 1
      const text = t(...words[s])
      const picture = `<svg class="moment-art" viewBox="0 0 500 288" aria-hidden="true" focusable="false"
        stroke-linejoin="round" stroke-linecap="round" xmlns="http://www.w3.org/2000/svg">
        <rect width="500" height="288" fill="#fae6be"/>${paint(s,t)}</svg>`
      const body = picture + `<span class="moment-prompt">${text}</span>`
      return `<div class="moment" dir="${t('rtl','ltr')}" lang="${t('ar','en')}">${done ?
        `<div class="moment-result" role="status">${body}</div>` :
        `<button type="button" data-act="advance" class="moment-stage">${body}</button>`}</div>`
    }
  }
})()
