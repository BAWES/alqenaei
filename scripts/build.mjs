import {bind} from './bind.mjs'
import {records,saveEdition,visitorEdition} from './edition.mjs'
import {validateTree} from './tree.mjs'
import {readFileSync, mkdirSync, writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {readArchive,gedcom} from './archive.mjs'
import {loadAudio,digest} from './audio.mjs'
const source=path=>readFileSync(path,'utf8').replace(/\r\n/g,'\n')
const uri=path=>'data:'+({'webp':'image/webp','woff2':'font/woff2','svg':'image/svg+xml'}[path.split('.').at(-1)])+';base64,'+readFileSync('assets/'+path).toString('base64')
const reviewed=JSON.parse(source('data/reviewed.json'))
for(const file of ['history','lineages','catalog','guide','narration','book','tree']){
  if(reviewed[file]!==digest(readFileSync('data/'+file+'.json')))throw new Error('Review the changes in '+file+' before building. See AGENTS.md.')
}
const {history,catalog}=visitorEdition(readArchive())
const tree=JSON.parse(source('data/tree.json'))
validateTree(tree,history,catalog)
const book=JSON.parse(source('data/book.json'))
const audio=loadAudio(history)
const {guide,tracks}=audio
const files=bind(book,audio)
const art=book.flatMap(c=>c.scenes.map(s=>'.art-'+s.id+'{background-image:asset('+s.art+'.webp)}')).join('\n')
const safe=x=>JSON.stringify(x).replaceAll('<','\\u003c')
const sheets=['app/book.css','app/notebook.css','app/moments.css','app/lineage.css','app/gather.css','app/shelves.css'].map(source).concat(art).join('\n')
const pictures=new Set()
function styles(offline){
 return sheets.replace(/asset\(([\w.-]+)\)/g,(_,file)=>{
   if(offline||file.endsWith('.woff2'))return 'url('+uri(file)+')'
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
   'window.TREE_DATA='+safe(tree),
   'window.PUBLIC_GED='+safe(gedcom(history.people)),
   'window.GUIDE='+safe(guide),
   'window.TRACKS='+safe(tracks),
   offline?'window.INLINE_AUDIO='+safe(Object.fromEntries([...files].map(([name,raw])=>[name,'data:audio/mpeg;base64,'+raw.toString('base64')]))):'',
   source('app/notebook.js'),
   'window.publicRecords='+records.toString(),
   'window.BOOK='+safe(book),
   source('app/moments.js'),
   source('app/miniatures.js'),
   source('app/lineage.js'),
   source('app/gather.js'),
   source('app/shelves.js'),
   source('app/seals.js'),
   source('app/story.js'),
   source('app/book.js')
 ].join(';\n')
 if(/<\/script/i.test(script))throw new Error('Unexpected end tag')
 const hash=createHash('sha256').update(script).digest('base64')
 return source('app/index.html').replace('{{SHARE}}',offline?'':source('app/share.html')).replace('{{CSS}}',()=>styles(offline)).replace('{{SHA}}',hash)
   .replace('{{LICENSE}}',()=>['readex-pro','aref-ruqaa','fraunces'].map(f=>source('assets/'+f+'.txt')).join('\n')).replace('{{JS}}',()=>script)
}
mkdirSync('dist/pictures',{recursive:true})
mkdirSync('dist/narration',{recursive:true})
const shareAssets=['alqenaei-share.jpg','favicon.ico','apple-touch-icon.png']
for(const file of shareAssets)writeFileSync('dist/'+file,readFileSync('assets/'+file))
for(const [name,bytes] of files)writeFileSync('dist/narration/'+name,bytes)
writeFileSync('dist/index.html',page(false))
writeFileSync('dist/history.ged',gedcom(history.people))
const recordings=[...files.keys()].map(k=>'narration/'+k)
saveEdition(publicData,recordings.concat([...pictures],shareAssets))
console.log('Built museum with',files.size,'complete story tracks')
if(process.argv.includes('--offline')){
 mkdirSync('offline',{recursive:true})
 writeFileSync('offline/AlQenaei-Storybook.html',page(true))
 console.log('Saved offline/AlQenaei-Storybook.html with embedded audio')
}
