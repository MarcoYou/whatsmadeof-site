// Native, independently selectable pouch films and electrodes.
// Run in Node with Playwright and Chromium. All dimensions are illustrative.
import fs from 'node:fs'
import {gzipSync} from 'node:zlib'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const root=fileURLToPath(new URL('../assets/sage/',import.meta.url))
const n=x=>+x.toFixed(2)
const repeat=(count,f)=>Array.from({length:count},(_,i)=>f(i)).join('')
const paint=c=>c.startsWith('#')||c==='none'?c:'url(#'+c+')'
const path=(d,c,a=1,extra='')=>`<path d="${d}" fill="${paint(c)}" opacity="${a}" ${extra}/>`
const line=(d,c,w,a=1)=>`<path d="${d}" fill="none" stroke="${paint(c)}" stroke-width="${w}" opacity="${a}" stroke-linecap="round" stroke-linejoin="round"/>`
const r=(x,y,w,h,r,c,a=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${paint(c)}" opacity="${a}"/>`
const grad=(id,colors,x=1,y=.25)=>`<linearGradient id="${id}" x2="${x}" y2="${y}">${colors.split(' ').map((item,j,all)=>{
 const [color,pos]=item.split('/')
 return `<stop offset="${pos||n(j/(all.length-1))}" stop-color="#${color}"/>`
}).join('')}</linearGradient>`
const plane=(z,s)=>`<g transform="matrix(.932 .361 -.753 .582 0 ${-z})">${s}</g>`
// A vertical side projected in the same basis as its top surface.
const edge=(x,y,z,w,h,c,end=false,a=1)=>{
 const X=n(x*.932-y*.753),Y=n(x*.361+y*.582-z)
 const dx=n(w*(end?-.753:.932)),dy=n(w*(end?.582:.361))
 return path(`M${X} ${Y}l${dx} ${dy}v${h}l${-dx} ${-dy}Z`,c,a)
}
const deck=(x,y,w,d,z,h,top,side='edge',end='end',rad=3,texture='',detail='')=>{
 const face=(t,c,a=1)=>plane(z-t,r(x,y,w,d,rad,c,a))
 return face(h,side)+edge(x,y+d,z,w,h,side)+edge(x+w,y,z,d,h,end,true)+
   face(.6,'#162332',.59)+face(0,top)+(texture?face(0,texture):'')+
   plane(z,line(`M${x} ${y+d-rad}q0 ${rad} ${rad} ${rad}h${w-rad*2}q${rad} 0 ${rad} -${rad}v-${d-2*rad}`,'#ffffff',1.05,.61)+detail)
}
function artwork(kind){
 const lfp=kind==='lfp',ink=lfp?'#145952':'#234c74'
 let seed=1729
 const rand=()=>((seed=(seed*16807)%2147483647)/2147483647)
 const pattern=(id,w,h,s)=>`<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${s}</pattern>`
 const defs=[
  grad('silver','9ba9b5 e9edf0/.15 fcfdfa/.25 b5c0c9/.44 e3e7ea/.62 f8f8f7/.77 98a5b1/.93 e7ebec'),
  grad('foil','717f8e d5dce3/.04 f3f5f5/.15 aebbc5/.36 cdd5db/.49 f9fafb/.7 dbdfe1/.88 8c98a4/.97 c2cad2',1,.49),
  grad('side','7d8d9e 596779 91a1ad b4c1cb 83909f 687887 92a1ae 435065',1,.05),
  grad('edge','364859 717e8f c3cfd6 8695a6 4b586b bcc6d0 566272'),
  grad('end','697886 a6b1bd 566474 243342',.36,1),
  grad('cu','884526 da8751/.095 f2b880/.28 f6cca1/.38 c4713e/.63 e59c5e/.83 f1c292'),
  grad('bronze','72331f b8703d d49862 984522 64321c c98149'),
  grad('graphite','161d27 394453 283241 343b47 191d27 242c38'),
  grad('active',lfp?'1f4043 4a7371 628783 2b5051 405f60':'243753 4e6689 6c829b 354862 51627d'),
  grad('film','d6e1e8 eff6f7 faf9f2 dee7eb f8faff c4d3df'),
  grad('seal','4b5965 23313e 273a47 101c2c 414c59'),
  grad('pocket','3d4a57 88949e 364456 566775 263444',.1,1),
  grad('polish','6b7682 e1e6ea eceff3 8e9eab b5c1d1 f3f7fa 8f99a4',0,1),
  grad('lead','afbdc7 e7e9ec b4c0cb f8fbfc 8f9ca6 cdd8e1',.1,1),
  pattern('brush',29,25,repeat(25,j=>line(`M0 ${j}h29`,rand()>.5?'#ffffff':'#465064',n(.18+rand()*.46),.15))),
  pattern('seams',3,3,line('M1 0v3','#555f6d',.75,.48)+line('M2 0v3','#ffffff',.9,.78)),
  pattern('fold',3,3,line('M0 1h3','#364653',.75,.38)+line('M0 2h3','#ffffff',.9,.85)),
  pattern('bond',3,3,r(.1,.1,2.25,2.25,.7,'#445163',.56)+r(.4,.6,1.9,1.4,.7,'#f2f5f7',.91)),
  pattern('grain',27,29,repeat(125,()=>r(n(rand()*27),n(rand()*29),1.17,1,.46,rand()<.54?'#0b1626':'#fff',n(.07+rand()*.12)))),
  pattern('pore',5,4,path('M0 1h1v1H0zM3 3h1v1H3z','#647481',.39)),
  pattern('wet',33,21,repeat(4,()=>{const x=n(rand()*31),y=n(rand()*19);return r(x,y,2.3,2.3,1.15,'#369cce',.9)+r(x,y,.98,.98,.49,'#e9f9ff')}))
 ].join('')
 const shapes=[],frames=[[],[]]
 const add=(id,s,lift,closed=true)=>{
   const i=shapes.push(s)-1
   frames[0].push([id,i,0,-lift])
   if(closed)frames[1].push([id,i,0,0])
 }
 const rim=(z)=>plane(z,repeat(2,k=>{
  const x=k?490:-20
  return r(x,-5,30,188,3,'silver')+r(x+2,-4,26,186,2,'seams')+
   line(`M${x+2} -2v182M${x+27} -3v183`,'#75828d',.7,.8)
 })+repeat(2,k=>r(8,k?174:-6,484,10,2,'fold')))
 // Seven layers of the PET / PA / aluminium / CPP laminate, including adhesives.
 const layers=['film','#d9c7a5','#a6b7c6','#ead6af','silver','#cebca1','film']
 layers.forEach((c,i)=>add('L0-'+i,deck(1,1,498,176,i*1.57,1.6,c,'edge','end',6,i===4?'brush':''),0))
 const backWall=edge(1,1,78,497,68,'side')+edge(1,1,78,175,68,'end',true)
 const cup=backWall+edge(1,177,78,498,68,'side',false,.37)+edge(499,1,78,176,68,'end',true,.46)+
   edge(1,177,78,498,5,'polish')+edge(499,1,78,176,5,'edge',true)+rim(78)+
   plane(78,line('M10 3h480q6 0 6 6v160q0 6-6 6H10q-6 0-6-6V9q0-6 6-6Z','silver',6)+
    line('M7 174h486M6 4h488','#ffffff',1.3,.87))+
   repeat(2,i=>edge(10,177,16+i*50,482,1,'silver',false,.93))
 add('L0-7',cup,0,false)
 // The assembled outer wall is opaque. Do not paint internal foils over the cup.
 frames[1]=[['L0-7',shapes.push(cup.replace('opacity="0.37"','opacity="1"').replace('opacity="0.46"','opacity="1"'))-1,0,0]]

 // Uncoated tongues are part of the current collector. They meet at opposite ends.
 const collector=(z,cu)=>{
   const top=cu?'cu':'silver',side=cu?'bronze':'edge'
   return deck(12,9,476,160,z,1.8,top,side,side,3,'brush')+
     deck(cu?484:-12,62,28,54,z,1.8,top,side,side,2,'brush')
 }
 const coat=(z,cu)=>deck(19,12,462,154,z,3.8,cu?'graphite':'active',cu?'seal':'pocket','seal',3,'grain',
   repeat(2,k=>line(`M22 ${14+150*k}h456`,'#bbc6d0',.58,.56)))
 const membrane=z=>deck(8,5,484,168,z,2,'film','#8f9da8','edge',3,'pore')
 add('L1-0',coat(14,true),121,false)
 add('L1-1',collector(15.8,true),121,false)
 add('L1-2',coat(19.6,true),121,false)
 add('L2-0',membrane(21.6),191,false)
 add('L2-1',deck(8,5,484,168,23,1.4,'film','#b4c9d2','side',3,'pore',
   line('M14 169h471M15 8h469','#fff',1.6,.99)),191,false)
 add('L3-0',coat(26.8,false),261,false)
 add('L3-1',collector(28.6,false),261,false)
 add('L3-2',coat(32.4,false),261,false)
 // Show absorbed electrolyte as blue points on porous material, never a separate slab.
 add('L4-0',plane(32.4,r(21,15,459,149,2,'wet',.64)),261,false)
 function unit(z){
  return membrane(z+2)+coat(z+5.8,true)+collector(z+7.6,true)+coat(z+11.4,true)+
    membrane(z+13.4)+deck(17,10,466,158,z+17.5,4.1,'active','pocket','seal',3,'grain')
 }
 add('L5-0',unit(32.4),334,false)
 add('L5-1',unit(49.9),334,false)
 add('L5-2',membrane(69.4)+collector(71.2,true)+coat(75,true),334,false)
 // Bundled collector ends, with visible individual bends and weld blocks.
 const weld=repeat(2,k=>{
   const color=k?'cu':'lead',dark=k?'bronze':'side'
   // Side view of the foil bends, swept across the width of the weld.
   const pos=(x,y,z)=>[n(x*.932-y*.753),n(x*.361+y*.582-z)].join(' ')
   return repeat(k?3:2,j=>{
    const x=k?501:-1,outer=k?516-2*j:-16+2*j
    const z=(k?40:48)+j*(k?15.5:17.5)
    const near=pos(outer,115,z),far=pos(outer,63,z)
    const d='M'+far+'L'+near+'Q'+pos(outer,115,76)+' '+pos(x,115,76)+
       'L'+pos(x,63,76)+'Q'+pos(outer,63,76)+' '+far+'Z'
    return path(d,color)+line('M'+near+'Q'+pos(outer,115,76)+' '+pos(x,115,76),dark,1.55)+
        line('M'+near+'L'+far,'#fbe8d6',1,.86)
   })+
    deck(k?486:-2,63,16,52,77,3,color,dark,dark,2,'bond')
 })
 add('L5-3',weld,334,false)
 for(let k=0;k<2;k++){
   const x=k?487:-84
   const t=deck(x,56,97,66,79,2.5,'lead','side','end',3,'brush',
    r(x+(k?8:70),59,17,60,2,'bond')+
    line(`M${x+4} 59h87M${x+4} 119h87`,'#ffffff',1,.84))
   add('L6-'+k,t,415)
 }
 add('L6-2',repeat(2,k=>deck(k?495:-30,44,35,90,81,3,'seal','#121c25','#485863',3,'seams')),415)
 const wrinkles=repeat(4,k=>repeat(k%2?21:10,j=>{
   const len=n(3+rand()*14),u=n(rand()*3.6),w=n(1+rand()*4)
   const x=k===0?11:k===2?489:n(12+476*rand()),y=k===1?7:k===3?171:n(10+155*rand())
   const dx=k%2?u:k===2?-len:len,dy=k%2?k===1?len:-len:u
   return path(`M${x} ${y}l${dx} ${dy}l${n(-dx+(k%2?w:0))} ${n(-dy+(k%2?0:w))}Z`,'#2d3e52',.11)+line(`M${x} ${y}l${dx} ${dy}`,'#ffffff',.8,.47)
 }))
 const stampedLogo=`<g fill="${ink}" opacity=".9" font-family="Arial, sans-serif">
   <text x="51" y="94" font-size="53" font-weight="700" letter-spacing="1.6">${kind.toUpperCase()}</text>
   <path d="M53 110h96v3H53z"/><text x="53" y="133" font-size="14.5" letter-spacing="2.6" font-weight="600">Li-ion</text>
   <path d="M28 87h17v4H28zM34.5 80.5h4v17h-4zM454 87h17v4h-17z"/>
   <g transform="translate(401 70)"><rect x="0" y="0" width="25" height="38" rx="4" fill="none" stroke="${ink}" stroke-width="2.6"/>
   <rect x="7" y="-5" width="11" height="4" rx="1"/><path d="M15 4 5 21h7l-2 11 10-16h-7Z"/></g></g>`
 const lid=deck(-20,-6,540,190,84,3,'silver','side','end',4,'brush')+rim(84.1)+
   plane(84.1,r(7,.5,486,177,7,'polish')+r(9,3,482,172,6,'foil')+r(10,3,480,172,5,'brush')+
    line('M11 167V10Q11 5 16 5H484Q489 5 489 11','#fff',1.8,.79)+
    line('M12 167Q12 173 19 173H483Q489 173 489 166V11','#586374',1.45,.65)+wrinkles+stampedLogo)
 add('L6-3',lid,415)
 // At card size the original 2.3-unit speckles are only a fraction of a
 // pixel. Magnify a few filled pores on the same plane in isolated views.
 // Keep these drawings out of both assembly frames.
 function electrolyte(compact){
   const cols=compact?6:16,rows=compact?2:5
   const pores=repeat(cols*rows,j=>{
     const x=24+452*(j%cols+.31+rand()*.38)/cols
     const y=16+146*(Math.floor(j/cols)+.31+rand()*.38)/rows
     const size=n((compact?20:8)*(.49+rand()*.51))
     return `<g transform="translate(${n(x)} ${n(y)}) scale(${size})">`+
       '<circle r="1" fill="#104565" stroke="#dbf7ff" stroke-width=".14"/>'+
       '<circle cy=".1" r=".79" fill="#1678a7"/>'+
       path('M-.76 .14Q0 .67 .76 .14A.78 .78 0 0 1-.76 .14','#54caed')+
       line('M-.54 -.24Q-.4 -.59 .02 -.56','#f6ffff',.21)+'</g>'
   })
   return shapes.push(plane(32.4,pores))-1
 }
 const isolated={'L4-0':{detail:electrolyte(false),thumbnail:electrolyte(true)}}
 // The code and foil finish are product markings. Colour encodes chemistry
 // for comparison, not a claim about the visible hue of a particular brand.
 const scope=s=>s.replaceAll('id="','id="pc'+kind+'-').replaceAll('url(#','url(#pc'+kind+'-')
 return {defs:scope(defs),shapes:shapes.map(scope),frames,isolated}
}

const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const page=await browser.newPage()
 for(const kind of ['ncm','lfp']){
   const slug='battery-'+kind+'-pouch'
   const model=artwork(kind)
   const {defs,shapes,frames}=model
   const boxes=await page.evaluate(({defs,shapes})=>{
     const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
     svg.innerHTML='<defs>'+defs+'</defs>'+shapes.map(s=>'<g>'+s+'</g>').join('')
     document.body.replaceChildren(svg)
     return [...svg.children].slice(1).map(g=>{
       const {x,y,width,height}=g.getBBox()
       if(!width||!height)throw Error('empty layer')
       return [Math.floor(x)-1,Math.floor(y)-1,Math.ceil(width)+3,Math.ceil(height)+3]
     })
   },{defs,shapes})
   for(const frame of frames)for(const row of frame)row.push(...boxes[row[1]])
   const rows=frames[0],left=Math.min(...rows.map(a=>a[2]+a[4]))-8,top=Math.min(...rows.map(a=>a[3]+a[5]))-8
   const width=Math.max(...rows.map(a=>a[2]+a[4]+a[6]))-left+8,height=Math.max(...rows.map(a=>a[3]+a[5]+a[7]))-top+8
   const markup=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${left} ${top} ${width} ${height}"><defs>${defs}</defs>${rows.map(([,i,x,y])=>`<g transform="translate(${x} ${y})">${shapes[i]}</g>`).join('')}</svg>`
   const asset=await page.evaluate(async markup=>{
     const im=new Image()
     im.src=URL.createObjectURL(new Blob([markup],{type:'image/svg+xml'}))
     await im.decode()
     const c=document.createElement('canvas')
     c.width=1144;c.height=884
     const w=c.height*im.naturalWidth/im.naturalHeight
     c.getContext('2d').drawImage(im,(c.width-w)/2,0,w,c.height)
     return c.toDataURL('image/webp',.97).split(',')[1]
   },markup)
   fs.writeFileSync(root+'supply/thumbs/'+slug+'.webp',Buffer.from(asset,'base64'))
   fs.writeFileSync(root+'models/'+slug+'.json',JSON.stringify({gzip:gzipSync(JSON.stringify(model),{level:9}).toString('base64')}))
   fs.writeFileSync(root+'models/'+slug+'.svg',markup)
   console.log(slug,width,height,shapes.length,markup.length)
 }
}finally{await browser.close()}
