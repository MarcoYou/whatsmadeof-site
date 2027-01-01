// The printed sheets of the pouch cells and of the MLCC show the finished
// product, but their solids hold only the pieces taken apart. This gives the
// turning view the same finished outside. Run after the solids were made.
//   node _tools/closed-solids.mjs [--check]
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const file=(kind,slug)=>new URL('../assets/sage/'+kind+'/'+slug+'.json',import.meta.url)
const load=(kind,slug)=>JSON.parse(gunzipSync(Buffer.from(JSON.parse(readFileSync(file(kind,slug))).gzip,'base64')))
const round=v=>Math.round(v*100)/100
function save(slug,change){
 const art=load('models',slug),before=JSON.stringify(art)
 change(art)
 if(process.argv.includes('--check'))return assert.equal(JSON.stringify(art),before,slug+' needs _tools/closed-solids.mjs')
 writeFileSync(file('models',slug),JSON.stringify({gzip:gzipSync(JSON.stringify(art),{level:9}).toString('base64')}))
 console.log(slug,'closed solid saved')
}

// ------------------------------------------------------------ pouch cells
// Rounded outline, counter-clockwise from above.
const outline=(x0,y0,x1,y1,r,n=5)=>[[x1-r,y1-r,0],[x0+r,y1-r,90],[x0+r,y0+r,180],[x1-r,y0+r,270]].flatMap(([x,y,a])=>
 Array.from({length:n+1},(_,i)=>{const t=(a+90*i/n)*Math.PI/180;return [x+r*Math.cos(t),y+r*Math.sin(t)]}))
function prism(list,z,h,side,top=side){
 const out=[]
 list.forEach(([x,y],i)=>{const [u,v]=list[(i+1)%list.length];out.push(['p',side,x,y,z,u,v,z,u,v,z+h,x,y,z+h])})
 out.push(['p',top,...list.flatMap(([x,y])=>[x,y,z+h])],['p',side,...[...list].reverse().flatMap(([x,y])=>[x,y,z])])
 return out
}
// Letters as single strokes in a square of one unit, with y down as on the lid.
const arc=(x,y,rx,ry,a,b)=>Array.from({length:9},(_,i)=>{const t=(a+(b-a)*i/8)*Math.PI/180;return [x+rx*Math.cos(t),y+ry*Math.sin(t)]})
const letters={
 '+':[[[.1,.55],[.7,.55]],[[.4,.25],[.4,.85]]],N:[[[0,1],[0,0],[.75,1],[.75,0]]],C:[arc(.42,.5,.42,.5,-45,-315)],
 M:[[[0,1],[0,0],[.45,.7],[.9,0],[.9,1]]],L:[[[0,0],[0,1],[.6,1]]],F:[[[.62,0],[0,0],[0,1]],[[0,.48],[.52,.48]]],
 P:[[[0,1],[0,0],[.35,0],...arc(.38,.27,.3,.27,-90,90),[0,.54]]]
}
function text(word,x,y,size,z,ink){
 const out=[]
 for(const letter of word){
  for(const stroke of letters[letter])out.push(['l',ink,1.1,...stroke.flatMap(([u,v])=>[round(x+u*size),round(y+v*size),z])])
  x+=size*(letter==='M'?1.25:1.05)
 }
 return out
}
// The pieces taken apart show a narrow slice of the stack. The finished cell is
// wide and flat, in the proportions of the printed sheet.
const deep=y=>round(44+(y-44)*1.86),flat=z=>round(z*.7)
const widen=([kind,color,x,y,z,a,b,c])=>{
 assert('bc'.includes(kind))
 return kind==='b'?[kind,color,x,deep(y),flat(z),a,round(b*1.86),flat(c)]:[kind,color,x,deep(y),flat(z),a,b,flat(c)]
}
function pouch(name,ink){
 const foil='#c6cbd2',bright='#dfe3e8',seal='#b4bac3'
 const shapes=[...prism(outline(3,-38,477,126,12),0,3,foil),...prism(outline(0,-41,480,129,14),3,64,foil,seal)]
 shapes.push(...prism(outline(-14,-46,494,134,4),67,2.4,seal,bright))
 shapes.push(...prism(outline(8,-34,472,122,9),69.4,2.2,foil,bright))
 for(const x of [-9,-4,484,489])shapes.push(['l','#8f97a1',.4,x,-42,69.6,x,130,69.6])
 for(const [x0,x1] of [[-46,-14],[494,526]]){
  shapes.push(...prism(outline(x0,14,x1,74,1.5),67.6,1.2,'#aeb5bd','#cfd4da'))
  shapes.push(...prism(outline(x0<0?-20:493,8,x0<0?-13:500,80,1),67,2.6,'#5b636d'))
 }
 shapes.push(...text('+'+name,38,-6,46,72.2,ink),['l',ink,.6,84,54,72,206,54,72])
 return shapes.map(([kind,color,...v])=>[kind,color,...v.map(round)])
}
for(const [slug,name,ink] of [['battery-ncm-pouch','NCM','#2f6390'],['battery-lfp-pouch','LFP','#2f7f6d']])save(slug,art=>{
 art.outerMesh=[['L6-3',[0,0,0],...pouch(name,ink)]]
 art.solidShell=true
 art.partialMesh=load('solids',slug).map(([key,,...shapes])=>[key,[0,0,0],...shapes.map(widen).map(shape=>
  // The electrolyte ends just below the top sheet, so the two do not flicker.
  key==='L4-0'&&shape[0]==='b'?[...shape.slice(0,7),shape[7]-1]:shape)])
})

