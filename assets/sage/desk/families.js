// The archive remains complete. Only validated downward references expand
// the POC. Sharing a material, a supplier or a part family is not containment.
import db from './hierarchy-data.js?v=line1'
import {profiles} from './item-evidence.js?v=phone27'

export const phone='electronics-phone'
export const handsets=profiles[phone+'/root'].items
export const families=[
 {id:'tesla',name:'테슬라 전기차',caption:'모델 Y · 모델 S',roots:['automotive-tesla-model-y','automotive-tesla-model-s']},
 {id:'starship',name:'스타십',caption:'SpaceX',roots:['space-starship']},
 {id:'spark',name:'DGX 스파크',caption:'NVIDIA',roots:['ai-dgx-spark']},
 {id:'studio',name:'맥 스튜디오',caption:'Apple',roots:['ai-mac-studio']},
 {id:'lng',name:'LNG 운반선',caption:'모스형 · 멤브레인형',roots:['lng-carrier','lng-membrane']},
 {id:'phone',name:'스마트폰',caption:'갤럭시 · 아이폰',roots:[phone]}
]
// The first two steps of the path above a drawing: the line of products and the product in it.
export const lines=[
 {name:'전기차',products:[['automotive-tesla-model-y','모델 Y'],['automotive-tesla-model-s','모델 S']]},
 {name:'우주 발사체',products:[['space-starship','스타십']]},
 {name:'개인용 AI 컴퓨터',products:[['ai-dgx-spark','DGX 스파크'],['ai-mac-studio','맥 스튜디오']]},
 {name:'LNG 운반선',products:[['lng-carrier','모스형'],['lng-membrane','멤브레인형']]},
 {name:'스마트폰',products:handsets.map(m=>[phone,m.name,m.id])}
]
export const roots=new Set(families.flatMap(f=>f.roots))
const edges=new Map()
for(const [slug,,child] of db.references){
 if(!edges.has(slug))edges.set(slug,new Set())
 edges.get(slug).add(child)
}
export const membership=new Map()
for(const f of families){
 const reachable=new Set(f.roots)
 for(const slug of reachable)for(const child of edges.get(slug)||[])reachable.add(child)
 membership.set(f.id,reachable)
}
export const drawings=new Set([...roots,...[...membership.values()].flatMap(s=>[...s])])
export const inFamily=(slug,id)=>!id||membership.get(id)?.has(slug)
export const modelFor=id=>handsets.find(m=>m.id===id)
export function preferredPhone(){
 try{return modelFor(sessionStorage.getItem('wmo-phone'))?.id||handsets[0].id}
 catch{return handsets[0].id}
}
export const pickProducts=(all,ids=drawings)=>Object.fromEntries([...ids].map(slug=>[slug,all[slug]]))

export function sceneScope(views,places){
 const pins={}
 const scenes={}
 for(const [id,[name,points]] of Object.entries(views)){
  const keep=points.filter(([key])=>{
   const place=places[key]
   if(!place)return false
   const targets=place[3].split(' ').filter(slug=>drawings.has(slug))
   if(!targets.length||place[4]&&targets[0]!==place[3])return false
   pins[key]=[...place]
   pins[key][3]=targets.join(' ')
   return true
  })
  if(keep.length)scenes[id]=[name,keep]
 }
 return {views:scenes,places:pins}
}
