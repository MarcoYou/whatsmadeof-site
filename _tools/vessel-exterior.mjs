// Complete vessel exteriors. The original two frames teach the structure of
// one hold. Project the same Z-up geometry for the fixed and rotating views.
// Shapes are illustrative, not specifications for a particular yard or hull.
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {bounds} from '../assets/sage/desk/drawing.js'

const navy='#263d52',dark='#243241',rail='#e1e6ea',white='#f2f1e9',glass='#355363',steel='#8a9daa',grey='#a6b1ba'
const red='#b64632',orange='#fc5727',blue='#39728b',ochre='#d4a449'
const round=v=>Math.round(v*100)/100
const tone=(hex,m)=>'#'+hex.slice(1).match(/../g).map(c=>Math.min(255,Math.round(parseInt(c,16)*m)).toString(16).padStart(2,'0')).join('')
const circle=(x,y,z,r,d=r,n=28)=>Array.from({length:n},(_,i)=>{
 const a=i*Math.PI*2/n
 return [x+r*Math.cos(a),y+d*Math.sin(a),z]
})
const twice=fn=>{fn(-1);fn(1)}

export function vessel(slug,art){
 const moss=slug==='lng-carrier',container=slug==='port-ship'
 const first=art.shapes.findIndex(s=>s.startsWith('<g data-vessel='))
 if(first>=0)art.shapes.length=first
 let shapes=[],ink=[],X=[],Y=[]
 const project=([x,y,z])=>{
  const u=round((x-y)*Math.sqrt(.75)),v=round(.5*(x+y)-z)
  X.push(u);Y.push(v)
  return u+','+v
 }
 const draw=(color,points,stroke='#263343',width=.17)=>{
  ink.push(`<polygon points="${points.map(project).join(' ')}" fill="${color}" stroke="${stroke}" stroke-width="${width}" stroke-opacity=".66"/>`)
 }
 const polygon=(color,points,edge=true)=>{
  shapes.push(['p',color,...points.flat().map(round)])
  draw(color,points,edge?'#263343':color,edge ? .17 : .11)
 }
 function wire(c,r,...points){
  shapes.push(['l',c,r,...points.flat().map(round)])
  ink.push(`<polyline points="${points.map(project).join(' ')}" stroke="${c}" stroke-width="${r*2}" fill="none" stroke-linecap="round"/>`)
 }
 // Centers in plan, z at the base.
 function box(c,x,y,z,w,d,h){
  shapes.push(['b',c,...[x-w/2,y-d/2,z,w,d,h].map(round)])
  const a=x-w/2,b=x+w/2,l=y-d/2,r=y+d/2,t=z+h
  const edge=Math.min(w,d,h)>.75?.16:.07
  draw(tone(c,.77),[[b,l,z],[b,r,z],[b,r,t],[b,l,t]],dark,edge)
  draw(tone(c,.88),[[a,r,z],[b,r,z],[b,r,t],[a,r,t]],dark,edge)
  draw(tone(c,1.04),[[a,l,t],[b,l,t],[b,r,t],[a,r,t]],dark,edge)
 }
 function tube(c,x,y,z,r,h,d=r){
  shapes.push(['c',c,...[x,y,z,r,d,h].map(round)])
  const a=circle(x,y,z,r,d),b=circle(x,y,z+h,r,d)
  for(let i=0;i<28;i++){
   const j=(i+1)%28,t=(i+.5)*Math.PI/14
   if(Math.sin(t)+Math.cos(t)>0){
    const shade=tone(c,.72+.16*Math.sin(t))
    draw(shade,[a[i],a[j],b[j],b[i]],shade,.12)
   }
  }
  draw(c,b,dark,.17)
 }
 function pipeRail(x,from,to,z){
  for(let y=from;y<=to;y+=3.5)wire(steel,.12,[x,y,z],[x,y,z+1.5])
  for(const h of [.73,1.5])wire(h>1?rail:grey,.12,[x,from,z+h],[x,to,z+h])
 }
 // Longitudinal hull sections taper to the transom and the bulbous bow.
 const sections=[[-147,17],[-144,20],[-138,22.6],[-128,23.5],[-106,24],
   [86,24],[98,23.6],[109,22.5],[120,19.8],[130,15.7],[139,10.4],[145,5.4],[150,.22]]
 const hullColor=container?'#24475f':moss?'#2e475a':'#9c382d'
 const deck=container?'#788896':moss?'#64918a':'#a36652'
 function frame(z,beam,end){
  return sections.map(([y,x])=>[beam*x,y*end,z])
 }
 const rings=[frame(-13,.60,.89),frame(-11.6,.83,.936),frame(-8,.96,.966),frame(-1,1,.982),frame(0,1,.983),frame(12.8,1,1),frame(13.5,1,1)]
 const stripe=[tone(red,.82),red,'#bf4939','#e3dace',hullColor,navy]
 const plan=row=>row.concat(row.slice().reverse().map(([x,y,z])=>[-x,y,z]))
 // Underwater forefoot and rudder.
 box(navy,0,-136,-13,1,10,13)
 tube(red,0,138,-11,4,6,12)
 polygon(tone(red,.72),plan(rings[0]))
 rings.slice(1).forEach((rim,i)=>{
  const old=plan(rings[i]),now=plan(rim)
  for(let j=0;j<old.length;j++){
   const k=(j+1)%old.length,dx=now[k][0]-now[j][0],dy=now[k][1]-now[j][1]
   const side=dy-dx
   const face=[old[j],old[k],now[k],now[j]]
   const c=tone(stripe[i],.87-.12*dx/Math.hypot(dx,dy))
   if(side>0)polygon(c,face,false)
   else shapes.push(['p',c,...face.flat().map(round)])
  }
 })
 polygon(deck,plan(rings.at(-1)))
 for(const y of [-127,-77,7,94,114]){
  const width=y===114?21.3:y===-127?23.6:24
  for(let i=0;i<6;i++)wire(rail,.105,[width+.06,y,1+i*.64],[width+.06,y+.64,1+i*.64])
 }
 for(const y of [-121,-112,-106,-99,-92,93,98,103]){
  const x=y< -110?23.6:y>97?23.5:24
  box(dark,x,y,9.7,.28,1.55,.85)
 }
 wire(rail,.25,...sections.map(([x,w])=>[w,x,13.58]))
 pipeRail(-23.2,-130,96,13.5)
 // Aft deck equipment, funnel and stepped white accommodation block.
 for(const x of [-15,-9,10,15])tube(steel,x,-138,13.6,1.55,1.6)
 for(const x of [-15.5,14.8]){
  box(white,x,-120,13.5,4,12,3.5)
  tube(orange,x,-119,17,2.1,2.3,4.9)
 }
 box(grey,0,-132,13.5,16,12,5)
 box(red,0,-132,18.5,12,8,12)
 box(white,0,-132,27,12.3,8.2,1.4)
 box(dark,0,-132,30.5,12.4,8.2,3.6)
 for(const x of [-3,0,3])tube(dark,x,-132,34,1.1,1.6)
 for(let l=0;l<6;l++){
  const z=13.5+3.25*l,w=29-l*.55
  box(white,0,-114,z,w,14,3.22)
  for(let j=-5;j<=5;j+=2.5)box(glass,w/2,-114+j,z+1.18,.1,1.3,1.06)
  for(let j=-10;j<=10;j+=3.5)box(glass,j,-107,z+1.18,1.35,.1,1.06)
  box(rail,0,-114,z+3.04,w+1,15,.28)
 }
 for(const x of [-16,16]){
  box(steel,x,-115,18,3,12,1.1)
  tube(orange,x,-115,19,1.64,2.6,5)
  tube(tone(orange,.84),x,-115,21.6,1.4,.62,3.8)
  for(const dy of [-4.8,4.8])wire(white,.28,[x,-115+dy,18],[x,-115+dy,23],[x*.7,-115+dy,23])
 }
 box(white,0,-112,33,47,8,1.3)
 box(white,0,-113,34.3,27,11,3.7)
 box(glass,0,-113,35.1,27.3,11.25,2.4)
 for(let x=-12;x<=12;x+=3)box(rail,x,-107.3,35,.18,.1,2.6)
 box(white,0,-113,37.6,29,12.3,.65)
 for(const x of [-9,9]){
  tube(grey,x,-114,38.2,.5,3.3)
  tube(white,x,-114,41.4,1.65,2.25)
 }
 tube(white,0,-114,38.2,.58,13)
 for(const z of [42.5,46,49]){
  box(white,0,-114,z,11,1,.46)
  tube(steel,0,-114,z+.36,.4,.9)
  box(dark,0,-114,z+1.2,6,.67,.47)
 }
 wire(steel,.17,[0,-114,50],[0,-114,55])
 for(const x of [-7,7])wire(grey,.14,[x,-114,38],[0,-114,46])

 // The cargo envelope distinguishes spherical tanks from the long,
 // chamfered trunk deck of a membrane carrier.
 const cargoStations=[-74,-23,28,79]
 const bayStation=i=>-88+i*25.8
 const colors=['#466e78','#c65e39','#388785','#d79c43','#b14335','#426687','#a4acac','#24566a']
 if(container){
  for(let i=0;i<8;i++){
   const y=bayStation(i)
   box('#445463',0,y,13.5,43,25.2,1.5)
   for(let j=0;j<7;j++){
    const x=-17.7+5.9*j
    const levels=i===7?2:i===6?3:i<2?3:4
    for(let l=0;l<levels;l++){
     const z=15+5.45*l,c=colors[(i*17+j*3+l*5+i*j)%colors.length]
     box(c,x,y,z,5.72,24.15,5.35)
     if(j===6)for(let dy=-11.5;dy<12;dy+=1.03)wire(tone(c,.64),.14,[x+2.9,y+dy,z+.3],[x+2.9,y+dy,z+4.95])
     if(l===levels-1)for(let dy=-11;dy<12;dy+=1.15)wire(tone(c,.86),.1,[x-2.36,y+dy,z+5.39],[x+2.36,y+dy,z+5.39])
    }
   }
  }
 }else if(moss){
  for(const y of cargoStations){
   tube('#758e99',0,y,13.5,21.9,3.8)
   // Curved aluminium insulation covers, meridians and servicing platforms.
   const rings=Array.from({length:13},(_,j)=>{
    const t=j*Math.PI/25
    return circle(0,y,17.3+17.1*Math.sin(t),21.25*Math.cos(t),21.25*Math.cos(t),40)
   })
   for(let j=1;j<rings.length;j++){
    const row=rings[j],prev=rings[j-1]
    for(let k=0;k<40;k++){
     const a=(k+.5)*Math.PI/20,b=j*Math.PI/25
     const value=.84+.18*Math.sin(b)+.08*Math.sin(a)*Math.cos(b)-.08*Math.cos(a)*Math.cos(b)
     const next=(k+1)%40
     const c=tone('#ecf0f1',value)
     const points=[prev[k],prev[next],row[next],row[k]]
     shapes.push(['p','#dde3e6',...points.flat().map(round)])
     if(Math.cos(b)*(Math.sin(a)+Math.cos(a))+1.24*Math.sin(b)>-.06)
      draw(c,points,c,.19)
    }
   }
   for(let i=0;i<=14;i+=2)wire('#adb9bf',.093,...rings.map(r=>r[i]))
   wire('#a4b4bb',.16,...rings[2].slice(34),...rings[2].slice(0,18))
   tube('#a5b3bc',0,y,33.8,4.55,1)
   tube(white,0,y,34.8,3.35,1.9)
   tube(steel,0,y,36.6,3.6,.35)
   box(rail,0,y,37,8,2,.4)
  }
  for(const x of [-.72,.72])wire(steel,.43,[x,-105,14],[x,-100,37.6],[x,100,37.6],[x,104,14])
 }else{
  for(const y of cargoStations){
   const ridges=[[22,13.5],[21.7,16.7],[16,22.7],[15.8,23]]
   for(let j=1;j<ridges.length;j++){
    const [w,z]=ridges[j-1],[v,h]=ridges[j]
    twice(d=>{
     polygon(d>0?'#889ca5':'#c0d0d1',[[w*d,y-24,z],[w*d,y+24,z],[v*d,y+24,h],[v*d,y-24,h]])
     polygon('#abbac1',[[-w,y+d*24,z],[w,y+d*24,z],[v,y+d*24,h],[-v,y+d*24,h]])
    })
   }
   box('#cfd7d7',0,y,22.96,31.6,48,.3)
   for(let i=-21;i<=21;i+=3.5){
    wire('#82949c',.19,[15.95,y+i,23.2],[21.82,y+i,16.72],[22.1,y+i,13.72])
    wire('#a1b1b5',.13,[-15.8,y+i,23.31],[15.8,y+i,23.31])
   }
   for(const dx of [-11,11])box('#9fabb1',dx,y,23.3,.42,48,.55)
   for(let i=-22;i<=22;i+=5)box(steel,0,y+i,23.3,9,.42,1.12)
   for(const x of [-3,-1.5,0,1.5,3])wire(x===0?red:rail,.58,[x,y-25.5,25.14],[x,y+25.5,25.14])
   tube(rail,7,y+15,23.3,3,2.1)
   tube(steel,7,y+15,25.4,2.4,.44)
   box(white,7,y+15,25.84,1,1,1.55)
  }
 }
 if(!container){
  for(let y=-96;y<=103;y+=7)box(steel,21.8,y,13.6,2,.42,2.17)
  wire(rail,.7,[21.7,-98,16.4],[21.7,103,16.4])
  for(const y of [-96,1.5,104]){
   tube(white,20.8,y,13.5,1.24,13.7)
   box(white,20.8,y+4,26.6,1.2,12,.92)
   wire(steel,.16,[20.8,y+10,26.8],[20.8,y,29.3],[20.8,y,26.8])
   wire(dark,.11,[20.8,y+9.8,26.5],[20.8,y+9.8,24.7])
  }
 }
 pipeRail(23.36,-126,96,13.5)
 // Raised forecastle and mooring gear.
 const bow=sections.slice(6).map(([y,w])=>[w,y,16.6])
 bow[0][1]=container?108:105
 const edge=plan(bow)
 for(let i=0;i<edge.length;i++){
  const a=edge[i],b=edge[(i+1)%edge.length]
  polygon(hullColor,[[a[0],a[1],13.5],[b[0],b[1],13.5],b,a],false)
 }
 polygon(deck,edge)
 for(const x of [-8,8]){
  for(const y of [114,120,127])tube(steel,x,y,16.6,1.94,1.45)
  wire(dark,.32,[x,114,18.08],[x,127,18.08],[x*.7,137,16.68])
 }
 tube(white,0,132,16.6,.45,12.7)
 wire(steel,.15,[0,117,16.7],[0,132,28.7],[0,142,16.7])
 box(rail,0,132,26.8,4,.51,.44)
 for(let i=0;i<bow.length-1;i++){
  const [x,y,z]=bow[i]
  wire(white,.16,[x,y,z],[x,y,z+1.44])
 }
 wire(rail,.17,...bow.map(([x,y,z])=>[x,y,z+1.44]))
 // The overall silhouette is a single tap target for opening a hold.
 // Its presentation key never adds a fictitious part to the source drawing.
 const key=art.frames[0][0][0]
 // Register the envelope to the center of the existing cargo section.
 // A layer transition should zoom in place rather than pan across the sheet.
 const [x,y,w,h]=bounds(art.frames[1],0)
 const min=a=>Math.min(...a),span=a=>Math.max(...a)-min(a)
 const scale=Math.max(w,h)/Math.max(span(X),span(Y))
 const dx=x+w/2-(min(X)+span(X)/2)*scale,dy=y+h/2-(min(Y)+span(Y)/2)*scale
 const i=art.shapes.push(`<g data-vessel="${slug}" transform="scale(${scale})" stroke-linejoin="round">${ink.join('')}</g>`)-1
 art.exterior=[[key,i,dx,dy,min(X)*scale-1,min(Y)*scale-1,span(X)*scale+2,span(Y)*scale+2]]
 art.outerMesh=[[key,[0,0,0],...shapes]]
 art.solidShell=true
 art.sectionName='화물창'
 assert(shapes.every(([,c,...v])=>/^#[0-9a-f]{6}$/i.test(c)&&v.every(Number.isFinite)))
 // The detail frames describe one isolated section in a different scale.
 // Keep those drawings for focus and explosion. For a transparent hull,
 // project each hold at its own station using the exterior's origin.
 art.partial=[]
 art.partialMesh=[]
 function interior(id,paint){
  shapes=[];ink=[];X=[];Y=[]
  paint()
  assert(shapes.length&&ink.length&&art.frames[0].some(([k])=>k===id),id)
  assert(shapes.every(([,c,...v])=>/^#[0-9a-f]{6}$/i.test(c)&&v.every(Number.isFinite)))
  const index=art.shapes.push(`<g transform="scale(${scale})" stroke-linejoin="round">${ink.join('')}</g>`)-1
  art.partial.push([id,index,dx,dy,min(X)*scale-1,min(Y)*scale-1,span(X)*scale+2,span(Y)*scale+2])
  art.partialMesh.push([id,[0,0,0],...shapes])
 }
 // Inboard longitudinal stringers and frames sit below the weather deck.
 // Each bay is painted aft to forward, preserving registration and picking.
 function hold(y,length){
  interior('L0-0',()=>{
   box('#627886',0,y,-10.35,38,length,1.55)
   for(const x of [-12,-6,0,6,12])box('#859ba6',x,y,-8.8,.36,length,.24)
  })
  interior('L0-1',()=>{
   twice(side=>{
    const x=side*21.15
    box(steel,x,y,-7.7,.6,length,.8)
    box(grey,x,y,12.2,.7,length,1.15)
    for(const d of [-.48,-.24,0,.24,.48])box(steel,x,y+d*length,-7.6,.47,.6,20.7)
   })
  })
 }
 if(container){
  for(let j=0;j<8;j++){
   const y=bayStation(j)
   hold(y,25.2)
   // Below-deck bays follow the hatch grid. Adjacent cargo units share
   // the same block dimensions as the stacks on the weather deck.
   interior('L1-1',()=>{
    for(let k=0;k<7;k++){
     const x=(k-3)*5.9
     for(let level=0;level<4;level++){
      const z=-8.5+5.45*level
      const c=colors[(j*3+k*5+level*7)%colors.length]
      box(c,x,y,z,5.53,23.7,5.29)
      if(k===6)for(let d=-10.8;d<=11;d+=1.2)
       wire(tone(c,.7),.095,[x+2.8,y+d,z+.23],[x+2.8,y+d,z+5.08])
     }
    }
   })
   interior('L0-2',()=>{
    twice(d=>{
     for(let k=0;k<=7;k++)box('#b9c6c7',(k-3.5)*5.9,y+d*12,-8.55,.27,.27,21.95)
    })
   })
   interior('L1-0',()=>{
    box('#647c88',0,y,13.2,42,24.8,.28)
    for(let k=-3;k<=3;k++)box('#8ba0a7',5.9*k,y,13.15,.3,24.94,.33)
   })
  }
 }else if(moss){
  for(const y of cargoStations){
   hold(y,48)
   const center=13.5,r=19.65
   interior('L1-0',()=>{
    tube('#4b6b7b',0,y,-8.55,20.3,1.1)
    for(let j=0;j<24;j++){
     const a=j*Math.PI/12
     box('#8da4a9',19.95*Math.cos(a),y+19.95*Math.sin(a),-7.48,.56,.56,center+7.48)
    }
    tube('#497583',0,y,center-.5,20.4,.75)
   })
   interior('L1-1',()=>{
    shapes.push(['s','#76a3ad',0,y,center,r])
    // Orthographic projection of a sphere in this basis is a circle.
    const [cx,cy]=project([0,y,center]).split(',').map(Number)
    const radius=round(r*Math.sqrt(1.5)),id='tank-'+(y+100)
    X.push(cx-radius,cx+radius);Y.push(cy-radius,cy+radius)
    ink.push(`<defs><radialGradient id="${id}" cx=".38" cy=".28" r=".72"><stop stop-color="#d2e2dd"/><stop offset=".58" stop-color="#76a3ad"/><stop offset="1" stop-color="#315265"/></radialGradient></defs><circle cx="${cx}" cy="${cy}" r="${radius}" fill="url(#${id})" stroke="${dark}" stroke-width=".24"/>`)
    // Keep only the facing arc of each weld in the fixed projection.
    for(const lat of [-.61,0,.61]){
     const span=Math.acos(-Math.tan(lat)/Math.SQRT2)
     const ring=circle(0,y,center+r*Math.sin(lat),r*Math.cos(lat),r*Math.cos(lat),40)
     const c=lat?'#557a84':'#425e68',w=lat ? .11 : .3
     shapes.push(['l',c,w,...[...ring,ring[0]].flat().map(round)])
     const arc=Array.from({length:33},(_,j)=>{
      const a=Math.PI/4+span*(j/16-1)
      return project([r*Math.cos(lat)*Math.cos(a),y+r*Math.cos(lat)*Math.sin(a),center+r*Math.sin(lat)])
     })
     ink.push(`<polyline points="${arc.join(' ')}" fill="none" stroke="${c}" stroke-width="${w*2}"/>`)
    }
   })
   interior('L1-2',()=>{
    tube('#8eabb1',0,y,32.83,3.24,1.93)
    tube('#355466',0,y,34.76,2.7,.72)
    for(const x of [-1.22,1.22])tube(steel,x,y,35.48,.55,1.1)
   })
  }
 }else{
  // The membrane follows the chamfered hold. The support and insulation
  // courses sit against the inner bottom, with no gaps between layers.
  for(const y of cargoStations){
   const courses=[['L0-0','#536977',.84],['L0-1','#606265',.09],['L0-2','#cfa567',.05],
    ['L1-0','#dfba73',.17],['L1-1','#8596a1',.02],['L1-2','#efcc8e',.1],['L2-0','#d1b784',.05]]
   let floor=-9.8
   for(const [id,c,h] of courses){
    interior(id,()=>box(c,0,y,floor,30.2,47.3,h))
    floor+=h
   }
   interior('L2-1',()=>{
    const cross=[[-15,floor],[15,floor],[20.8,-3.5],[20.8,15.7],[15.2,21.6],[-15.2,21.6],[-20.8,15.7],[-20.8,-3.5]]
    const rib=t=>cross.map(([x,z])=>[x,y+t,z])
    const aft=rib(-23.55),fore=rib(23.55)
    const color=['#425c69','#4e7380','#6e929c','#9bb8bc','#bed2d3','#8ea7b5','#617f8c','#506677']
    for(let j=0;j<cross.length;j++){
     const k=(j+1)%cross.length,quad=[aft[j],aft[k],fore[k],fore[j]]
     shapes.push(['p',color[j],...quad.flat().map(round)])
     const [x,z]=cross[j],[nx,nz]=cross[k]
     if(nz-z>nx-x)draw(color[j],quad)
    }
    shapes.push(['p','#688993',...aft.flat().map(round)])
    polygon('#789ca4',fore)
    for(let d=-22.5;d<23;d+=3){
     const row=rib(d)
     shapes.push(['l','#496f7f',.11,...[...row,row[0]].flat().map(round)])
     ink.push(`<polyline points="${row.slice(2,6).map(project).join(' ')}" fill="none" stroke="#557785" stroke-width=".23"/>`)
    }
    for(let z=-2;z<16;z+=3)wire('#9ab6ba',.12,[20.82,y-23.55,z],[20.82,y+23.55,z],[-20.82,y+23.55,z])
    for(let x=-12;x<=12;x+=4)wire('#89a7a9',.11,[x,y-23.55,21.63],[x,y+23.55,21.63],[x,y+23.55,floor])
   })
  }
 }
 const envelope=bounds(art.exterior,0)
 assert.deepEqual(bounds([...art.partial,...art.exterior],0),envelope,slug+' interior exceeds exterior framing')
 return art
}
function rebuild(slug){
 const file=new URL('../assets/sage/models/'+slug+'.json',import.meta.url)
 const art=JSON.parse(gunzipSync(Buffer.from(JSON.parse(readFileSync(file)).gzip,'base64')))
 vessel(slug,art)
 const doc=JSON.stringify({gzip:gzipSync(JSON.stringify(art),{level:9}).toString('base64')})
 writeFileSync(file,doc)
 console.log(slug,art.outerMesh[0].length-2,'exterior primitives',art.partialMesh.reduce((n,row)=>n+row.length-2,0),'interior primitives',doc.length,'bytes')
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 for(const s of ['lng-carrier','lng-membrane','port-ship'])rebuild(s)
