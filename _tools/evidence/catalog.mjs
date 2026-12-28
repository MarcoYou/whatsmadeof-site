// Read the public cards through the exact same resolver as the web UI.
import {readFileSync} from 'node:fs'
import {itemCatalog} from '../../assets/sage/desk/item-catalog.js'
import {profiles,refs,firms} from '../../assets/sage/desk/item-evidence.js'
import idx from '../../assets/sage/supply/index.js'
import {families,membership} from '../../assets/sage/desk/families.js'
import {keys} from '../mac-studio.mjs'
const directory={...idx.companies,...firms}
const cards=[]
for(const slug of Object.keys(idx.products)){
 const file=readFileSync(new URL('../../assets/sage/supply/pages/'+slug+'.js',import.meta.url),'utf8')
 const {page}=JSON.parse(file.slice(file.indexOf('=')+1).trim().replace(/;$/,''))
 for(const [key,node] of Object.entries(page.nodes)){
  const {models,makers}=itemCatalog({slug,key,page,companyName:id=>directory[id]?.[0]})
  const profile=profiles[slug+'/'+key]
  const citations=[...profile?.items||[],...profile?.documents||[]].map(x=>({...x,url:refs[x.ref]}))
  cards.push({slug,key,models,makers,citations,spec:node.spec||'',edges:node.edges})
 }
}
console.log(JSON.stringify({cards,keys,families:families.map(({id,name,roots})=>({id,name,roots,drawings:[...membership.get(id)]}))}))
