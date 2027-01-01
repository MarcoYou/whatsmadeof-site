import {neutral as m,grid,repeat} from './geometry.mjs'

// A clear sheet must not occlude the silicon, LEDs or backplane below it.
// The orbit uses the physical ground edges. A separate faint surface tint
// on the vector print is applied after hidden-line removal.
export function glass(g,w,d,z,h,edge=m.steel,paint=m.ice,opacity=.13,t=1.25){
 g.frame(edge,0,0,z,w,d,h,t)
 g.frame(m.bright,0,0,z+h,w-.22,d-.22,.15,.29)
 const a=-w*.5+t,b=-d*.5+t
 g.poly(m.silver,[a,b+13,z+h],[a,b+10,z+h],[a+18,b,z+h],[a+21,b,z+h])
 g.dst.tint={w:w/2-t,d:d/2-t,z:z+h,paint,opacity}
}
export function tintSheets(art,rows){
 const seen=new Map()
 for(const row of rows){
  const key=row[0],options=row.tint
  if(!options)continue
  const {w,d,z,paint,opacity}=options
  const points=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([x,y])=>
    ((x-y)*Math.SQRT1_2).toFixed(2)+','+((x+y-2*z)/Math.sqrt(6)).toFixed(2)).join(' ')
  const window='<polygon fill="'+paint+'" fill-opacity="'+opacity+'" points="'+points+'"/>'
  for(const view of [...art.frames,...Object.values(art.solo),art.exterior,art.partial]){
   for(const [id,i] of view){
    if(id!==key||!art.shapes[i]||seen.has(i))continue
    art.shapes[i]+=window
    seen.set(i,key)
   }
  }
 }
}
const silicon='#273e57',film='#8099a2'
function modulePV({part,finish}){
 const sheet=part(0,[0,0,-63]),back=part(1,[0,0,-32]),cells=part(2,[0,0,1])
 const strips=part(3,[0,0,22]),coat=part(4,[0,0,49],true),cover=part(5,[0,0,83],true)
 sheet.plate(m.cream,0,0,0,176,90,2,1.5)
 back.box(m.bright,0,0,2,175,89,1.2)
 grid(8,4,(i,j)=>{
  const x=21*(i-3.5),y=21*(j-1.5)
  cells.plate((i+j)%3===1?'#2c475f':silicon,x,y,3.2,20.5,20.5,1.9,1.9)
  repeat(6,k=>cells.box('#53687a',x,y+3*(k-2.5),5.1,19.9,.33,.12))
 })
 repeat(4,j=>{
  const y=21*(j-1.5)
  for(const s of [-1,1])strips.box('#a6b5be',0,y+4.7*s,5.22,166,.65,.25)
  strips.box(m.steel,(j%2?1:-1)*83.6,y,5.22,.8,10.1,.23)
 })
 glass(coat,175,89,5.47,1.29,m.bright,m.silver,.045,.78)
 glass(cover,176,90,6.76,2.3,m.gun,'#7495ae',.13,1.44)
 return finish()
}
function tandem({part,finish}){
 const rear=part(0,[0,0,-73]),cell=part(1,[0,0,-52]),join=part(2,[0,0,-30]),hole=part(3,[0,0,-7])
 const perov=part(4,[0,0,13]),et=part(5,[0,0,34]),cap=part(6,[0,0,54],true)
 const ito=part(7,[0,0,76],true),metal=part(8,[0,0,100],true)
 rear.plate(m.steel,0,0,0,130,111,2.6,5)
 cell.plate(silicon,0,0,2.6,130,111,8,5)
 repeat(24,i=>cell.box('#496689',0,4.1*(i-11.5),10.6,119,.41,.17))
 join.box('#709594',0,0,10.8,121,105,1.6)
 hole.box('#ab9b7f',0,0,12.4,121,105,1.2)
 perov.box('#6b4545',0,0,13.6,121,105,4)
 grid(6,5,(i,j)=>perov.box(['#633f47','#774952','#704450'][(i+j)%3],(i-2.5)*19.9,(j-2)*20.6,17.6,19.7,20.4,.24))
 glass(et,122,106,17.84,1.7,'#6d5974','#6d5974',.2,1.8)
 glass(cap,124,107,19.54,1.31,m.bright,m.ice,.1)
 glass(ito,126,109,20.85,1.3,film,m.glass,.16)
 repeat(18,i=>metal.box(m.bright,(i-8.5)*6.68,0,22.15,.82,101,.58))
 for(const y of [-30,30])metal.box(m.silver,0,y,22.73,117,1.57,.4)
 return finish()
}
function perovskite({part,finish}){
 const ag=part(0,[0,0,-65]),bcp=part(1,[0,0,-39]),pcbm=part(2,[0,0,-12]),cell=part(3,[0,0,13])
 const oxide=part(4,[0,0,39]),ito=part(5,[0,0,64],true),glassBase=part(6,[0,0,93],true)
 ag.box(m.bright,0,0,0,134,113,2)
 repeat(6,i=>ag.box(m.silver,(i-2.5)*19,5,2,16,97,.47))
 bcp.box(m.cream,0,0,2.47,130,110,1.24)
 pcbm.box('#756157',0,0,3.71,128,108,1.7)
 cell.box('#54343b',0,0,5.41,125,105,5)
 repeat(6,i=>{
  const x=(i-2.5)*19
  cell.box(i%2?'#824b48':'#774748',x,0,10.41,18,100,.45)
  cell.box(m.copper,x,51,10.41,16,8,.85)
 })
 glass(oxide,125,107,10.86,1.3,m.enamel,m.enamel,.13)
 glass(ito,128,109,12.16,1.7,film,m.steel,.14)
 glass(glassBase,131,112,13.86,4.8,m.ice,m.glass,.16)
 return finish()
}
export const laminates={'renewable-solar':modulePV,'renewable-tandem':tandem,'renewable-perovskite':perovskite}
