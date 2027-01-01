// Archived classic pages keep their own controls, labels, details and hit targets.
// Substitute the same vector print used by Sage, only on an exact part match.
// Redrawn pages use their current assembled thumbnail until the print is ready.
import {bounds,exteriorRows,outlines} from './desk/drawing.js?v=plates1'

export async function archiveArt(slug,api) {
  if(!/^[a-z0-9-]+$/.test(slug)||!globalThis.DecompressionStream)return
  const response=await fetch(new URL('./models/'+slug+'.json?v=plates1',import.meta.url))
  if(!response.ok)return
  const file=await response.json()
  const bytes=file.gzip&&Uint8Array.from(atob(file.gzip),c=>c.charCodeAt(0))
  const art=bytes?await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json():file
  const {LAYERS}=api
  const svg=document.getElementById('fig')
  const targets=LAYERS.flatMap((layer,i)=>layer.subs.map((sub,j)=>({key:'L'+i+'-'+j,i,j,group:sub.g})))
  const exploded=art.frames[0],closed=exteriorRows(art),keys=new Set(targets.map(t=>t.key))
  if(!svg||exploded.length!==keys.size||new Set(exploded.map(r=>r[0])).size!==keys.size||
    [...closed,...exploded].some(([id])=>!keys.has(id)))return
  // Older diagrams may have paint servers with the same local IDs.
  const ns=s=>s.replace(/\bid="([^"]+)"/g,'id="study-$1"').replace(/(url\(#|href="#)/g,'$1study-')
  const shapes=outlines(art.shapes).map(ns)
  const inner=rows=>rows.map(([,index,x,y])=>'<g transform="translate('+x+' '+y+')">'+shapes[index]+'</g>').join('')
  const def=document.createElementNS(svg.namespaceURI,'defs')
  def.innerHTML=ns(art.defs||'')
  svg.prepend(def)
  // The legacy annotation layer uses 720-unit coordinates. Scale the artwork
  // rather than changing text metrics or the positions of controls.
  const scale=490/bounds(closed,.01)[2]
  const lookup=new Map(targets.map(t=>[t.key,t]))
  const stack=document.getElementById('stack')
  // A part can be painted both behind and in front of another layer.
  // Preserve source row order, even when the same key occurs twice.
  let shown,fragments
  api.installProjection(({ex,sel})=>{
    const rows=ex?exploded:closed
    if(shown!==rows){
      const used=new Set()
      fragments=rows.map(row=>{
        const [key,index,x,y]=row,{i,j,group}=lookup.get(key)
        const wrap=document.createElementNS(svg.namespaceURI,'g')
        wrap.setAttribute('class','layer')
        const g=used.has(key)?group.cloneNode(false):group
        if(g!==group){
          for(const type of ['click','mouseenter','mouseleave'])g.addEventListener(type,event=>{
            event.stopPropagation()
            group.dispatchEvent(new MouseEvent(type))
          })
        }
        used.add(key)
        g.innerHTML='<g transform="scale('+scale+')">'+shapes[index]+'</g>'
        wrap.append(g)
        return {i,j,g,wrap,x,y}
      })
      stack.replaceChildren(...fragments.map(f=>f.wrap))
      LAYERS.forEach((layer,i)=>{layer.g.fragments=fragments.filter(f=>f.i===i).map(f=>f.g)})
      shown=rows
    }
    const extra=sel?(LAYERS[sel-1].subs.length-1)*32+12:0
    const layout=fragments.map(({i,j,g,wrap,x,y},n)=>{
      wrap.classList.toggle('on',i+1===sel)
      const up=sel===i+1?32*j:sel&&sel<i+1?extra:0
      g.style.transform='translate('+x*scale+'px,'+(y*scale-up)+'px)'
      const row=rows[n].slice()
      row[3]-=up/scale
      return row
    })
    svg.setAttribute('viewBox',bounds(layout,.082).map(v=>v*scale).join(' '))
    svg.dataset.art=slug
  })
  return (vector,i)=>{
    const rows=exploded.filter(([id])=>id.startsWith('L'+i+'-'))
    vector.innerHTML=inner(rows)
    vector.setAttribute('viewBox',bounds(rows,.04).join(' '))
  }
}
