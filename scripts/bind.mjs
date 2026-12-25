import assert from 'node:assert/strict'
import {digest} from './audio.mjs'

// One continuous, seekable CBR track per story. Source MP3s and their provider
// metadata remain intact in assets/narration. No transcoding or external service.
const frameTime=1152/44100
function frames(raw) {
  assert.equal(raw.toString('ascii',0,3),'ID3')
  const first=10+raw.subarray(6,10).reduce((total,v)=>total*128+v,0)
  assert.equal(raw.toString('ascii',first+21,first+25),'Info')
  const start=first+417
  let end=start,count=0
  while(end<raw.length){
    // MPEG-1 layer III, 128 kbit/s, 44.1 kHz, mono. Reject other encodings.
    assert.equal(raw.readUInt16BE(end),0xfffb)
    assert.equal(raw[end+2]&0xfd,0x90)
    assert.equal(raw[end+3]>>6,3)
    end+=417+((raw[end+2]>>1)&1)
    count++
  }
  assert.equal(end,raw.length)
  assert.equal(count,raw.readUInt32BE(first+29))
  return {bytes:raw.subarray(start),count}
}
// Empty granules give the player space to pause for a hands-on activity.
// The following scene begins on an independent MP3 frame.
const silence=Buffer.alloc(418)
silence.set([0xff,0xfb,0x92,0xc4])
export function bind(book,{guide,tracks,files}) {
  assert.deepEqual(book.flatMap(c=>c.scenes.map(s=>s.id)).sort(),Object.keys(guide).sort())
  assert.equal(new Set(book.map(c=>c.key)).size,8)
  const audio=new Map()
  for(const chapter of book){
    assert(chapter.scenes.some(s=>s.id===chapter.after))
    chapter.audio={}
    for(const lang of ['ar','en']){
      let count=0,pause=0
      const parts=[],starts=[]
      for(const scene of chapter.scenes){
        const {id}=scene,track=tracks[id][lang]
        const media=frames(files.get(id+'-'+lang+'.mp3'))
        assert(Math.abs(media.count*frameTime-track.duration)<.15,id)
        assert.equal(scene.ar.length,scene.en.length)
        assert(scene[lang].every(n=>Number.isInteger(n)&&n>0))
        assert.equal(scene[lang].reduce((a,b)=>a+b),track.marks.length,id)
        assert.equal(track.marks.length,guide[id][lang].trim().split(/\s+/).length)
        starts.push(count*frameTime)
        parts.push(media.bytes)
        count+=media.count
        if(id===chapter.after){
          pause=count*frameTime
          if(scene!==chapter.scenes.at(-1)){
            parts.push(...Array(36).fill(silence))
            count+=36
          }
        }
      }
      const bytes=Buffer.concat(parts)
      const file=chapter.key+'-'+lang+'-'+digest(bytes).slice(0,12)+'.mp3'
      audio.set(file,bytes)
      chapter.audio[lang]={file,starts,pause,duration:count*frameTime}
    }
  }
  return audio
}
