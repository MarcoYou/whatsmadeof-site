// Compile cited card data separately from actual supply relationships.
// node _tools/evidence/build.mjs [--check]
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import index from '../../assets/sage/supply/index.js'
import {keys} from '../mac-studio.mjs'
const read=file=>JSON.parse(readFileSync(new URL(file,import.meta.url),'utf8'))
const {claims:records,documents:sheets,companies}=read('observations.json')
// A source about one small part stays in the record but does not describe the bundle.
const [claims,documents]=[records,sheets].map(list=>list.filter(x=>!x.bundled))
const markets=read('../../assets/sage/desk/company-markets.json').companies
const supplementary=read('companies.json')
const extraMarkets={}
for(const [id,[company]] of Object.entries(companies)){
 if(supplementary[company])extraMarkets[id]=supplementary[company]
}
Object.assign(markets,extraMarkets)
// Country prioritisation is a tie breaker. An identified installed model
// must always be ranked ahead of an unrelated regional alternative.
const rank={official:0,teardown:1,example:2}
const order=x=>(rank[x.basis]*10)+({KR:0,US:1}[markets[x.firm]?.country]??2)
claims.sort((a,b)=>order(a)-order(b))
for(const {slug,market,production,source,url,note,scope} of read('regions.json')){
 const region=({KR:'한국',US:'미국'})[market]||'생산지'
 documents.push({path:slug+'/root',url,source:region+' · '+source,reason:note,scope})
}
// These specifications describe marketed models, not part-level fitment.
for(const phone of read('phones.json')){
 assert(phone.series && /^[a-z0-9-]+$/.test(phone.variant))
 const path='electronics-phone/root'
 claims.push({...phone,path,basis:'official',model:phone.name})
 documents.push({...phone.layout,path,variant:phone.variant,scope:'structure'})
}
const mac=read('mac-studio.json')
const source='Apple · Mac Studio (2026) 공식 분해도와 부품표'
const add=(key,model,spec,reason,url=mac.sources.macparts,caption=source,firm='')=>{
 claims.push({path:'ai-mac-studio/'+key,firm,model,spec,reason,url,source:caption,basis:'official'})
}
add('root','M5 Max','36 GB · SSD 512 GB · '+mac.identifier,'2026년 기본 구성입니다. '+mac.orderPattern+'의 xx는 지역에 따라 달라집니다.',mac.sources.applekr,'Apple · Mac Studio (2026) 사양',mac.companyID)
documents.push({path:'ai-mac-studio/root',url:mac.sources.apman,source:'Apple · Mac Studio 식별하기',reason:'모델 식별자 '+mac.identifier+' · 주문번호 '+mac.orderPattern,scope:'official'})
for(const {no,number,spec} of mac.parts){
 // An entry that holds several parts keeps their order numbers in the database only.
 if(mac.parts.filter(p=>keys[p.no]===keys[no]).length>1)continue
 add(keys[no],number,'서비스 부품 번호 · '+number,'분해도 '+no+'번 · '+spec+'. Apple의 정비용 주문번호이며 부품표에는 만든 회사가 적혀 있지 않습니다.')
}
documents.push({path:'ai-mac-studio/'+keys[40],url:mac.battery.source,source:'Apple · 배터리 교체 지침',reason:'동전형 전지 '+mac.battery.model+'. '+mac.battery.scope,scope:'structure'},
 {path:'ai-mac-studio/L6-3',url:mac.sources.teardown,source:'ChargerLAB · Mac Studio (M5 Max) 분해',reason:'기사에 따르면 금속 방열 덮개 아래에 프로세서와 메모리가 함께 있습니다.',scope:'structure'},
 {path:'ai-mac-studio/L6-4',url:mac.sources.specs,source:'Apple · Mac Studio (2026) 사양',reason:'32코어 GPU 구성의 메모리 대역폭은 초당 460GB, 40코어 GPU 구성은 초당 614GB입니다.',scope:'spec'},
 {path:'ai-mac-studio/L6-1',url:mac.sources.macssd,source:'Apple · SSD 모듈 교체 지침',reason:'512GB, 1TB, 2TB 구성은 모듈 한 장, 그보다 큰 구성은 두 장을 씁니다.',scope:'structure'},
 {path:'ai-mac-studio/L6-4',url:mac.sources.n3p,source:'Counterpoint · M5 Pro 칩 분해 분석',reason:'같은 세대의 M5 Pro에서 LPDDR5X-9600 메모리를 확인했습니다. M5 Max를 분석한 자료는 아닙니다.',scope:'spec'},
 {path:'ai-mac-studio/L1-7',url:mac.sources.macfan,source:'Apple · 팬 교체 지침',reason:'팬은 방열 모듈에 나사 3개로 고정됩니다.',scope:'structure'},
 {path:'ai-mac-studio/L1-7',url:mac.sources.teardown,source:'ChargerLAB · Mac Studio (M5 Max) 분해',reason:'한 몸체에 임펠러가 둘 있고 위아래 양쪽에 흡입구가 있습니다.',scope:'structure'},
 {path:'ai-mac-studio/L1-6',url:mac.sources.specs,source:'Apple · Mac Studio (2026) 사양',reason:'방열 모듈의 시트와 섀시는 재생 알루미늄, 받침은 재생 구리입니다.',scope:'spec'})
