import {neutral as m,repeat,grid,ring,cos,sin} from './geometry.mjs'

function tank({part,finish}){
 const floor=part(0,[0,0,-76]),wall=part(1,[0,0,-31],true),perlite=part(2,[0,0,57])
 const liner=part(3,[0,0,147]),roof=part(4,[0,0,192],true),pipes=part(5,[0,0,234])
 floor.disc(m.gun,0,0,-1,79,6)
 floor.disc(m.steel,0,0,5,75,3)
 ring(16,a=>floor.move(0,0,0,a).box(m.bright,73,0,8,3,4,1))
 wall.rim('#c5c3bc',0,0,8,70,65,78,72)
 for(const z of [9,25,40,55,70,84])wall.rim('#a19f9b',0,0,z,70.45,70,.96,72)
 ring(24,a=>wall.move(0,0,0,a).box('#adafac',70,0,9,.53,.47,75))
 wall.rim(m.gun,0,0,85,72,64,3,72)
 perlite.disc('#ddd2bb',0,0,8,65,6)
 perlite.rim('#d7c8ac',0,0,14,65,59,69,64)
 perlite.rim('#f2e6ca',0,0,83,65,59,1,64)
 liner.disc(m.iron,0,0,14,59,3)
 liner.rim(m.steel,0,0,17,59,57,66,72)
 for(const z of [34,51,68,80])liner.rim(m.gun,0,0,z,57,56.6,.92,56)
 roof.lathe(m.bright,0,0,88,[[1,9],[31,8],[53,4],[70,0],[71,3],[59,7],[47,10],[31,13],[14,14],[1,14]],72)
 roof.disc(m.bright,0,0,97,2,5)
 roof.rim(m.steel,0,0,88,72.5,68,3,72)
 roof.rim(m.iron,0,0,97,70.5,69.7,.8,72)
 ring(36,a=>roof.disc(m.iron,70*cos(a),70*sin(a),91,.51,6.6,.51,8))
 roof.plate(m.gun,0,0,102,46,27,2)
 for(const x of [-15,0,15]){
  const r=x?2.25:3.35,h=118+x*.24
  pipes.disc(m.bronze,x,0,104,5.5,1.9)
  pipes.disc(m.steel,x,0,105.9,4,5.5)
  pipes.wire(x?m.steel:m.bright,r,[x,0,110],[x,0,h-4],[x,-4,h],[x,-76,h],[x,-80,h-4],[x,-80,10],[x,-85,6],[x,-102,6])
  pipes.disc(m.gun,x,-80,31,4,1.75)
  pipes.roll(m.iron,x,-104,6,4,2,'y')
 }
 for(const z of [24,55,82,104]){
  pipes.box(m.iron,0,-80,z,41,5,1.7)
  for(const s of [-1,1])pipes.box(m.gun,s*17,-73,z,3,14,1.7)
 }
 return finish()
}
function box(g,x,y,z,h,c){
 g.plate(m.iron,x,y,z,36,47,4,3)
 g.plate(c,x,y,z+4,34,44,h-4,2)
 g.box(m.iron,x,y+22,z+9,28,1,h-13)
 repeat(6,i=>g.box(m.dark,x,y+22.77,z+12+2*i,21,.7,.93))
 g.box(m.glass,x,y+23,z+h-16,17,.9,7)
 g.box(m.mint,x+6,y+23,z+h-7,3,1,1)
}
function stack(g,x,y,n,c){
 g.plate(m.gun,x,y,0,42,46,4,2)
 repeat(n,i=>{
  g.plate(i%2?c:m.bright,x+(i-(n-1)/2)*2.5,y,6,2.37,39,32,1)
 })
 for(const s of [-1,1]){
  g.plate(m.iron,x+s*(n*1.25+1.9),y,4,4,43,36,1.5)
  for(const z of [10,35])g.roll(m.steel,x-21,y+s*16,z,1.33,42)
 }
 g.roll(m.gun,x-6,y,38,4,12)
}
function hydrogen({part,casing,finish}){
 const ac=part(0,[-89,0,0]),split=part(1,[-48,6,31]),compress=part(2,[-33,-22,14])
 const bank=part(3,[14,-41,23],true),fuel=part(4,[53,8,25]),out=part(5,[91,0,6])
 box(ac,-90,33,0,54,m.silver);box(out,90,33,0,52,m.bright)
 stack(split,-42,33,12,m.enamel);stack(fuel,42,33,10,m.glass)
 for(const s of [-1,1]){
  const stage=s>0?fuel:split
  stage.wire(m.dark,1.8,[s*59,33,24],[s*68,33,24],[s*73,33,19])
 }
 split.wire(m.steel,2.1,[-42,33,38],[-42,33,47],[-42,0,47],[-55,-12,33],[-55,-24,33])
 compress.plate(m.iron,-64,-28,0,70,42,6)
 compress.plate(m.gun,-71,-28,6,44,27,9)
 compress.roll(m.blue,-93,-28,22,13,33)
 repeat(5,i=>compress.roll(m.glass,-90+i*5,-28,22,13.6,1.6))
 compress.roll(m.iron,-60,-28,22,12,14)
 compress.disc(m.steel,-49,-28,23,9,17)
 compress.disc(m.bright,-49,-28,40,10,3)
 compress.wire(m.silver,2.1,[-49,-28,43],[-49,-28,52],[-38,-28,52],[-34,-28,70],[-26,-28,76],[-9,-28,76])
 bank.plate(m.iron,41,-30,0,122,54,5,3)
 grid(3,2,(i,j)=>{
  const x=i*39+2,y=(j-1)*24-17
  bank.lathe('#b4bfc0',x,y,5,[[0,0],[7,0],[10,3],[11,7],[11,53],[10,57],[6,61],[3,62],[3,65],[0,65]],24)
  bank.disc(m.iron,x,y,70,3,4)
  bank.disc(m.blue,x,y,74,3.54,3)
  for(const z of [17,54])bank.rim(m.gun,x,y,z,11.5,11,2,20)
  bank.roll(m.bright,x,Math.min(-28,y),76,1.4,Math.abs(-28-y),'y',10)
 })
 bank.roll(m.steel,-10,-28,76,2,99)
 fuel.wire(m.steel,2.1,[89,-28,76],[96,-28,76],[96,-6,76],[91,-2,76],[46,-2,76],[42,2,76],[42,33,76],[42,33,38])
 casing(3).plate(m.gun,0,0,-4,228,124,4,4)
 return finish()
}
export const storage={'renewable-hydrogen-storage':hydrogen,'lng-terminaltank':tank}
