// Engraved chapter motifs. The caller supplies the metal colour and the rim.
;(() => {
  const studs = (points, r = 1.65) => points.map(([x, y]) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`
  ).join('')
  const motifs = {
    school: `
      <path d="M5 22v30q13-5 26 3 13-8 27-3V22"/>
      <path d="M31 49q-10-8-21-4V16q11-4 21 4 5-4 12-5M53 24v21q-11-4-22 4V20"/>
      <path d="M16 24q4-1 9 2m-9 6q4-1 9 2m12 4 3-8L54 6l5 3-15 24-7 5Z"/>
      <path d="m41 29 4 3M53 10l4 2"/>
      <path d="m16 45 5 1v11l-3-3-2 2Z" fill="currentColor" stroke-width="1"/> `,
    door: `
      <path d="M10 57V28Q10 14 32 5q22 9 22 23v29ZM16 57V29q0-11 16-17 16 6 16 17v28M32 13v44"/>
      <path d="M16 29h32M16 47h32M24 29v-7m16 7v-7" stroke-width="2"/>
      <path d="M26.5 38a3 3 0 1 1-6 0 3 3 0 1 1 6 0m17 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0" stroke-width="2.3"/>
      ${studs([[23.5,34],[40.5,34],[21,52],[27,52],[37,52],[43,52]])}`,
    market: `
      <path d="M32 5l4 5-4 5-4-5 4-5ZM32 15v31m-5 5h10m-17 5h24M8 16q12-4 24 2 12-6 24-2"/>
      <path d="m5 36 9-21 9 21m18 0 9-21 9 21" stroke-width="2"/>
      <path d="M4 36h20q-2 8-10 8T4 36ZM40 36h20q-2 8-10 8t-10-8Z" fill="currentColor" fill-opacity=".18"/>
      ${studs([[14,15],[50,15],[32,46]],2.5)}`,
    quarter: `
      <path d="M6 55h52M12 55l1-24-4-6h18l-4 6 1 24M13 25v-8l5-8 5 8v8M18 9V5M12 32h12M18 39v5"/>
      <path d="M24 45h16v10M30 45v-4m5 4v-4M46 55q-4-16 0-29"/>
      <path d="M46 26q-8-4-15 4m15-4q-8-12-15-6m15 6q-3-12 2-15m-2 15q5-11 13-8m-13 8q6-4 13 3m-13-3q7 1 8 10m-8-10q-6 2-8 9"/>
      ${studs([[46,30]],2)}`,
    letter: `
      <path d="m6 24 23-16q3-2 6 0l23 16v29H6ZM6 24l20 13m12 0 20-13M6 53l18-13m16 0 18 13"/>
      <path d="M21 21h22m-22 6h14" stroke-width="2"/>
      <circle cx="32" cy="37" r="6.5" fill="currentColor" fill-opacity=".18"/>
      <path d="m32 34 3 3-3 3-3-3Z" fill="currentColor" stroke="none"/>`,
    sea: `
      <path d="M5 39q20 6 54-1l-10 12H15L5 39Z" fill="currentColor" fill-opacity=".18"/>
      <path d="M30 42 25 13m-8 3 34-9M48 9Q34 20 54 33l-20 4-4-24ZM20 16Q18 26 8 34l17 3Z"/>
      <path d="M5 55q5 4 11 0 5 4 11 0 5 4 11 0 5 4 11 0 5 4 10 0" stroke-width="2.2"/>`,
    film: `
      <circle cx="19" cy="16" r="9.5"/><circle cx="40" cy="16" r="9.5"/>
      ${studs([[16,14],[22,14],[19,19],[37,14],[43,14],[40,19]],1.85)}
      <rect x="9" y="26" width="36" height="18" rx="3" fill="currentColor" fill-opacity=".12"/>
      <path d="m45 32 12-5v16l-12-5M28 44v14m0-13L15 58m13-13 13 13M16 32h9m-9 6h5" />`,
    coffee: `
      <path d="M24 20q6 12-2 20-5 7 0 15 10 4 21 0 5-8 0-15-8-8-2-20Z"/>
      <path d="M19 20h26M22 19q1-6 10-9 9 3 11 9M32 10V6"/>
      ${studs([[32,6]],2.6)}
      <path d="M25 25Q14 27 5 15q1 15 17 25M40 24c19-14 25 10 5 19M25 35h15M21 42h23" />
      <path d="m32 45 4 4-4 4-4-4Z" fill="currentColor" stroke="none"/>
      ${studs([[24,49],[40,49]])}`
  }
  window.sealIcon = key => `<svg xmlns="http://www.w3.org/2000/svg" class="seal-icon" aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">${Object.hasOwn(motifs,key) ? motifs[key] : ''}</svg>`
})()
