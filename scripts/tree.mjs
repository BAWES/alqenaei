import assert from 'node:assert/strict'

// Validate the JSON before embedding it. Do not echo unreviewed text in build logs.
function fields(value, keys) {
  assert(value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype,
    'Expected a plain tree object')
  if (keys) assert(Object.keys(value).length === keys.length && keys.every(k => Object.hasOwn(value, k)),
    'Unexpected or missing tree field')
}

const arabic = /^(?:[\p{Script_Extensions=Arabic}&&[\p{L}\p{M}]]|[ "\(\)\-])+$/v
const latin = /^(?:[\p{Script=Latin}&&\p{L}]|[\u0300-\u036f ʿʾ‘’'"\(\).,–—\-])+$/v
const reserved = /(?:^|[^\p{L}])(?:contact|phone|mobile|email|address|whatsapp|private|notes?|password|https?|www|هاتف|جوال|موبايل|واتساب|عنوان|ايميل|بريد|ملاحظات|ملاحظة|خاص)(?:$|[^\p{L}])/iu

function label(text, alphabet) {
  assert(typeof text === 'string' && text.length <= 200 && text === text.trim() &&
    alphabet.test(text) && /\p{Lo}|\p{Lu}|\p{Ll}/u.test(text), 'Invalid name or transliteration')
  const plain = text.normalize('NFD').replace(/[\p{M}ـ]/gu, '')
  assert(!reserved.test(plain) && !/[a-z]\.[a-z]{2}/i.test(plain),
    'Check tree label for contact information or notes')
}

function checkParents(graph) {
  // Process roots before their children. This also handles very long chains
  // without making validation depend on the JavaScript call stack.
  const pending = new Map(), roles = new Map(), children = new Map(), ready = []
  for (const [id, person] of graph) {
    let count = 0
    for (const role of ['father', 'mother']) {
      const parent = person[role]
      if (!parent) continue
      assert(graph.has(parent), 'Missing tree parent')
      assert(!roles.has(parent) || roles.get(parent) === role, 'Conflicting parent roles')
      assert(graph.get(parent).sex !== (role === 'father' ? 'F' : 'M'), 'Inconsistent parent flag')
      roles.set(parent, role)
      if (!children.has(parent)) children.set(parent, [])
      children.get(parent).push(id)
      count++
    }
    pending.set(id, count)
    if (!count) ready.push(id)
  }
  for (const id of ready) {
    for (const child of children.get(id) ?? []) {
      pending.set(child, pending.get(child) - 1)
      if (!pending.get(child)) ready.push(child)
    }
  }
  assert(ready.length === graph.size, 'Cycle in tree parentage')
}

export function validateTree(tree, history, catalog) {
  fields(tree, ['names', 'branches', 'matches', 'couples', 'aliases', 'extra'])
  const {names, branches, matches, couples, aliases, extra} = tree
  fields(names)
  fields(matches)
  fields(aliases)
  assert(Array.isArray(extra) && extra.length === 1, 'Expected the additional branch')
  fields(extra[0], ['id', 'name'])
  assert(extra[0].id === 'bin-sayyab', 'Unknown additional branch')
  fields(extra[0].name, ['ar', 'en'])
  label(extra[0].name.ar, arabic)
  label(extra[0].name.en, latin)
  const keys = [...catalog.branches.map(b => b.id), extra[0].id, 'unplaced']
  assert(keys.length === 21 && new Set(keys).size === keys.length, 'Unexpected tree branch index')
  fields(branches, keys)
  for (const [ar, en] of Object.entries(names)) {
    label(ar, arabic)
    label(en, latin)
  }

  const rows = new Map(), used = new Set()
  const positive = id => Number.isSafeInteger(id) && id > 0
  function useName(name) {
    assert(typeof name === 'string' && Object.hasOwn(names, name), 'Missing tree transliteration')
    used.add(name)
  }
  for (const branch of Object.values(branches)) {
    assert(Array.isArray(branch), 'Expected an array of tree rows')
    for (const row of branch) {
      assert(Array.isArray(row) && row.length >= 3 && row.length <= 5, 'Invalid tree row')
      const [id, name, flags, father = 0, mother = 0] = row
      assert(positive(id) && !rows.has(id), 'Duplicate or invalid tree ID')
      if (name !== '') useName(name)
      assert(typeof flags === 'string' && /^[MFU][qfm]{0,3}$/.test(flags) &&
        new Set(flags).size === flags.length, 'Invalid tree flags')
      assert((father === 0 || positive(father)) && (mother === 0 || positive(mother)), 'Invalid parent ID')
      assert((father || !flags.includes('f')) && (mother || !flags.includes('m')), 'Flag without a parent')
      rows.set(id, {name, sex: flags[0], father, mother})
    }
  }

  function checkKey(key) {
    const id = Number(key)
    assert(String(id) === key && rows.has(id), 'Invalid tree reference')
    return id
  }
  for (const [key, list] of Object.entries(aliases)) {
    const {name} = rows.get(checkKey(key))
    assert(Array.isArray(list) && list.length && !list.includes(name) &&
      new Set(list).size === list.length, 'Invalid or repeated alias')
    for (const alias of list) useName(alias)
  }
  assert(used.size === Object.keys(names).length, 'Unused name in tree dictionary')

  // Keep numeric tree IDs distinct from historical string IDs. A confirmed
  // match unifies the nodes for both conflict checks and cross-dataset cycles.
  const graph = new Map()
  for (const {id, father, mother} of history.people) {
    assert(typeof id === 'string' && id && !graph.has(id), 'Duplicate or invalid history ID')
    graph.set(id, {father, mother})
  }
  const matched = new Set()
  for (const [key, id] of Object.entries(matches)) {
    checkKey(key)
    assert(graph.has(id) && !matched.has(id), 'Missing or repeated history match')
    matched.add(id)
  }
  const identity = id => matches[id] ?? id
  for (const [id, row] of rows) {
    const child = identity(id)
    const parents = graph.get(child) ?? {}
    parents.sex = row.sex
    for (const role of ['father', 'mother']) {
      const ref = row[role]
      if (!ref) continue
      assert(rows.has(ref), 'Missing tree parent')
      const parent = identity(ref)
      assert(parent !== child, 'Self parent')
      assert(!parents[role] || parents[role] === parent, 'Conflicting historical parent')
      parents[role] = parent
    }
    graph.set(child, parents)
  }
  checkParents(graph)

  assert(Array.isArray(couples), 'Invalid spouse list')
  const seen = new Set()
  for (const pair of couples) {
    assert(Array.isArray(pair) && (pair.length === 2 || (pair.length === 3 && pair[2] === 1)),
      'Invalid spouse row')
    const [a, b] = pair
    assert(rows.has(a) && rows.has(b) && a !== b, 'Missing or self spouse')
    for (const [person, spouse] of [[a, b], [b, a]]) {
      const {father, mother} = graph.get(identity(person))
      assert(identity(spouse) !== father && identity(spouse) !== mother, 'Spouse recorded as parent')
    }
    const key = a < b ? a + ':' + b : b + ':' + a
    assert(!seen.has(key), 'Duplicate spouse pair')
    seen.add(key)
  }
  return tree
}
