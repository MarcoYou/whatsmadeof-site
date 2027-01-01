import {neutral as m,grid,cos,sin} from './geometry.mjs'

// Material windows. A tip of the removable film peels off the supporting
// sheet. The metallised face, filler cross-section and foil texture are seen
// from the same camera. Thickness and particle size are enlarged for clarity.
function peel(g,x0,y0,z,w,d,lift,color){
 const strip=i=>[x0+w*i/20,z+lift*Math.max(0,(i-12)/8)**2]
 for(let i=0;i<20;i++){
  const [a,p]=strip(i),[b,q]=strip(i+1)
  g.poly(color,[a,y0,p],[b,y0,q],[b,y0+d,q],[a,y0+d,p])
  for(const s of [y0,y0+d])g.poly(m.steel,[a,s,p],[a,s,p+.62],[b,s,q+.62],[b,s,q])
 }
}
function abf({part,finish}){
 const backing=part(0,[0,0,-62]),resin=part(1,[0,0,-18]),grains=part(2,[0,0,19]),cover=part(3,[0,0,60],true)
 backing.plate('#8297a3',0,0,0,155,106,1.65,2)
 backing.plate('#b2c4c9',0,0,1.65,153,104,.45,2)
 resin.box('#c7ab7a',0,0,2.1,148,101,4.4)
 resin.box('#e0c897',0,0,6.5,148,101,1.8)
 grid(12,8,(i,j)=>grains.ball((i+j)%2?'#f0e2c2':'#f5e2b7',i*12.6-70+sin(i+j)*2,j*13.4-46+cos(i)*2,7.55,1.31+.32*cos(i*3+j)))
 peel(cover,-75,-51,9.1,151,102,24,'#a9bdc0')
 return finish()
}
function foil({part,finish}){
 const sheet=part(0,[0,0,-67]),seal=part(1,[0,0,-23]),surface=part(2,[0,0,11]),insulator=part(3,[0,0,55],true)
 sheet.plate(m.copper,0,0,0,153,109,2,1.8)
 for(let j=0;j<50;j++)sheet.box('#da975f',0,2*j-49,2,149,.3,.12)
 seal.box('#9e573c',0,0,2.12,151,107,1.4)
 grid(11,8,(i,j)=>{
   const x=(i-5)*13.6,y=(j-3.5)*13.2
   const z=1.58+.42*cos(i+2*j)
   surface.disc(m.copper,x,y,3.52,2.85,z)
   surface.disc('#d58850',x,y,3.52+z,2.3,.66)
 })
 insulator.box('#bb9b72',-18,0,5.3,114,107,4)
 insulator.box('#d9bd91',-18,0,9.3,114,107,1.6)
 for(let i=0;i<24;i++)insulator.box('#e5ceab',-19,i*4.5-51,10.9,110,.4,.08)
 return finish()
}
function tim({part,finish}){
 const chip=part(0,[0,0,-81]),film=part(1,[0,0,-30]),grains=part(2,[0,0,17]),plate=part(3,[0,0,69],true)
 chip.plate(m.ink,0,0,0,124,118,6,3.2)
 chip.plate('#62687b',0,0,6,121,115,.8,2)
 film.plate('#909da4',0,0,6.8,119,113,4.9,4,3)
 film.plate('#b4bdbb',0,0,11.7,118,112,.35,4,3)
 grid(17,10,(i,j)=>{
   const k=i*13+j*7,x=6.75*i-54+sin(k),y=11.8*j-53+cos(k)*2
   grains.ball(k%3===0?'#888e89':'#dedfd7',x,y,11.2,1.51+.6*sin(i*4-j*5))
 })
 plate.plate(m.bronze,0,0,13,131,125,6,4)
 plate.plate('#c88758',0,0,19,129,123,1,3.5)
 for(let i=0;i<48;i++)plate.box('#d3996c',0,i*2.4-57,20,122,.24,.11)
 return finish()
}
function resist({part,finish}){
 const si=part(0,[0,0,-52]),resin=part(1,[0,0,-13],true),acid=part(2,[0,0,33]),base=part(3,[0,0,66])
 si.plate(m.iron,0,0,0,139,110,5,2)
 si.box('#777995',0,0,5,138,109,.6)
 resin.box('#946b4a',0,0,5.6,138,109,3.4)
 resin.box('#b68a60',0,0,9,138,109,4.5)
 resin.box('#cda46f',0,0,13.5,138,109,1.3)
 grid(10,6,(i,j)=>{
   const n=13*i-7*j
   acid.ball('#ecd5a2',(i-4.5)*13.3+4.5*sin(n*1.221),(j-2.5)*18+7*cos(n*1.35),14.3,1.65)
 })
 grid(7,5,(i,j)=>base.ball('#795d51',(i-3)*20+cos(i+j)*3,(j-2)*20+3*sin(i-j),14.4,1.19))
 return finish()
}
export function waferFace(g,x,y,z,r,etched=true){
 g.disc('#6d7f92',x,y,z,r,1.65,r,64)
 g.disc('#566477',x,y,z+1.65,r-.5,.2,r-.5,64)
 g.poly(m.ink,[x-2.3,y+r-.06,z+1.87],[x+2.3,y+r-.06,z+1.87],[x,y+r-2.4,z+1.87])
 if(etched)dieField(g,x,y,z+1.86,r)
}
function dieField(g,x,y,z,r){
 const w=r/6.3,h=r/7.8
 grid(13,17,(i,j)=>{
   const a=w*(i-6),b=h*(j-8)
   if(Math.hypot(Math.abs(a)+w/2,Math.abs(b)+h/2)>r-.8)return
   const c=['#536881','#536579','#687a90','#797d93','#5e7385','#586883'][Math.abs(i-j+2)%6]
   g.box(c,x+a,y+b,z,w-.5,h-.5,.24)
   g.box('#96a1a9',x+a-w*.38,y+b,z+.24,.26,h-.75,.09)
   g.box('#44576a',x+a+w*.24,y+b,z+.24,.48,h-.95,.1)
 })
}
function wafer({part,finish}){
 const crystal=part(0,[0,0,-63]),slice=part(1,[0,0,-20]),mirror=part(2,[0,0,23]),grid=part(3,[0,0,67],true)
 crystal.disc(m.iron,0,0,0,72,4.4,72,72)
 crystal.disc(m.steel,0,0,4.4,71.8,.59,71.8,72)
 waferFace(slice,0,0,4.99,72,false)
 mirror.disc('#78849c',0,0,6.85,71.8,.58,71.8,72)
 mirror.poly(m.ink,[-2.3,71.8,7.5],[2.3,71.8,7.5],[0,69.5,7.5])
 dieField(grid,0,0,7.44,71.8)
 return finish()
}
export const materials={'ai-abf':abf,'ai-foil':foil,'ai-tim':tim,'ai-resist':resist,'ai-wafer':wafer}
