import {createHash} from 'node:crypto'
import {readFileSync, writeFileSync} from 'node:fs'

// Only the visitor edition is bound into the book and its downloads.
// Leave the archival inputs untouched for maintainers.
export function visitorEdition({history,catalog}){
  const withoutNotes=({sources,locator,...record})=>({...record,sources:[]})
  const titleOnly=({title})=>({title:Object.fromEntries(
    Object.entries(title).map(([lang,text])=>[lang,text.split(' · ')[0]])
  )})
  return {
    history:{sources:[],people:history.people.map(withoutNotes),
      events:history.events.map(withoutNotes),places:history.places.map(withoutNotes)},
    catalog:{
      branches:catalog.branches.map(({id,name})=>({id,name,charts:[]})),
      collections:catalog.collections.map(({id,title,items})=>({id,title,items:items.map(i=>['diwan','places','documents'].includes(id)?titleOnly(i):{title:i.title})}))
    }
  }
}

// Structured public finding aid for readers, search indexes and future migrations.
// Relationship references are the child's evidence set. Check individual locators.
export function* records({history, catalog,guide}){
  for(const [type, rows] of Object.entries({
    source:history.sources, person:history.people, event:history.events,
    place:history.places, branch:catalog.branches, collection:catalog.collections
  })){
    for(const record of rows)yield {type,...record}
  }
  if(guide)for(const [id,text] of Object.entries(guide))yield {type:'narration',id,text}
  for(const p of history.people){
    for(const role of ['mother','father']){
      if(p[role])yield {
        type:'parent',id:p.id+'-'+role,role,child:p.id,parent:p[role],profileSources:p.sources
      }
    }
  }
}

export function saveEdition(publicData,audioFiles=[]){
  const jsonl=[...records(publicData)].map(row=>JSON.stringify(row)).join('\n')+'\n'
  writeFileSync('dist/records.jsonl',jsonl)
  writeFileSync('dist/alqenaei.json',JSON.stringify(publicData,null,2))
  const files=['index.html','history.ged','alqenaei.json','records.jsonl',...audioFiles]
  const checksums=files.map(file=>{
    const bytes=readFileSync('dist/'+file)
    return createHash('sha256').update(bytes).digest('hex')+'  '+file
  })
  writeFileSync('dist/SHA256SUMS',checksums.join('\n')+'\n')
}
