// Only add an entry here when a product explicitly needs a different
// opening view. Visit history is temporary and never changes these defaults.
const overrides=Object.freeze({})

export function viewDefaults(slug,{art,stages=false}={}){
 const [open,closed]=art?.frames||[]
 // Legacy Starship and HBM have dedicated renderers rather than frame data.
 const movable=!stages&&(!open||open.length!==closed.length||open.some((row,i)=>
  row[2]!==closed[i][2]||row[3]!==closed[i][3]))
 const custom=Object.hasOwn(overrides,slug)?overrides[slug]:null
 return {
  movable,
  mode:movable?(custom?.mode||'assembled'):'assembled',
  drag:movable&&custom?.drag==='rotate'?'rotate':'fixed'
 }
}
