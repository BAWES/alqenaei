import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const read = name=>JSON.parse(readFileSync('data/'+name+'.json','utf8'))
const fields=(obj,allowed)=>{
  for(const key of Object.keys(obj)) assert(allowed.split(' ').includes(key),'Unapproved field: '+key)
}
const allowedHosts = new Set(['alqenaei.net','www.aljarida.com','ich.unesco.org','www.youtube.com','www.albayan.ae','www.darulkutub.co','www.kazima.org','www.alanba.com.kw','www.kuna.net.kw','www.ybeaward.com','kuwaittimes.com','www.annaharkw.com','www.zakathouse.org.kw','www.torathona.org'])
const safe=text=>{
  assert(typeof text==='string'&&text.trim())
  assert(!/[<>\u0000-\u001f\u202a-\u202e\u2066-\u2069]|@|https?:|(?:[0-9٠-٩][\s-]?){8}/i.test(text),'Check text for contact data or markup')
}
const pair=x=>{fields(x,'ar en');safe(x.ar);safe(x.en)}
const url=x=>{
  const u=new URL(x)
  assert(u.protocol==='https:'&&allowedHosts.has(u.hostname)&&!u.port&&!u.username&&!u.password&&!/[@<>]/.test(decodeURIComponent(x)), 'Source outside reviewed hosts')
}
const unique=arr=>{
  const ids=new Set()
  for(const {id} of arr){
    assert(/^[a-z0-9-]+$/.test(id)&&!ids.has(id),'Duplicate or invalid ID '+id)
    ids.add(id)
  }
  return ids
}
export function validate({history:h,catalog:c}){
  fields(h,'people places sources events');fields(c,'branches collections')
  const branches=unique(c.branches), src=unique(h.sources), places=unique(h.places)
  unique(h.events);unique(c.collections);unique(h.people)
  const people=new Map(h.people.map(p=>[p.id,p]))
  const refs=list=>assert(Array.isArray(list)&&list.length&&list.every(id=>src.has(id)),'Missing source')
  for(const r of h.sources){fields(r,'id title url');url(r.url);pair(r.title)}
  const seen=new Set()
  function visit(p,path=new Set()){
    assert(p,'Missing parent')
    if(seen.has(p))return
    assert(!path.has(p),'Cycle in parentage')
    path.add(p)
    for(const role of ['mother','father'])if(role in p)visit(people.get(p[role]),path)
    path.delete(p);seen.add(p)
  }
  for(const p of h.people){
    fields(p,'id name years bio sources mother father branch')
    assert(!p.mother||p.mother!==p.father)
    pair(p.name);pair(p.bio);safe(p.years);refs(p.sources);visit(p)
    if(p.branch)assert(branches.has(p.branch))
  }
  for(const p of h.places){
    fields(p,'id name lat lon sources description')
    pair(p.name);pair(p.description);refs(p.sources)
    assert(p.lon>34&&p.lon<78&&p.lat>13&&p.lat<36)
    for(const n of [p.lat,p.lon])assert(Number.isFinite(n)&&Number(n.toFixed(2))===n,'Use approximate places')
  }
  let year=0
  for(const e of h.events){
    fields(e,'id year date title text topic people places sources locator evidence')
    assert(Number.isInteger(e.year)&&e.year>=year);year=e.year
    assert(['heritage','women','education','community','trade'].includes(e.topic))
    assert(['document','account','report'].includes(e.evidence))
    for(const k of ['date','locator','title','text'])pair(e[k])
    refs(e.sources);assert(e.people.every(id=>people.has(id))&&e.places.every(id=>places.has(id)))
  }
  for(const b of c.branches){
    fields(b,'id name url charts');pair(b.name);url(b.url)
    b.charts.forEach((r,i)=>{fields(r,'n url');assert.equal(i+1,r.n);url(r.url);assert(r.url.startsWith('https://alqenaei.net/wp-content/'))})
  }
  for(const c1 of c.collections){
    fields(c1,'id title description url items')
    pair(c1.title);pair(c1.description);url(c1.url)
    for(const r of c1.items){fields(r,'title url');pair(r.title);url(r.url)}
  }
  return {history:h,catalog:c}
}
export function readArchive(){
  const history=read('history'), catalog=read('catalog'), extra=read('lineages')
  fields(extra,'people sources parents')
  history.people.push(...extra.people)
  history.sources.push(...extra.sources)
  for(const row of extra.parents||[]){
    fields(row,'child father mother sources')
    const p=history.people.find(x=>x.id===row.child)
    for(const key of ['father','mother'])if(row[key]){
      assert(!p[key]||p[key]===row[key]);p[key]=row[key]
    }
    assert(row.sources.length)
    p.sources=[...new Set([...p.sources,...row.sources])]
  }
  return validate({history,catalog})
}

// GEDCOM 7 interchange. Each known parent set gets a FAM. No marriage,
// life dates, sex or missing partners inferred from a family name.
export function gedcom(people){
  const lines=['0 HEAD','1 GEDC','2 VERS 7.0','1 SOUR AlQenaei']
  const groups=new Map()
  const pointer=id=>'@I'+(people.findIndex(x=>x.id===id)+1)+'@'
  const family=p=>[p.father,p.mother].join('.')
  for(const p of people){
    if(!p.father&&!p.mother)continue
    const k=family(p)
    if(!groups.has(k))groups.set(k,{n:'@F'+(groups.size+1)+'@',father:p.father,mother:p.mother,kids:[]})
    groups.get(k).kids.push(p)
  }
  for(const p of people){
    lines.push('0 '+pointer(p.id)+' INDI','1 NAME '+p.name.ar,'1 NAME '+p.name.en,'1 REFN '+p.id,'1 NOTE '+p.bio.ar)
    if(groups.has(family(p)))lines.push('1 FAMC '+groups.get(family(p)).n)
    for(const g of groups.values())if([g.father,g.mother].includes(p.id))lines.push('1 FAMS '+g.n)
  }
  for(const g of groups.values()){
    lines.push('0 '+g.n+' FAM')
    if(g.father)lines.push('1 HUSB '+pointer(g.father))
    if(g.mother)lines.push('1 WIFE '+pointer(g.mother))
    g.kids.forEach(p=>lines.push('1 CHIL '+pointer(p.id)))
  }
  return [...lines,'0 TRLR',''].join('\n')
}
