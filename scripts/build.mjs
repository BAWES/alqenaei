import {saveEdition} from './edition.mjs'
import {readFileSync, mkdirSync, writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {readArchive, gedcom} from './archive.mjs'
const source = path => readFileSync(path,'utf8').replace(/\r\n/g,'\n')
const uri = path => 'data:'+({'webp':'image/webp','woff':'font/woff','svg':'image/svg+xml'}[path.split('.').at(-1)])+';base64,'+readFileSync('assets/'+path).toString('base64')
const reviewed=JSON.parse(source('data/reviewed.json'))
for(const file of ['history','lineages','catalog']){
  const digest=createHash('sha256').update(readFileSync('data/'+file+'.json')).digest('hex')
  if(reviewed[file]!==digest)throw new Error('Review the changes in '+file+' before building. See AGENTS.md.')
}
const {history,catalog}=readArchive()
const safe = x => JSON.stringify(x).replaceAll('<','\\u003c')
const css=['app/style.css','app/notebook.css'].map(source).join('\n').replace(/asset\(([\w.-]+)\)/g,(_,file)=>'url('+uri(file)+')')
const script = [
  'window.HISTORY_DATA='+safe(history),
  'window.CATALOG='+safe(catalog),
  'window.PUBLIC_GED='+safe(gedcom(history.people)),
  source('app/notebook.js'),
  source('app/main.js')
].join(';\n')
if (/<\/script/i.test(script)) throw new Error('Unexpected end tag')
const hash=createHash('sha256').update(script).digest('base64')
const html = source('app/index.html').replace('{{CSS}}',()=>css).replace('{{SHA}}',hash)
 .replace('{{LICENSE}}',()=>source('assets/OFL.txt')).replace('{{JS}}',()=>script)
mkdirSync('dist',{recursive:true})
writeFileSync('dist/index.html',html)
writeFileSync('dist/history.ged',gedcom(history.people))
saveEdition({history,catalog})
console.log('Built offline edition',Buffer.byteLength(html),'bytes')