// ------------------------------------------------------------------- MLCC
// The board carries two of them, 1.0 x 0.5 x 0.6 mm. The one that is taken apart
// closes to the same shape as its neighbour: a ceramic body between metal ends.
function bar(x0,x1,[y0,z0,y1,z1,r],color){
 const ring=outline(y0,z0,y1,z1,r,4),out=[]
 ring.forEach(([y,z],i)=>{const [v,w]=ring[(i+1)%ring.length];out.push(['p',color,x0,y,z,x1,y,z,x1,v,w,x0,v,w])})
 out.push(['p',color,...ring.flatMap(([y,z])=>[x1,y,z])],['p',color,...[...ring].reverse().flatMap(([y,z])=>[x0,y,z])])
 return out.map(([kind,tone,...v])=>[kind,tone,...v.map(round)])
}
// Solder climbs the metal end in a hollow curve, from the pad up to half its height.
function solder(y,right){
 const rings=[[-61,46,-22,3],[-40,47,-13,9],[-22,48,-6,19],[-9,49,-1,33],[0,50,1,54]].map(([out,inner,edge,z])=>
  outline(out,y+edge,inner,y+100-edge,Math.max(3,(3-edge)*.8),4).map(([x,v])=>[right?200-x:x,v,z]))
 const faces=[]
 rings.slice(1).forEach((ring,k)=>ring.forEach((p,i)=>{
  const j=(i+1)%ring.length
  faces.push(['p',k%2?'#cfd2d6':'#c4c8cd',...rings[k][i],...rings[k][j],...ring[j],...p])
 }))
 return faces.map(([kind,color,...v])=>[kind,color,...v.map(round)])
}
save('ai-mlcc',art=>{
 // The cover and tin electrodes are ghosted in the inspection view.
 // Keep the alternating electrode and dielectric layers behind them.
 // Side margins and loose end caps use unfolded coordinates.
 const source=load('solids','ai-mlcc')
 // ai-mlcc.html lifts the last three sheets by 40 units each in the
 // exploded print. The end margins give the exact electrode planes.
 const levels=source.find(([key])=>key==='L2-3').slice(2).map(s=>s[4]).sort((a,b)=>a-b)
 assert.equal(levels.length,14)
 const seat=([type,ink,x,y,z,...rest])=>{
  const k=levels.findIndex(h=>h>=z)
  assert(k>=0&&type==='b')
  return [type,ink,x,y,+(z-Math.max(0,k-10)*40).toFixed(3),...rest]
 }
 const stack=source.filter(([key])=>/^L[12]-/.test(key)).map(([key,,...shapes])=>
  [key,[0,0,0],...key==='L1-0'?shapes:shapes.map(seat)])
 const layers=stack.slice(1,4).flatMap(row=>row.slice(2)).sort((a,b)=>a[4]-b[4])
 for(const [i,layer] of layers.entries()){
  const next=layers[i+1]?.[4]??118
  assert(Math.abs(layer[4]+layer[7]-next)<.002,'MLCC dielectric gap')
 }
 const board=source.filter(([key])=>/^L0-[0-2]$/.test(key)).map(([key,,...shapes])=>[key,[0,0,0],...shapes])
 const metal='#c9ccd0',ceramic='#6b4e38'
 const ends=y=>[...bar(2,48,[y,8,y+100,127,9],metal),...bar(152,198,[y,8,y+100,127,9],metal)]
 const body=y=>bar(46,154,[y+4,12,y+96,123,5],ceramic)
 art.partialMesh=[...board,...stack,['L0-3',[0,0,0],...[-200,0].flatMap(y=>[...solder(y,false),...solder(y,true)])],['L0-4',[0,0,0],...ends(-200),...body(-200)],['L5-3',[0,0,0],...ends(0)],['L4-0',[0,0,0],...body(0)]]
})
