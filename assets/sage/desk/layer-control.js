// The face of the button describes the current drawing. The accessible name
// and tooltip also tell the user what the next click will do.
const sequence=['assembled','partial','exploded']
export const layerName={assembled:'외관',partial:'반분해',exploded:'분해'}
export const nextLayer=mode=>sequence[(sequence.indexOf(mode)+1)%sequence.length]
export const gapFor=mode=>mode==='exploded'?1:mode==='partial'?.5:0

// All three plates use the same silhouette. Each left half ends at x=12.
// The contrasting keyline remains visible against the night surface.
const diamonds=[5.8,10.6,15.4].reverse()
function icon(mode){
 const half=mode==='partial',ink='var(--layer-ink, #151917)',paper='var(--layer-paper, #fff)'
 // One outer stroke for contrast in dark mode. Plate edges stay dark,
 // including inside the white (fully exploded) icon.
 const rim='<path d="M12 1L22 5.8 17 8.2 22 10.6 17 13 22 15.4 12 20.2 2 15.4 7 13 2 10.6 7 8.2 2 5.8Z" fill="none" stroke="var(--layer-rim, none)" stroke-width="3.2"/>'
 return '<svg aria-hidden="true" focusable="false" viewBox="0 -1 24 24" width="26" height="26" stroke-linejoin="round">'+
  rim+diamonds.map(y=>{
   const points='M2 '+y+'l10 -4.8 10 4.8 -10 4.8Z'
   return '<path d="'+points+'" fill="'+(mode==='assembled'?ink:paper)+'" stroke="'+ink+'" stroke-width="1.45"/>'+
    (half?'<path d="M2 '+y+'l10 -4.8v9.6Z" fill="'+ink+'"/>':'')+
    (mode!=='exploded'&&y!==15.4?'<path d="M2 '+y+'l10 4.8'+(half?'':' 10 -4.8')+'" fill="none" stroke="var(--layer-seam, #fff)" stroke-width="1.25"/>':'')
  }).join('')+'</svg>'
}
export function showLayer(button,mode){
 if(button.dataset.mode===mode)return
 const next=nextLayer(mode)
 const name='현재 '+layerName[mode]+', '+layerName[next]+(next==='assembled'?'으로':'로')+' 전환'
 button.dataset.mode=mode
 button.setAttribute('aria-label',name)
 button.title=name
 button.innerHTML=icon(mode)
}

// Hit zones measured from the tip of the stacked 124 m vehicle.
export function stackBand(t){
 return t<.085?'L7':t<.235?'L6':t<.377?'L5':t<.434?'L4':
  t<.478?'L3':t<.665?'L2':t<.925?'L1':'L0'
}