for(const g of mac.groups){
 documents.push({path:'ai-mac-studio/'+g.key,url:mac.sources.macparts,source,reason:'분해도 위치 '+g.numbers.join(', ')+'번을 기능별로 묶었습니다.',scope:'structure'})
}
const lookup={},firms={},aliases={}
for(const [id,[name,ko]] of Object.entries(companies)){
 assert(!index.companies[id]&&ko&&name)
 firms[id]=[name,'']
 aliases[id]={original:name,stockCode:'',ko,aliases:[name,ko]}
}
const seen=new Set(),refs=[],profiles={}
for(const {path,source,url,reason,scope,basis,model,firm,spec,series,variant} of [...claims,...documents]){
 const [slug,key]=path.split('/')
 assert(index.products[slug]?.[2].some(row=>row[0]===key),path)
 assert.equal(new URL(url).protocol,'https:',path+' '+url)
 assert(reason?.trim()&&source?.trim())
 const profile=profiles[path]??={items:[],documents:[]}
 if(!Object.hasOwn(lookup,url)){lookup[url]=refs.length;refs.push(url)}
 const note={source,ref:lookup[url],reason}
 if(scope){profile.documents.push({...note,scope,variant});continue}
 assert(['example','teardown','official'].includes(basis))
 assert(!firm||index.companies[firm]||firms[firm],path+' '+firm)
 assert(model?spec&&model.trim():firm,path)
 const id=JSON.stringify([path,firm,model])
 assert(!seen.has(id),'duplicate '+id);seen.add(id)
 const entry={firm,basis,...note}
 if(model){
  const ship=/^lng-(carrier|membrane|samsung-174k)\/root$/.test(path)
  Object.assign(entry,{id:'source-'+firm+'-'+model.toLowerCase().replace(/\s+/g,'-'),short:model,name:model,spec})
  if(ship)entry.vessel=true
  if(series)Object.assign(entry,{series,id:variant})
 }
 profile.items.push(entry)
}
const text='// Generated by _tools/evidence/build.mjs from reviewed observations.\n'+Object.entries({profiles,refs,firms,aliases,extraMarkets}).map(([k,v])=>'export const '+k+'='+JSON.stringify(v)+'\n').join('')
const dest=new URL('../../assets/sage/desk/item-evidence.js',import.meta.url)
if(process.argv.includes('--check'))assert.equal(readFileSync(dest,'utf8')===text,true,'stale evidence')
else writeFileSync(dest,text)
console.log('Evidence',claims.length,'claims',documents.length,'supporting documents',refs.length,'URLs')
