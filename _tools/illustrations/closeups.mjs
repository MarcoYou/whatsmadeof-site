// The main model already has the right layout. Only the selected leaf
// gets a tighter sheet. This never becomes a second selectable product.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInThisContext} from 'node:vm'
import {projector} from '../tesla-exterior.mjs'
import {partMesh} from '../../assets/sage/desk/solid-mesh.js'
import {neutral as m,grid,pi,sheet} from './geometry.mjs'
import {compact} from './paths.mjs'
import {lens} from './optics.mjs'
import {chip,leads} from './circuitry.mjs'
import {engineDetails,trainDetails} from './mechanical-details.mjs'
const zero=[0,0,0]
function put(art,id,svg,box){
 const selected=art.solo??={}
 const label='<g data-detail="'+id+'">'
 let ix=art.shapes.findIndex(s=>s.startsWith(label))
 if(ix===-1)ix=art.shapes.length
 art.shapes[ix]=label+svg+'</g>'
 const row=[id,ix,0,0,...box]
 if(art.together){
  // The depth grouper uses the former key when rebuilding this drawing.
  const originals=new Set(art.frames[0].filter(r=>r[0]===id).map(r=>r[8]))
  assert.equal(originals.size,1,id)
  row.push(...originals)
 }
 selected[id]=[row]
}
function print(art,id,rows){
 if(!globalThis.THREE)runInThisContext(readFileSync(new URL('../../vendor/three-r147.js',import.meta.url),'utf8'))
 const T=globalThis.THREE,material=new T.MeshBasicMaterial()
 const row=[id,zero,...rows],mesh=partMesh(T,row,material)
 const {bake}=projector(T,[mesh],{tones:18,edge:1.85})
 const longest=Math.max(...mesh.geometry.boundingBox.getSize(new T.Vector3()).toArray())
 const {box,body}=bake([0],Math.min(14,Math.max(4,Math.floor(1520/longest))))
 assert(body[0]&&box[2]>0&&box[3]>0,id)
 put(art,id,compact(body[0]),box)
 ;(art.soloMesh??={})[id]=row
 mesh.geometry.dispose();material.dispose()
}
function example(art,id,draw){
 const g=sheet([id]).part(0)
 draw(g)
 print(art,id,g.dst.slice(2))
}
// The original C4 patterns use almost-white dots on the green solder mask.
// In isolation they need the same physical reference, in both themes.
function substrate(a,solids){
 const original=k=>a.frames[0].filter(r=>r[0]===k).map(r=>a.shapes[r[1]]).join('')
 const pad=original('L5-2'),outline=original('L5-3'),mask=original('L5-1')
 const field=pad.replaceAll(/url\(#pt-c4[ab]\)/g,'#567a75')
 const edge=outline.replaceAll(/#[0-9a-f]{6}/gi,'#f0dfb1').replaceAll('stroke-width="0.45"','stroke-width="1.42"')
 const box=[64,413,511,254]
 put(a,'L5-2',mask+field+pad,box)
 put(a,'L5-3',mask+'<g opacity=".6">'+pad+'</g>'+edge,box)
 // The assembly cutaway removes the fourth corner. In isolation show the
 // entire mask and all four authored positions from ai-substrate.html.
 example(a,'L5-5',g=>{
  g.plate('#246266',152,140,0,304,280,3.4,3)
  for(const [x,y] of [[8.2,14.8],[64.6,11.4],[8.2,58.4],[64.6,58.4]]){
   g.disc('#1c3a3e',4*x,4*y,3.4,9,.3)
   g.rim('#cabe95',4*x,4*y,3.7,9,8,.6,24)
   g.disc('#edc38c',4*x,4*y,3.7,4.4,.6)
  }
 })
 // C05 and C03 are 30 and 36 parts respectively. The substrate cutaway
 // hides two C05s. Use both original arrays on the inspection sheet.
 example(a,'L5-4',g=>{
  for(const [n,w,origin] of [[5,3.734,-13],[6,2.24,16.3]]){
   const depth=w/2
   grid(n,6,(i,j)=>{
    const x=origin+(i-(n-1)/2)*(w+1.52),y=(j-2.5)*(depth+1.21)
    g.plate(m.steel,x,y,0,w,depth,depth,.13)
    g.plate('#d8b183',x,y,.025,w*.56,depth+.04,depth,.12)
   })
  }
 })
 // Reuse the dense source point groups during a turn, adding only the
 // reference plane behind them instead of embedding a second copy.
 const support=a.soloSupport={}
 // Take the cut corner from the mask, including its board thickness.
 const get=id=>solids.find(r=>r[0]===id).slice(2)
 const base=get('L5-1')
 a.soloMesh['L5-2']=['L5-2',zero,...base,...get('L5-2')]
 const pale=get('L5-2').map(([k,,...p])=>[k,'#7f9fa0',...p])
 const lines=get('L5-3').map(([k,,...p])=>{
  for(const axis of [0,1]){
   const c=p.filter((n,i)=>i%3===axis)
   if(Math.max(...c)-Math.min(...c)>=1)continue
   const center=(Math.max(...c)+Math.min(...c))/2
   for(let i=axis;i<p.length;i+=3)p[i]=+(center+(p[i]-center)*3).toFixed(3)
  }
  return [k,'#f0dfb1',...p]
 })
 a.soloMesh['L5-3']=['L5-3',zero,...base,...pale,...lines]
 for(const [id,z] of [['L1-3',62.2],['L3-3',139.6],['L4-4',165.6]]){
  const copper=original(id).replaceAll(/stroke-width="(0.95|1.05)"/g,'stroke-width="2.15"')
  // Match the original 304 by 280 isometric board and the height of each
  // via field, rather than showing ungrounded points against the UI.
  support[id]=[['b','#394e58',0,0,(id==='L4-4'?147.4:z-.2)-2,304,280,2]]
  const y=600-z
  const plate='<path d="M309 '+y+'l263.3 152 -242.5 140 -263.3 -152Z" fill="#394e58" stroke="#283a41" stroke-width="1.4"/>'
  const patches=id==='L4-4'?copper.replaceAll('url(#pt-via)','#905f43'):''
  put(a,id,plate+patches+copper,[64,y-4,512,302])
 }
 a.skinKeys=['L5-0','L5-1','L6-0','L6-1']
}
// Move complete groups of existing solids without rescaling, trimming, or
// changing the number of instances. The offsets apply only to this detail.
function gather(rows,places){
 return places.flatMap(([start,count,X,Y])=>{
  const group=rows.slice(start,start+count)
  const xs=[],ys=[],zs=[]
  const point=(x,y,z)=>{xs.push(x);ys.push(y);zs.push(z)}
  for(const [k,,...v] of group){
   if(k==='b'){point(...v);point(v[0]+v[3],v[1]+v[4],v[2]+v[5])}
   else{
    assert(k==='p'||k==='l')
    for(let i=k==='l'?1:0;i<v.length;i+=3)point(v[i],v[i+1],v[i+2])
   }
  }
  const center=a=>(Math.min(...a)+Math.max(...a))/2
  const delta=[X-center(xs),Y-center(ys),-Math.min(...zs)]
  return group.map(([k,c,...v])=>[k,c,...v.map((p,i)=>{
   const axis=i-(k==='l'?1:0)
   return axis<0||k==='b'&&i>=3?p:+(p+delta[axis%3]).toFixed(3)
  })])
 })
}
function tesla(a,solids){
 const get=k=>solids.find(r=>r[0]===k).slice(2)
 const brakes=get('L3-4')
 assert.equal(brakes.length,4*113)
 print(a,'L3-4',gather(brakes,[[0,113,-8,13],[113,113,-8,-13],[226,113,8,13],[339,113,8,-13]]))
 const camera=get('L6-4')
 assert.equal(camera.filter(t=>t[0]==='b').length,8)
 example(a,'L6-4',g=>grid(4,2,(i,j)=>{
  const unit=g.move(23*(i-1.5),29*(j-.5),0)
  unit.plate(m.dark,0,0,0,19,17,11,2)
  unit.plate(m.iron,0,0,11,17,15,.8,1.6)
  unit.bolts(13,11,11.8,.8)
  const face=unit.move(0,5.4,5.5,0,0,-pi/2)
  lens(face,0,0,0,5.3,7.9)
  face.rim(m.steel,0,0,6.7,5.53,5.01,.61,20)
  unit.box(m.ink,0,-9,2,9,4,5)
 }))
 const controllers=get('L6-8')
 assert.equal(controllers.length,3)
 example(a,'L6-8',g=>controllers.forEach(([,color,,,,w,d,h],i)=>{
  const unit=g.move([-31,0,31][i],0,0),W=w*4,D=d*4,H=h*4
  unit.plate(color,0,0,0,W,D,H,1.6)
  unit.plate(m.gun,0,0,H,W-.6,D-.6,1.2,1.35)
  unit.bolts(W-4,D-4,H+1.2,.66)
  unit.box(m.ink,0,D*.5,H*.26,W-2,2.3,H*.48)
  unit.box(m.iron,0,D*.5+1,H*.26+1,W-4,.8,H*.48-2)
  leads(unit,-W*.25,D*.5+1.5,H*.5,5,W*.125,0,.57,.72)
 }))
 // The two headlamp housings retain the original shape and lighting strip.
 // Preserve the front/rear light bands from the authored SVG as well.
 const lamps=get('L8-5')
 assert.equal(lamps.length,36)
 // The seated model omits the obscured left rear housing. Restore its
 // mirror from the right lens, then keep the original left reflector.
 const rear=lamps.slice(15,21).map(([k,c,...v])=>[k,c,...v.map((x,i)=>i%3?x:-x)])
 const rows=gather([...lamps,...rear,lamps[14]],[[0,14,-17,14],[22,14,17,14],[36,7,-17,-12],[15,7,17,-12]])
 rows.push(['l',m.dark,1.22,-20,-12,3,-14,-15,3,14,-15,3,20,-12,3],
  ['l','#9f3838',.74,-20,-12,3.8,-14,-15,3.8,14,-15,3.8,20,-12,3.8],
  ['l',m.ink,1.17,-21,2,3,-13,5,3,13,5,3,21,2,3],
  ['l',m.silver,.65,-21,2,3.84,-13,5,3.84,13,5,3.84,21,2,3.84])
 print(a,'L8-5',rows)
 a.solo=Object.fromEntries(Object.entries(a.solo).sort(([x],[y])=>x.localeCompare(y,'en',{numeric:true})))
 // Keep the serialized order stable for the existing depth round-trip.
 delete a.together
 a.together=true
}
function socamm(a,solids){
 const get=k=>solids.find(r=>r[0]===k).slice(2)
 assert.equal(get('L5-1').length,28);assert.equal(get('L5-2').length,12)
 print(a,'L5-1',gather(get('L5-1'),[[0,14,-4,0],[14,14,4,0]]))
 print(a,'L5-2',gather(get('L5-2'),[[0,4,-6,0],[4,4,8,-6],[8,4,8,6]]))
}
function nvme(a,solids){
 const parts=solids.find(r=>r[0]==='L4-2').slice(2)
 assert.equal(parts.length,30)
 example(a,'L4-2',g=>parts.forEach(([k,c,,,,w,d,h],i)=>{
  assert.equal(k,'b')
  const r=i%6,j=Math.floor(i/6),unit=g.move(3.2*(r-2.5),3*(j-2),0,w<d?pi/2:0)
  unit.box(m.steel,0,0,0,w,d,h)
  const ceramic=c!=='#26262b'
  unit.box(c,0,0,.05,w>d?w*.61:w+.03,w>d?d+.03:d*.61,h)
  if(!ceramic)unit.box(m.iron,0,0,h+.05,.78,.2,.05)
 }))
}
function chips(a,solids){
 const parts=solids.find(r=>r[0]==='L6-4').slice(2).filter(p=>p[0]==='b')
 assert.equal(parts.length,3)
 example(a,'L6-4',g=>parts.forEach(([,c,,,,w,d,h],i)=>{
  const x=[-18,0,19][i]
  g.plate('#44635a',x,0,0,w,d,.68,.4)
  chip(g,x,0,.68,w-.82,d-.82,h,c)
  leads(g,x-5,d/2-.25,.68,9,1.25,0,.66,.47)
 }))
}
function engine(a,solids){
 // The original alternator and ring gear occupied the housing in both
 // frames. Slide them out along the crank axis only when disassembled.
 for(const [id,x] of [['L0-0',-208],['L0-1',-139]]){
  const frame=a.frames[0].find(row=>row[0]===id)
  frame[2]=+(x*Math.sqrt(.75)).toFixed(2)
  frame[3]=x/2
  const row=solids.find(row=>row[0]===id)
  row[1]=[x,0,0]
 }
 for(const [key,draw] of Object.entries(engineDetails))example(a,key,draw)
}
function train(a){
 for(const [key,rows] of Object.entries(trainDetails()))print(a,key,rows)
}
export const details={'power-genset-engine':engine,'rail-train':train,'automotive-tesla-model-y':tesla,'ai-substrate':substrate,
 'ai-mlcc':a=>{a.skinKeys=['L4-0','L5-0','L5-1','L5-2','L5-3']},
 'semiconductor-socamm':socamm,'semiconductor-nvme-ssd':nvme,'ai-pcb':chips}
