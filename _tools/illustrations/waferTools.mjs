import {neutral as m,repeat,ring,pi,cos,sin} from './geometry.mjs'
import {waferFace} from './materials.mjs'

// These are cutaways of the working area. Keep the front sector open so
// the process plane stays visible behind the seals of a seated lid.
function reactor({part,finish},slug){
 const ald=slug==='ai-ald',height=ald?54:71
 const base=part(0,[0,0,-64]),chuck=part(1,[0,0,-24]),wafer=part(2,[0,0,7])
 const wall=part(3,[0,0,41],true),upper=part(4,[0,0,77],true),inlet=part(5,[0,0,121])
 base.disc(m.iron,0,0,0,68,8);base.disc(m.steel,0,0,8,72,5)
 base.rim(m.rubber,0,0,13,65,63.5,1)
 base.boltsOn(69,18,13,1.6)
 chuck.disc(m.iron,0,0,13,24,9)
 chuck.disc(ald?m.bronze:m.gun,0,0,22,49,6)
 chuck.disc(ald?'#b68c6a':m.cream,0,0,28,47,1.6)
 if(ald){
  for(let i=1;i<6;i++)chuck.rim(m.copper,0,0,29.6,i*8,i*8-1,.34)
 }else{
  chuck.rim(m.silver,0,0,28,54,48,4)
  chuck.rim(m.gun,0,0,29.6,44,42,.32)
  ring(3,a=>chuck.disc(m.iron,32*cos(a),32*sin(a),29.6,1.2,.3))
 }
 waferFace(wafer,0,0,30,43.5,false)
 const sector=(g,c,z,r,t,h)=>g.rim(c,0,0,z,r,r-t,h,40,.51*pi,1.48*pi)
 sector(wall,m.gun,13,66,7,height-13)
 sector(wall,m.steel,13,68,4,5);sector(wall,m.iron,height-6,69,11,6)
 sector(wall,m.bright,18,61,3,height-24)
 sector(wall,m.rubber,height,67,3,1)
 if(ald){
  sector(upper,m.steel,height,72,72,6)
  sector(upper,m.iron,height-5,51,51,5)
  sector(upper,m.bright,height-6,50,50,1)
  // Small passages in the exposed showerhead edge.
  repeat(11,i=>upper.box(m.dark,3+i*4.5,-.1,height-5.9,1.3,.6,4.4))
  for(const s of [-1,1]){
   const x=s*24,y=-19
   inlet.disc(m.gun,x,y,height+6,11,4)
   inlet.disc(m.bright,x,y,height+10,6,9)
   inlet.rim(m.iron,x,y,height+19,8,3,4,8)
   inlet.rim(s<0?m.blue:m.bronze,x,y,height+23,5.4,3,6,18)
  }
 }else{
  upper.disc(m.iron,0,0,height-6,56,5)
  upper.disc(m.cream,0,0,height-1,60,3)
  upper.disc(m.gun,0,0,height+2,71,5)
  upper.boltsOn(66,15,height+7,1.75)
  upper.disc(m.bright,0,0,height+7,53,7)
  upper.rim(m.copper,0,0,height+14,46,42,2)
  inlet.disc(m.cream,0,0,height+14,21,4)
  inlet.disc(m.steel,0,0,height+18,13,12)
  inlet.rim(m.gun,0,0,height+30,17,6,3)
  inlet.rim(m.iron,0,0,height+33,8.6,6,10,22)
 }
 return finish()
}
function polish({part,finish}){
 const platen=part(0,[0,0,-62]),pad=part(1,[0,0,-18]),wafer=part(2,[0,16,26])
 const head=part(3,[0,-3,72],true),nozzle=part(4,[-51,0,25])
 platen.plate(m.iron,-7,-9,-7,163,161,7,17,3)
 platen.disc(m.gun,0,0,0,68,8)
 platen.disc(m.bright,0,0,8,71,6)
 platen.rim(m.iron,0,0,14,71,68,2)
 pad.disc('#b6a588',0,0,14,67,3)
 repeat(12,i=>pad.rim('#8a785f',0,0,17,6+i*5,5.4+i*5,.22,40))
 ring(12,a=>pad.move(0,0,17.22,a).box('#998361',34,0,0,62,.73,.1))
 waferFace(wafer,20,4,17.32,30,false)
 head.disc(m.dark,20,4,19.17,32,3)
 head.disc(m.steel,20,4,22.17,34,11)
 head.boltsOn(30,10,33.17,1.55,20,4)
 head.disc(m.gun,20,4,33.17,25,6)
 head.disc(m.iron,20,4,39.17,11,17)
 head.plate(m.silver,20,-37,55,30,109,12,10,3)
 head.disc(m.iron,20,-78,0,11,55)
 head.disc(m.gun,20,-78,67,13,4)
 head.disc(m.gun,20,4,67,13,6)
 head.disc(m.steel,20,4,73,9,4)
 nozzle.disc(m.gun,-78,-7,0,8,5)
 nozzle.disc(m.iron,-78,-7,5,4.7,34)
 nozzle.wire(m.steel,3.2,[-78,-7,37],[-78,-7,42],[-73,-7,46],[-52,-7,46],[-37,7,46],[-37,13,42],[-37,13,34])
 nozzle.disc(m.blue,-37,13,32,5,6)
 nozzle.rim(m.dark,-37,13,25,3,1.7,7)
 return finish()
}
function dicing({part,finish}){
 const stage=part(0,[0,0,-46]),tape=part(1,[0,0,-6]),wafer=part(2,[0,0,26])
 const blade=part(3,[0,10,61]),spindle=part(4,[-32,0,97],true)
 stage.plate(m.iron,-13,0,-11,184,122,7,6)
 for(const s of [-1,1])stage.box(m.steel,-7,46*s,-4,154,10,5)
 stage.plate(m.gun,0,0,1,121,112,6,6)
 stage.disc(m.steel,0,0,7,60,6)
 stage.rim(m.gun,0,0,13,64,56,3)
 stage.disc(m.bright,0,0,13,55,1)
 tape.disc(m.ice,0,0,14,56,.82,56,52)
 tape.rim(m.blue,0,0,14.82,55,53,.38)
 waferFace(wafer,0,0,14.82,50)
 // Place the rim on a street at the wafer surface. The spindle axis is X.
 const x=50/12.6,h=36.65
 blade.roll(m.steel,x-.63,0,h,20.4,1.26,'x',48)
 const axis=blade.move(x+.63,0,h,0,pi/2)
 axis.rim(m.iron,0,0,0,20.3,18.7,.25)
 axis.disc(m.gun,0,0,0,12.5,1.9);axis.disc(m.iron,0,0,1.9,5.8,2.6)
 axis.boltsOn(9,5,1.9,1.1)
 spindle.plate(m.gun,-81,0,-4,29,49,61)
 spindle.box(m.steel,-64,0,13,8,32,46)
 spindle.roll(m.iron,-72,0,h,15,53)
 spindle.roll(m.steel,-46,0,h,16,24)
 spindle.roll(m.bright,-22,0,h,13,6)
 spindle.roll(m.gun,-16,0,h,9,13)
 spindle.roll(m.dark,-3,0,h,6.7,x+2.37)
 return finish()
}
// The stage, source, collector, three illuminator mirrors and six projection
// mirrors retain the original teaching diagram's relative arrangement.
// The optics are a schematic, not a prescription for a physical EUV system.
function euv({part,finish}){
 const table=part(0,[0,0,-39]),chuck=part(1,[0,0,-20]),wafer=part(2,[0,0,-10]),load=part(3,[-5,29,-19])
 const src=part(4,[-53,0,15]),collector=part(5,[-53,0,43]),illum=part(6,[-53,0,76])
 const truss=part(7,[0,-30,34],true),proj=part(8,[16,15,64]),mask=part(9,[0,0,96]),scan=part(10,[0,0,133],true)
 table.plate(m.iron,0,0,0,230,132,14,5)
 table.plate(m.bright,0,0,14,226,130,4)
 table.bolts(213,119,18,2.4)
 for(const s of [-1,1]){
  table.box(m.gun,36,s*50,18,144,6,3)
  table.box(m.steel,36,s*50,21,124,2,1)
 }
 for(const x of [-12,91]){
  table.box(m.dark,x,62,5,30,8,7)
  repeat(8,i=>table.box(m.steel,x+3*i-10.5,66,6,1,.4,5))
 }
 chuck.plate(m.gun,39,0,18,94,97,3,12)
 chuck.disc(m.steel,39,0,21,44,4)
 chuck.rim(m.iron,39,0,25,44,41,1.3)
 waferFace(wafer,39,0,25,40,false)
 load.box(m.iron,-63,79,2,47,30,11)
 load.plate(m.silver,-63,78,13,47,30,19)
 load.box(m.gun,-63,93.4,18,40,1,9)
 load.box(m.ink,-63,94,20,36,.7,5)
 load.box(m.iron,-63,65,13,43,4,25)
 src.disc(m.gun,-81,-4,18,31,5)
 src.disc('#42797b',-81,-4,23,26,44)
 src.rim(m.iron,-81,-4,47,27,25,4)
 src.rim(m.bright,-81,-4,66,29,26,5)
 src.boltsOn(28,9,71,1.25,-81,-4)
 src.roll(m.iron,-81,19,41,8,18,'y')
 src.roll(m.steel,-81,35,41,10,4,'y')
 src.roll(m.glass,-81,39,41,7,.7,'y')
 collector.rim(m.steel,-81,-4,71,29,24,7)
 collector.lathe(m.glass,-81,-4,71,[[4,0],[11,1],[18,3],[22,5],[25,8],[25,9],[22,6],[18,4],[11,2],[4,1]])
 collector.disc(m.bronze,-81,-4,71,4,6)
 function mount(g,x,z,pitch,r,y=-5){
  g.roll(m.gun,x,-47,z,2.7,42,'y')
  g.roll(m.steel,x,-36,z,4.2,3,'y')
  const face=g.move(x,y,z,0,pitch)
  face.disc(m.iron,0,0,-3.3,r,5)
  face.rim(m.steel,0,0,1.7,r,r-2,1.5,30)
  face.disc('#7797a9',0,0,1.7,r-2,1.23)
  face.disc('#98afbc',0,0,2.93,r-3,.24)
  for(const s of [-1,1])face.box(m.gun,0,(r-.4)*s,-2,4,3,5)
 }
 illum.box(m.gun,-81,-48,18,6,7,137)
 illum.box(m.steel,-42,-48,18,6,7,137)
 for(const z of [89,147])illum.box(m.gun,-61.5,-48,z,39,6,5)
 for(const [x,z,p] of [[-42,99,-.94],[-81,122,.95],[-42,145,-.86]])mount(illum,x,z,p,15)
 for(const x of [-13,91])for(const y of [-50,50]){
  truss.plate(m.iron,x,y,18,11,11,5)
  truss.box(m.steel,x,y,23,7,7,136)
  truss.box(m.gun,x,y+3.5,24,3,.65,132)
  truss.box(m.gun,x,y,158,12,12,4)
 }
 for(const s of [-1,1])truss.box(m.steel,39,50*s,151,105,7,5)
 for(const x of [19,62])proj.box(m.iron,x,-45,37,4,5,116)
 repeat(6,i=>{
  const x=i%2?19:62,z=43+i*19
  proj.box(m.gun,39,-45,z-2,102,5,4)
  mount(proj,x,z,i%2?-.34:.34,18)
 })
 mask.plate(m.iron,39,0,159,77,74,3,2)
 mask.box(m.indigo,39,0,158,69,63,1)
 mask.plate(m.glass,39,0,162,63,60,.51)
 mask.bolts(70,68,162)
 scan.frame(m.gun,39,0,162,119,111,8,16)
 for(const s of [-1,1]){
  scan.plate(m.bright,39,s*47,170,119,14,3)
  scan.box(m.steel,39,s*47,173,82,9,1.7)
 }
 scan.bolts(108,95,173,1.9,39,0)
 return finish()
}
export const waferTools={'ai-etch':reactor,'ai-ald':reactor,'ai-cmp':polish,'ai-dicing':dicing,'ai-euv':euv}
