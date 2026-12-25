import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const read=name=>JSON.parse(readFileSync('data/'+name+'.json','utf8'))
export const digest=data=>createHash('sha256').update(data).digest('hex')

export function loadAudio(history){
 const guide=read('guide'),tracks=read('narration')
 const ids=history.events.map(e=>e.id).sort()
 assert.deepEqual(Object.keys(guide).sort(),ids)
 assert.deepEqual(Object.keys(tracks).sort(),ids)
 const files=new Map()
 for(const id of ids){
   assert.deepEqual(Object.keys(guide[id]).sort(),['ar','en'])
   assert.deepEqual(Object.keys(tracks[id]).sort(),['ar','en'])
   for(const lang of ['ar','en']){
     const text=guide[id][lang]
     assert(typeof text==='string'&&text.length>=40&&text.length<=450)
     assert(!/[<>@\u0000-\u001f\u202a-\u202e\u2066-\u2069]|https?:|(?:[0-9٠-٩][\s-]?){8}/i.test(text))
     const filename=id+'-'+lang+'.mp3'
     const {duration,marks,sha256,script}=tracks[id][lang]
     assert.deepEqual(Object.keys(tracks[id][lang]).sort(),['duration','marks','script','sha256'])
     assert.equal(digest(text),script,'New recording needed for '+filename)
     assert(typeof duration==='number'&&duration>2&&duration<60)
     assert(marks.length===0||marks.length===text.trim().split(/\s+/).length)
     assert(marks.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=Math.round(duration*100)+15&&(!i||marks[i-1]<=n)))
     const raw=readFileSync('assets/narration/'+filename)
     assert.equal(digest(raw),sha256,'Audio mismatch for '+filename)
     assert.equal(raw.toString('ascii',0,3),'ID3')
     files.set(filename,raw)
   }
 }
 return {guide,tracks,files}
}
