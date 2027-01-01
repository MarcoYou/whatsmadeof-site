// Small-scale projection passes. Keep the interactive meshes and the
// part-selection geometry independent of the printed line weights.
import assert from 'node:assert/strict'

const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const gradient=(id,stops,x=1,y=0)=>`<linearGradient id="${id}" x2="${x}" y2="${y}">`+
 stops.map(([at,c])=>`<stop offset="${at}" stop-color="${c}"/>`).join('')+'</linearGradient>'
const rect=(x,y,w,h,color,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" ${extra}/>`

// Same axonometric bases as enclosures.mjs. Print each visible face in
// its own coordinates so the surface grain follows its physical plane.
function block(x,y,z,w,d,h,[left,right,top],front='',end='',lid=''){
 const u=Math.sqrt(.75)
 const plane=(axis,a,b,W,H,color,ink)=>{
  const matrix=axis+' '+(a-b)*u+' '+((a+b)/2-z-h)
  return `<g transform="matrix(${matrix})">`+
   rect(0,0,W,H,color,'stroke="#293341" stroke-opacity=".76" stroke-width=".8"')+ink+'</g>'
 }
 return plane(u+' .5 0 1',x,y+d,w,h,left,front)+
        plane(-u+' .5 0 1',x+w,y,d,h,right,end)+
        plane(u+' .5 '+(-u)+' .5',x,y,w,d,top,lid)
}

// Edge-on bands stay in contact. Magnify the section, preserving all seven
// layer ratios and the closed top copper sheet from the exterior model.
export function laminate(art){
 const stack=art.outerMesh
 assert.deepEqual(stack.map(([key])=>key),Array.from({length:7},(_,i)=>'L'+i+'-0'))
 const foil=gradient('foil',[[0,'#954d31'],[.16,'#bd6741'],[.32,'#eca884'],[.39,'#ffdbb5'],[.54,'#ce7d52'],[.78,'#99412d'],[1,'#de9066']],.88,.28)
 const defs=foil+gradient('edge',[[0,'#9a492b'],[.35,'#ffc497'],[.75,'#ab5233'],[1,'#da865b']])+
  '<pattern id="draw" patternUnits="userSpaceOnUse" width="51" height="6">'+
  '<path d="M0 .5H51 M6 4H43" stroke="#fff7e3" stroke-opacity=".16" stroke-width=".42"/>'+
  '<path d="M0 2.5H51" stroke="#88422a" stroke-opacity=".17" stroke-width=".42"/></pattern>'+
  '<pattern id="cloth" patternUnits="userSpaceOnUse" width="7" height="8">'+
  rect(0,0,7,8,'#967e57')+rect(0,1,4.8,5,'#fff2d8','rx="1.6"')+'</pattern>'
 const copper=['url(#edge)','#7f3924','url(#foil)']
 const resin=['#8b7849','#4b4336','#c59551']
 const glass=['url(#cloth)','#d8cba4','#f8ecc7']
 const layers=[copper,resin,glass,resin,glass,resin,copper],zoom=2.45
 const [width,depth]=stack[0][2].slice(5,7)
 const body=stack.map(([,,[kind,,x,y,z,w,d,h]],i)=>{
  assert.equal(kind,'b')
  const finish=i===6?rect(0,0,w,d,'url(#draw)')+
   `<path d="M0 ${d}H${w}V0" fill="none" stroke="#ffe7c2" stroke-width="1.65"/>`:''
  return block(x,y,z*zoom,w,d,h*zoom,layers[i],'','',finish)
 }).join('')
 const height=stack.reduce((v,[,,row])=>v+row[7],0)*zoom
 return {box:[-depth*Math.sqrt(.75)-11,-height-11,(width+depth)*Math.sqrt(.75)+22,(width+depth)/2+height+22],
         body:'<defs>'+defs+'</defs>'+body}
}

// The alternator and charge-air cooler are context in the diesel drawing.
// Surface their wire envelopes at the original coordinates, behind the
// yellow engine. The common skid is schematic, not an extra selectable part.
export function genset(art,project){
 const steel=['url(#sheet)','#596775','url(#cap)']
 const frame=['#424f5a','#2f3b47','#7c8d98']
 const defs=gradient('sheet',[[0,'#d6dee0'],[.55,'#8c9caa'],[1,'#66798a']],0,1)+
  gradient('cap',[[0,'#92a4b1'],[.44,'#f9faf9'],[.74,'#d5dee4'],[1,'#a1b2bd']],.87,.27)
 const panel=(w,h)=>rect(2,2,w-4,h-4,'none','stroke="#eaf2f5" stroke-width=".8"')+
  [5,w-5].map(x=>[5,h-5].map(y=>`<circle cx="${x}" cy="${y}" r="1.25" fill="#394854"/>`).join('')).join('')
 const slots=repeat(8,i=>rect(11+12*i,13,8,61,'#425363','rx="1.3"')+
  rect(12+12*i,14,2,60,'#b1c1c9'))
 const fins=rect(4,5,82,106,'#324453')+repeat(26,i=>rect(5,7+i*4,80,1.4,'#93a4b1'))+
  repeat(5,i=>rect(6+19*i,6,2,104,'#b2bec6'))
 const place=s=>'<g transform="translate(360 600)">'+s+'</g>'
 const base=block(-116,3,-14,424,96,12,frame,
   repeat(12,i=>rect(7+i*35,3,23,5,'#202b34','rx="2"')))+
   block(-112,6,-2,114,90,2,steel)+block(293,6,-2,10,90,26,frame)
 const generator=block(-112,6,0,114,90,86,steel,panel(114,86)+slots,'',panel(114,90))+
   block(-64,28,86,40,46,18,steel,'','',panel(40,46))
 const cooler=block(296,6,24,6,90,116,steel,'',fins+panel(90,116))
 const print=project(art,(key,ink)=>{
  if(key==='L0-0')return place(base+generator)
  if(key==='L7-1')return place(cooler)
  return ink
 })
 return {box:[163,445,473,385],body:'<defs>'+defs+'</defs>'+print.body}
}

// The tank has two halves with the module between. Keep the open side
// transparent and ink the cut edges, waterline and deck railing separately.
export function reactor(art,project){
 const defs=gradient('pool',[[0,'#81c7da'],[.6,'#438da7'],[1,'#215475']],.12,1)
 const print=project(art,(key,ink)=>{
  if(key==='L0-1'){
   return ink.replace(/fill="rgba\(92,152,204,([\d.]+)\)"/g,(_,a)=>
    Number(a)===.3?'fill="#71c6d8a6"':`fill="url(#pool)" opacity="${Math.min(.65,+a*2.25)}"`)
    .replaceAll('stroke="#4f86c4" stroke-width="0.8"','stroke="#275770" stroke-width="3.2"')
    .replaceAll('stroke-opacity="0.5"','stroke-opacity="0.88"').replaceAll('stroke-opacity="0.6"','stroke-opacity="0.9"')
  }
  if(key==='L7-3')return ink.replaceAll('stroke-width="1.95"','stroke-width="3.7"')
   .replaceAll('stroke-width="1.15"','stroke-width="2.5"').replaceAll('#a38e46','#dc9825')
  return ink
 })
 return {box:print.box,body:'<defs>'+defs+'</defs><g style="filter:contrast(1.45) brightness(.94)">'+print.body+'</g>'}
}
