import {saveEdition} from './edition.mjs'
import {readFileSync, mkdirSync, writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {readArchive,gedcom} from './archive.mjs'
import {loadAudio,digest} from './audio.mjs'
const source=path=>readFileSync(path,'utf8').replace(/\r\n/g,'\n')
const uri=path=>'data:'+({'webp':'image/webp','woff':'font/woff','svg':'image/svg+xml'}[path.split('.').at(-1)])+';base64,'+readFileSync('assets/'+path).toString('base64')
const reviewed=JSON.parse(source('data/reviewed.json'))
for(const file of ['history','lineages','catalog','guide','narration']){
  if(reviewed[file]!==digest(readFileSync('data/'+file+'.json')))throw new Error('Review the changes in '+file+' before building. See AGENTS.md.')
}
const {history,catalog}=readArchive()
const {guide,tracks,files}=loadAudio(history)
const safe=x=>JSON.stringify(x).replaceAll('<','\\u003c')
const sheets=['app/style.css','app/notebook.css','app/museum.css','app/riwaya.css','app/cabinet.css'].map(source).join('\n')
const pictures=new Set()
function styles(offline){
 return sheets.replace(/asset\(([\w.-]+)\)/g,(_,file)=>{
   if(offline||file.endsWith('.woff'))return 'url('+uri(file)+')'
   const name='pictures/'+file
   const bytes=readFileSync('assets/'+file)
   pictures.add(name)
   writeFileSync('dist/'+name,bytes)
   return 'url('+name+'?v='+digest(bytes).slice(0,12)+')'
 })
}
const publicData={history,catalog,guide}
function page(offline){
 const script=[
   'window.HISTORY_DATA='+safe(history),
   'window.CATALOG='+safe(catalog),
   'window.PUBLIC_GED='+safe(gedcom(history.people)),
   'window.GUIDE='+safe(guide),
   'window.TRACKS='+safe(tracks),
   offline?'window.INLINE_AUDIO='+safe(Object.fromEntries([...files].map(([name,raw])=>[name,'data:audio/mpeg;base64,'+raw.toString('base64')]))):'',
   source('app/notebook.js'),
   source('app/audio.js'),
   source('app/seals.js'),
   source('app/cabinet.js'),
   source('app/main.js')
 ].join(';\n')
 if(/<\/script/i.test(script))throw new Error('Unexpected end tag')
 const hash=createHash('sha256').update(script).digest('base64')
 return source('app/index.html').replace('{{CSS}}',()=>styles(offline)).replace('{{SHA}}',hash)
   .replace('{{LICENSE}}',()=>source('assets/OFL.txt')).replace('{{JS}}',()=>script)
}
mkdirSync('dist/pictures',{recursive:true})
mkdirSync('dist/narration',{recursive:true})
for(const [name,bytes] of files)writeFileSync('dist/narration/'+name,bytes)
writeFileSync('dist/index.html',page(false))
writeFileSync('dist/history.ged',gedcom(history.people))
const recordings=[...files.keys()].map(k=>'narration/'+k)
saveEdition(publicData,recordings.concat([...pictures]))
console.log('Built museum with',files.size,'on-demand recordings')
if(process.argv.includes('--offline')){
 mkdirSync('offline',{recursive:true})
 writeFileSync('offline/AlQenaei-Museum.html',page(true))
 console.log('Saved offline/AlQenaei-Museum.html with embedded audio')
}
