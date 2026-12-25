import {test} from 'node:test'
import assert from 'node:assert/strict'
import {validate,readArchive,gedcom} from '../scripts/archive.mjs'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'

test('the complete 19-branch link inventory is unique and ordered',()=>{
 const {catalog}=readArchive()
 assert.equal(catalog.branches.length,19)
 const targets=catalog.branches.flatMap(b=>b.charts.map(c=>c.url))
 assert.equal(new Set(targets).size,97)
 assert.equal(targets.length,97)
 assert.equal(targets.filter(x=>x.endsWith('.gif')).length,94)
})
test('historical mothers, named sisters and uncertain houses remain distinguishable',()=>{
 const {history}=readArchive()
 const lookup=id=>history.people.find(p=>p.id===id)
 assert.equal(lookup('l-salha').mother,'l-maryam-waqf')
 assert.equal(lookup('l-moudhi').mother,'l-latifa-mutawa')
 assert.equal(lookup('badr-khaled').mother,'l-munira-badr')
 assert.equal(lookup('faisal').mother,'fatima-badr')
 assert.equal(lookup('qasim').mother,'fatima')
 assert.equal(lookup('l-hessa').father,'l-muhammad-house')
 assert.equal(lookup('l-sharifa').father,'l-muhammad-house')
 assert(!history.events.find(x=>x.id==='house').people.includes('l-muhammad-house'))
 assert(history.events.find(x=>x.id==='sisters').people.includes('l-sharifa'))
})
test('rejects contact fields, personal IDs, markup, cycles and dangling references',()=>{
 for(const change of [
   h=>h.people[0].phone='private',
   h=>h.people[0].bio.ar+=' ١٢٣٤٥٦٧٨',
   h=>h.people[0].bio.en+=' <div>',
   h=>h.people[0].name.en+=' x@example.invalid',
   h=>h.people[0].father=h.people[0].id,
   h=>h.events[0].people.push('unknown'),
   h=>h.sources[0].url='https://invalid.example/',
   h=>h.places[0].lat=29.36983,
   h=>h.people[0].sources=[]
 ]){
   const data=readArchive()
   change(data.history)
   assert.throws(()=>validate(data))
 }
})
test('interchange contains only resolved historical family pointers',()=>{
 const {history}=readArchive()
 const raw=gedcom(history.people)
 const ids=[...raw.matchAll(/^0 (@\w+@)/gm)].map(m=>m[1])
 assert.equal(ids.length,new Set(ids).size)
 assert.equal(ids.filter(x=>x.startsWith('@I')).length,history.people.length)
 for(const m of raw.matchAll(/^1 \w+ (@\w+@)/gm))assert(ids.includes(m[1]))
 assert(raw.includes('1 WIFE ')&&raw.endsWith('0 TRLR\n'))
 assert(!raw.includes('1 MARR')&&!raw.includes('1 BIRT'))
})
test('publication requires reviewed data file digests',()=>{
 for(const file of ['history','lineages','catalog','guide','narration','book','tree']){
   const content=readFileSync('data/'+file+'.json')
   const actual=createHash('sha256').update(content).digest('hex')
   const approvals=JSON.parse(readFileSync('data/reviewed.json','utf8'))
   assert.equal(actual,approvals[file],'Review changed records and provenance in '+file)
 }
})
