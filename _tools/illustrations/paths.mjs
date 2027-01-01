// The depth projector traces contours on a 1/100 unit grid. Preserve that
// grid exactly, but let gzip reuse short edge steps across repeated parts.
// Each closed contour has its own absolute origin, so errors cannot add up
// across separate traces. IDs, paint, fill rule and node bounds are unchanged.
const short=v=>String(v/100).replace(/^(-?)0\./,'$1.')
function relative(_,points){
 const path=points.split('L').map(p=>p.split(' ').map(v=>Math.round(Number(v)*100)))
 let [x,y]=path[0],s='M'+short(x)+' '+short(y),line=false
 for(let i=1;i<path.length;i++){
  const [a,b]=path[i],dx=a-x,dy=b-y
  if(!dx)s+='v'+short(dy)
  else if(!dy)s+='h'+short(dx)
  else s+=(line?' ':'l')+short(dx)+' '+short(dy)
  line=Boolean(dx&&dy);x=a;y=b
 }
 return s+'Z'
}
export function compact(s){
 return s.replace(/M([-\d. L]+)Z/g,relative)
}
