// A part ID is local to a product. Retain only the two IDs and resolve
// the current name, diagram link and sector from the public catalogue.
import {movedPart} from './moved.js?v=depth1'
const key='wmo-favorites-v1'
let temporary
export function favorites(products,signal,changed){
 const entries=new Map()
 for(const [slug,[title,sector,nodes]] of Object.entries(products)){
  for(const [id,name] of nodes)entries.set(slug+'/'+id,{slug,id,title,sector,name:id==='root'?title:name})
 }
 function stored(){
  let values=temporary
  if(!values)try{values=JSON.parse(localStorage.getItem(key))}catch{}
  return [...new Set((Array.isArray(values)?values:[]).filter(v=>typeof v==='string').map(movedPart))]
 }
 function read(){
  return new Set(stored().filter(v=>entries.has(v)))
 }
 let saved=read()
 const sync=()=>{saved=read();changed()}
 window.addEventListener('storage',e=>{if(!e.key||e.key===key)sync()},{signal})
 window.addEventListener('pageshow',e=>{if(e.persisted)sync()},{signal})
 function toggle(value){
  if(!entries.has(value))return
  saved=read()
  if(saved.has(value))saved.delete(value)
  else saved.add(value)
  // Changing a visible star must not erase archived favourites.
  const all=[...stored().filter(v=>!entries.has(v)),...saved]
  try{
   localStorage.setItem(key,JSON.stringify(all))
   temporary=null
  }catch{temporary=all}
  changed()
  return !temporary
 }
 return {
  toggle,has:k=>saved.has(k),count:()=>saved.size,
  list:()=>[...saved].reverse().map(k=>entries.get(k))
 }
}
