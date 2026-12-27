import {enhanceSocamm} from './native-socamm.mjs'
// Detail existing isometric faces, without assigning suppliers or inventing part numbers.
// A projected face keeps its original corners. Decoration is part of its parent mesh.
const n=v=>Math.round(v*10000)/10000
const times=(length,fn)=>Array.from({length},(_,i)=>fn(i)).join('')
const ink=f=>f[0]==='#'||f==='none'?f:'url(#ic-'+f+')'
const rect=(x,y,w,h,f,r=0,op=1)=>'<rect x="'+n(x)+'" y="'+n(y)+'" width="'+n(w)+'" height="'+n(h)+'" rx="'+r+'" fill="'+ink(f)+'" opacity="'+op+'"/>'
const dot=(x,y,r,f,op=1)=>'<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+r+'" fill="'+ink(f)+'" opacity="'+op+'"/>'
const line=(d,c,w=1,o=1)=>'<path d="'+d+'" fill="none" stroke="'+ink(c)+'" stroke-width="'+w+'" opacity="'+o+'" stroke-linejoin="round" stroke-linecap="round"/>'
const grad=(id,colors,dir='x2="90%" y2="70%"')=>'<linearGradient id="ic-'+id+'" '+dir+'>'+colors.map((v,i)=>'<stop offset="'+n(i/(colors.length-1))+'" stop-color="'+v+'"/>').join('')+'</linearGradient>'
const use=(id,x=0,y=0)=>'<use href="#ic-'+id+'" x="'+n(x)+'" y="'+n(y)+'"/>'
const symbol=(id,s)=>'<g id="ic-'+id+'">'+s+'</g>'
const label=(x,y,str,size,color,wide=0)=>'<text x="'+x+'" y="'+y+'" font-family="Arial, sans-serif" font-weight="600" font-size="'+size+'" fill="'+color+'"'+(wide?' textLength="'+wide+'" lengthAdjust="spacingAndGlyphs"':'')+'>'+str+'</text>'
const points=s=>s.split(' ').map(p=>p.split(',').map(Number))
function project([a,b,,d],content){
 const [x,y]=a
 return '<g transform="matrix('+[b[0]-x,b[1]-y,d[0]-x,d[1]-y].map(v=>n(v/100)).join(' ')+' '+x+' '+y+')">'+content+'</g>'
}
function surfaces(svg){
 return [...svg.matchAll(/<polygon points="([^"]+)" fill="([^"]+)"/g)].map(([,s,f])=>({p:points(s),f}))
}
const tops=s=>surfaces(s).filter(({p})=>p.length===4&&new Set(p.map(a=>a[0])).size>2&&p[0][1]<p[1][1]&&p[1][1]<p[2][1]&&p[3][0]<p[0][0])
const span=(p,axis=0)=>Math.max(...p.map(a=>a[axis]))-Math.min(...p.map(a=>a[axis]))
const indices=(m,k)=>[...new Set(m.frames.flat().filter(r=>r[0]===k).map(r=>r[1]))]
const each=(m,k,fn)=>{for(const i of indices(m,k))m.shapes[i]=fn(m.shapes[i],i)}
function materials(){
 let seed=53431
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const specks=times(2,i=>line(times(104,()=>'M'+n(rng()*19)+' '+n(rng()*19)+'l.15 .06'),i?'#d2d3c5':'#0c1012',.36,i ? .21 : .34))
 const polish=times(22,()=>line('M0 '+n(rng()*7)+'h20',rng()>.5?'#fff':'#21232a',.07,.23))
 return grad('mold',['#494b4c','#393b3e','#313236','#383a3b','#2b2c2e'])+
 grad('edge',['#242629','#323338','#191a1e','#25282a'],'x1="0" y1="100%" x2="100%" y2="0"')+
 grad('lip',['#777b7e','#545659','#989d9e','#414343'])+
 grad('silicon',['#475664','#7b8795','#565f78','#303e52','#676d85','#4e646f'])+
 grad('metal',['#838685','#dadad5','#b4b6b4','#f3f1e8','#9a9c9d'])+
 grad('gold',['#957040','#ffe3a0','#b99152','#f5cd75'])+
 grad('pcb',['#194d43','#357766','#284c44','#193e38'])+
 '<radialGradient id="ic-ball" cx=".32" cy=".26" r=".72"><stop stop-color="#fff"/><stop offset=".35" stop-color="#b7bec1"/><stop offset=".73" stop-color="#676e74"/><stop offset="1" stop-color="#242a2e"/></radialGradient>'+
 '<radialGradient id="ic-pin" cx=".65" cy=".72" r=".78"><stop stop-color="#666766"/><stop offset=".49" stop-color="#454647"/><stop offset="1" stop-color="#121417"/></radialGradient>'+
 '<pattern id="ic-grain" width="19" height="19" patternUnits="userSpaceOnUse">'+specks+'</pattern>'+
 '<pattern id="ic-brush" width="20" height="7" patternUnits="userSpaceOnUse">'+polish+'</pattern>'
}
// No serial, date, QR payload or manufacturer is implied by the laser etching.
function pin(x=10,y=11,r=3.2) {
 return dot(x+.35,y+.55,r+.25,'#adafac',.58)+dot(x,y,r,'pin')+dot(x-.35,y-.6,r*.63,'#171b1f',.5)
}
function cap(name,sub='',wide=56){
 return rect(0,0,100,100,'edge',3)+rect(.6,.7,98.7,98.6,'lip',2.7)+
 rect(1.2,1.5,97.3,97.2,'mold',2.4)+rect(1.2,1.5,97.3,97.2,'grain',2.4)+
 line('M2 84V5Q2 2 5 2H91','#e2e4db',.42,.45)+
 line('M98 8V95Q98 98 95 98H4','#121617',.58,.82)+
 pin()+(name?label(13,sub?48:55,name,12,'#bdbfb7',wide):'')+
 (sub?label(13.5,62,sub,8.7,'#919690'): '')+
 line('M8 83v8h7','#929590',.87,.72)
}
// Front and right sides of a moulded package. The laminate and ball seam
// remain thinner on the board than in the exploded inspection frame.
function lpddr(p,assembled){
 const [a,b,c,d]=p,z=assembled?1.2:4.4
 const side=(start,end,right)=>{
  const [x,y]=start,dx=end[0]-x,dy=end[1]-y
  return '<g transform="matrix('+[n(dx/100),n(dy/100),0,n(z/10),x,y].join(' ')+')">'+
   rect(0,0,100,8.6,right?'#16191b':'#2c2f32')+
   rect(.2,.4,99.6,6.3,right?'#202225':'edge',.28)+
   line('M.6 6.68H99.4','#101315',.52)+
   rect(.1,7,99.8,1.55,right?'#193731':'#335247')+
   rect(.3,7.15,99.4,.22,'gold',0,.77)+
   times(11,i=>rect(4.7+i*9,7.38,.67,.86,'#bd955a',.06,.84))+
   line('M0 8.68H100','#12181a',.27)+'</g>'
 }
 const balls=(start,end,count)=>times(count,i=>{
  const t=.052+.896*i/(count-1)
  return dot(start[0]+(end[0]-start[0])*t,start[1]+(end[1]-start[1])*t+z*.878,assembled ? .155 : .561,'ball')
 })
 return balls(d,c,15)+balls(c,b,12)+side(d,c,false)+side(c,b,true)+
 project([a,b,c,d],use('lp'))+
 line('M'+d.join(' ')+'L'+c.join(' ')+'L'+b.join(' '),'#8a8c8c',.11,.73)
}
function dgx(m){
 m.defs+=symbol('lp',cap('LPDDR5X','16 GB',62))
 for(const [j,frame] of m.frames.entries()){
  const rows=frame.filter(r=>r[0]==='L5-4')
  const polygons=rows.flatMap(r=>tops(m.shapes[r[1]]).map(t=>t.p))
  if(polygons.length!==8||8%rows.length)throw Error('DGX memory source changed')
  const group=8/rows.length
  rows.forEach((r,i)=>{m.shapes[r[1]]=polygons.slice(i*group,i*group+group).map(p=>lpddr(p,j===1)).join('')})
 }
}
export const chipModels=new Set(['semiconductor-socamm','ai-dgx-spark','semiconductor-ddr5-rdimm','semiconductor-nvme-ssd','ai-enterprise-ssd','semiconductor-npu-card','semiconductor-cowos','semiconductor-hbm','semiconductor-hbm4','ai-nand','ai-socket','ai-pcb'])
export function enhanceChips(slug,model){
 if(slug==='semiconductor-socamm')return enhanceSocamm(model)
 model.defs+=materials()
 if(slug==='ai-dgx-spark'){dgx(model);sparkDetails(model)}
 if(slug==='semiconductor-nvme-ssd')nvme(model)
 if(slug==='semiconductor-ddr5-rdimm')rdimm(model)
 if(slug==='ai-enterprise-ssd')serverSSD(model)
 if(slug==='semiconductor-npu-card')accelerator(model)
 if(slug==='semiconductor-cowos')cowos(model)
 if(slug==='semiconductor-hbm'||slug==='semiconductor-hbm4')memoryStack(model)
 if(slug==='ai-nand')nand(model)
 if(slug==='ai-socket')socket(model)
 if(slug==='ai-pcb')pcb(model)
}

// Fine dicing bevel, reflected light on bare silicon and the edges of the passivation film.
// The reflections contain no floorplan or additional memory cells.
function wafer(){
 return rect(0,0,100,100,'#222d37',.85)+rect(.65,.65,98.7,98.7,'metal',.6)+
 rect(1.3,1.3,97.4,97.4,'silicon',.48)+rect(1.5,1.5,97,97,'brush',0,.17)+
 line('M3 95V3H95M97 4V97H6','#b7d7e0',.38,.6)+
 line('M4 88V4H89M96 9V96H9','#162836',.3,.85)+
 line('M5 25V5H37M95 69V95H55','#bca675',.23,.73)+
 times(4,i=>'<g transform="rotate('+i*90+' 50 50)">'+line('M8 7H7V8M6 12V6H12','#f7e7b9',.37,.93)+
 times(9,u=>rect(16+u*2.1,2.25,1.05,.55,'gold',0,.74))+'</g>')
}
// Lift the original labels from the steel and replace the anonymous bars.
function sparkDetails(m){
 const a=m.shapes
 m.defs+=symbol('die',wafer())
 const cpu=tops(a[1180])[0].p
 a[733]+=project(cpu.map(([x,y])=>[x,y-5.4]),use('die'))
 for(const i of [1180,1182,738])a[i]+=project(tops(a[i])[0].p,use('die'))
 const gpu=tops(a[738])[0].p
 a[741]=project(gpu,line('M9 80v10h10M84 10h6v6','#dee1df',.5,.62))
 a[742]=project(gpu,label(11,56,'GB10',10.7,'#c6ccd3',31))
 const nic=[[206.6,651.3],[242.6,672],[207,692.7],[171,672]]
 const inside=(f)=>'<g transform="translate(4 4) scale(.92)">'+f+'</g>'
 a[730]=a[730].replace(/<text[^>]+>[^<]*<\/text>/,'')+
   project(nic,inside(rect(0,0,100,100,'metal',8,.9)+rect(0,0,100,100,'brush',8,.94)))
 a[731]=project(nic,label(17,51,'CONNECTX-7',8.1,'#575a59',65))
 a[732]=project(nic,pin(13,14,1.9)+line('M22 87H13V78','#828581',.66))
 // The GB10 substrate has an outer line of plated vias. Keep the die area clear.
 const sub=tops(a[1167])[0].p
 const finish=rect(1,1,98,98,'grain',1.2,.46)+line('M3 3H94L97 6V97H4L3 96Z','#81b9bb',.26,.74)+
 times(4,i=>'<g transform="rotate('+i*90+' 50 50)">'+times(26,j=>dot(8+j*3.31,4.65,.43,'gold',.93))+
 line('M6 16V6H19M30 7H91V23','#70b0b1',.34,.7)+'</g>')+
 '<path d="M4 4h4L4 8Z" fill="#f6ce71"/>'
 a[712]+=project(sub.map(([x,y])=>[x,y-2.8]),finish)
 a[1167]+=project(sub,finish)
 for(const i of [31,42]){
  const p=tops(a[i])[0].p
  a[i]=a[i].replace(/<path [^>]*fill="#8d939b"[^>]*\/>/g,'')+project(p,cap('',''))
 }
 a[45]=[31,42].map(i=>project(tops(a[i])[0].p,line('M87 79v11H76','#9da098',.8))).join('')
 // Original power devices used clusters of two or three heavy strokes as text.
 // Replace only these marks, keeping the original projected component boundaries.
 for(const k of ['L3-1','L3-2','L3-3','L3-4'])each(m,k,s=>s.replace(/<path d="([^"]+)" fill="(#5c4c36|#4a5058|#30353c|#bcd3e6|#2f3339|#3f444b)"[^>]*\/>/g,(old,d,c)=>{
    const pts=d.split('M').slice(1).map(v=>v.split('L')[0].split(' ').map(Number))
    let last=null
    return pts.map(([x,y])=>{
      if(last&&Math.hypot(last[0]-x,last[1]-y)<9)return ''
      last=[x,y]
      return '<g transform="translate('+x+' '+y+') scale(1 .58)">'+dot(0,0,.65,c,.76)+dot(.06,.18,.29,'#d0d1cb',.54)+'</g>'
    }).join('')||old
 }))
}
function nvme(m){
 for(const [k,name,sub] of [['L2-0','NAND','1 TB'],['L2-1','NAND','1 TB'],['L3-0','LPDDR4','2 GB'],['L4-0','PMIC','']]){
  each(m,k,s=>{
   const p=tops(s)[0].p
   const h=Math.max(...surfaces(s).flatMap(a=>a.p.map(q=>q[1])))-p[2][1]
   const pad=(x1,x2,shade)=>{
    const [x,y]=p[x1],[u,v]=p[x2]
    return '<g transform="matrix('+[n((u-x)/100),n((v-y)/100),0,n(h/100),x,y].join(' ')+')">'+
     rect(0,0,100,99,shade)+rect(0,1,100,75,'grain',0,.43)+
     rect(0,78,100,20,'#172822')+rect(0,82,100,9,'pcb')+rect(0,91,100,1.5,'gold',0,.79)+
     times(13,i=>rect(4+i*7.6,81,.65,9,'#a2814e',0,.83))+'</g>'
   }
   return pad(3,2,'edge')+pad(2,1,'#202326')+project(p,cap(name,sub,name==='LPDDR4'?58:43))
  })
 }
}
function rdimm(m){
 // Front packages are seen face-on. The other side shows the contact lands.
 m.defs+=symbol('land',rect(1,1,98,98,'pcb',1)+
   line('M5 94V5H95V95H5Z','#83a78c',.72,.89)+
   // data/pages/rdimm/draw.js. Six columns of 13 contact lands plus four supports.
   [-4,-3,-2,2,3,4].map(i=>times(13,j=>dot(50+i*80/9.5,50+(j-6)*80/11,1.83,'gold',.9))).join('')+
   [-1,1].map(i=>[-1,1].map(j=>dot(50+i*400/9.5,50+j*480/11,1.74,'#99ad87')).join('')).join('')+
   rect(45,23,10,54,'#123e35',1.8,.68))+
   symbol('dimm',cap('DDR5','',42))+symbol('ddr-die',wafer())
 for(const [k,key] of [['L2-0','land'],['L2-1','land'],['L6-0','dimm'],['L6-1','dimm'],['L4-0','rcd'],['L1-0','pmic']]){
  each(m,k,s=>{
    const faces=surfaces(s).filter(({p,f})=>p.length===4&&p[1][0]>p[0][0]&&p[2][0]===p[1][0]&&p[2][1]-p[1][1]>10&&span(p)>9&&f.startsWith('url('))
    const work=faces.filter(({f})=>{
      const color=m.defs.split('id="'+f.slice(5,-1)+'"')[1]?.match(/stop-color="([^"]+)"/)?.[1]
      if(key==='rcd')return color==='#50535a'
      if(key==='land')return color==='#46765d'
      return true
    })
    if(!work.length)return s
    const content=key==='rcd'?cap('RCD','',32):key==='pmic'?cap('PMIC','',42):use(key)
    return s.replace(/<path [^>]+fill="(#7d828e|#5e626b)"[^>]*\/>/g,'')+work.map(({p})=>project(p,content)).join('')
  })
 }
 // The fourth column includes both split polygons and a compound path.
 // Reassemble their common plane before adding the finish once per die.
 for(const [j,frame] of m.frames.entries()){
  const grouped=new Map()
  for(const [,i] of frame.filter(r=>r[0]==='L5-0')){
   const s=m.shapes[i]
   for(const [,data,id] of s.matchAll(/<(?:polygon points|path d)="([^"]+)" fill="url\(#(u\d+)\)"/g)){
    const xy=[...data.matchAll(/([\d.]+)[ ,]([\d.]+)/g)].map(z=>[+z[1],+z[2]])
    if(span(xy,1)<15)continue
    if(!grouped.has(id))grouped.set(id,{xy:[]})
    const face=grouped.get(id)
    face.i=i;face.xy.push(...xy)
   }
  }
  if(!j&&grouped.size!==20)throw Error('RDIMM die count changed')
  for(const {i,xy} of grouped.values()){
    const a=xy.sort((u,v)=>u[1]-v[1])[0],c=xy.at(-1)
    const b=[c[0],a[1]+(c[0]-a[0])/Math.sqrt(3)],d=[a[0],c[1]-(c[0]-a[0])/Math.sqrt(3)]
    m.shapes[i]+=project([a,b,c,d],use('ddr-die'))
  }
 }
}
// A projected face may be split into several fragments for occlusion. The
// source renderer gives all fragments of a package the same gradient.
function hull(parts){
 const uv=parts.flatMap(s=>s.p.map(([x,y])=>[y+x/Math.sqrt(3),y-x/Math.sqrt(3)]))
 const u=uv.map(p=>p[0]),v=uv.map(p=>p[1]),l=Math.min(...u),r=Math.max(...u),b=Math.max(...v),t=Math.min(...v)
 return [[l,t],[r,t],[r,b],[l,b]].map(([u,v])=>[n((u-v)*Math.sqrt(3)/2),n((u+v)/2)])
}
function serverSSD(m){
 m.defs+=symbol('nand',cap('NAND','',43))+symbol('dram',cap('DRAM','',41))
 for(const [k,sym] of [['L2-2','dram'],['L2-3','nand'],['L5-1','nand']]){
  for(const frame of m.frames){
   const byFill=new Map(),extras=[]
   for(const [,i] of frame.filter(r=>r[0]===k)){
    const s=m.shapes[i]
    for(const {p,f} of surfaces(s)){
     if(!f.startsWith('url(')||new Set(p.map(v=>v[0])).size<3)continue
     if(!byFill.has(f))byFill.set(f,[])
     byFill.get(f).push({p,i})
    }
    const stripped=s.replace(/<(?:path|polygon) [^>]*fill="(#83878f|#575a61)"[^>]*\/>/g,'')
    if(!stripped)extras.push(i)
    else m.shapes[i]=stripped
   }
   const faces=[...byFill.values()].map(parts=>({p:hull(parts),i:parts.at(-1).i})).filter(o=>span(o.p)>50)
   for(const {p,i} of faces)m.shapes[i]+=project(p,use(sym))
   // Some original shapes contained only the old marking. Keep their indices
   // for the assembly motion by drawing the lower mould witness marks there.
   extras.forEach((i,j)=>{
    const art=faces.filter((_,t)=>t%extras.length===j).map(({p})=>project(p,dot(91,90,1.65,'pin'))).join('')
    if(!art)throw Error('Check the source of '+k)
    m.shapes[i]=art
   })
  }
 }
}

// A passivation perimeter and the narrow scribe lane follow the outer die.
// The die outline and stack height determine the number of interfaces.
function rim(){
 return line('M1 88V1H99V99H1V88','#e2e5dc',.35,.9)+
  line('M1.7 89V1.7H98.3V98.3H1.7Z','#24303c',.48,.91)+
  line('M2.45 15V2.45H21M80 97.55H97.55V82','gold',.44,.87)+
  times(4,i=>'<g transform="rotate('+i*90+' 50 50)">'+
    times(11,j=>rect(14+j*2.1,1.3,.94,.86,'gold',0,.94)+rect(53+j*2.7,1.3,1.4,.86,'#c9d7dc',0,.87))+
    line('M4 6V4H6M9 3H3V9','#283542',.42,.81)+'</g>')
}
function stackLid(){
 return rect(0,0,100,100,'silicon',.66,.81)+rect(.6,.6,98.8,98.8,'brush',0,.33)+
   rim()+line('M8 8V92H92V8Z','#9cb9c5',.38,.7)+
   line('M8 90H86M91 58V10H15','#1e2f38',.28,.7)+dot(5,5,1.15,'gold')
}
function accelerator(m){
 const a=m.shapes,face=tops(a[1661])[0].p
 const name=label(13,49,'FURIOSA',9.35,'#e0e4e3',48)
 a[1661]+=project(face,wafer())
 a[1670]=project(face,name)
 // Each old piece of engraving keeps a visible element for selection and motion.
 const marks=[pin(10,10,1.8),line('M12 72v15h16','#c7cecf',.51),line('M80 88h8v-8','#adb2b6',.59),
  line('M90 29V10H71','#ecddac',.38),dot(88,12,1.2,'gold')]
 ;[1672,1676,1677,1680,1683].forEach((i,j)=>{a[i]=project(face,marks[j])})
 const closed=tops(a[2541])[0].p
 a[2592]=project(closed,wafer()+name+marks.join(''))
 each(m,'L5-1',s=>s+tops(s).filter(t=>t.f==='#838b9d').map(t=>project(t.p,stackLid())).join(''))
}
function cowos(m){
 m.defs+=symbol('lid',stackLid())
 for(const k of ['L4-0','L4-3'])each(m,k,s=>{
  // These stacks share a single SVG group. Put the top in place before
  // the faces of the next stack so the nearer one still occludes it.
  let p
  return s.replace(/<polygon points="([^"]+)" fill="(#505057|url\(#nM\))"[^>]*\/>/g,(item,pts,f)=>{
   if(f==='#505057'){p=points(pts);return item}
   return p?item+project(p,use('lid')):item
  })
 })
 for(const k of ['L4-1','L4-2'])each(m,k,s=>{
  const p=tops(s).find(t=>t.f==='#b2b8c3').p
  return s+project(p,rect(0,0,100,100,'silicon',.5,.84)+rect(1,1,98,98,'brush',0,.34)+rim())
 })
}
function memoryStack(m){
 m.defs+=symbol('passivation',rect(0,0,100,100,'silicon',0,.34)+rect(.5,.5,99,99,'brush',0,.28)+rim())
 const keys=new Set(m.frames[0].map(r=>r[0]).filter(k=>k.startsWith('L4-')||k==='L3-2'))
 for(const k of keys)each(m,k,s=>{
   const t=tops(s).find(t=>t.f==='#b0b4be'||t.f==='#98a5cd')
   return t?s+project(t.p,use('passivation')):s
 })
 // In the assembled frame the rear walls of the encapsulant sit BEHIND
 // the stack. Only the lip above the top die is visible. Retain the full
 // walls in the exploded/isolated frame, where the stack is outside.
 const closed=m.frames[1],wall=closed.find(r=>r[0]==='L5-0')
 const top=closed.filter(r=>r[0].startsWith('L4-')).at(-1)
 const die=tops(m.shapes[top[1]]).find(t=>t.f==='#b0b4be')
 const lip=m.shapes[wall[1]].replace(/<polygon points="([^"]+)" fill="(#2a2c31|#202226)"\/>/g,(_,pts,f)=>{
   const [, ,b,a]=points(pts)
   const depth=die.p[0][1]+top[3]-wall[3]-a[1]
   if(!(depth>0&&depth<5))throw Error('Unexpected HBM stack height')
   return '<polygon points="'+[[a[0],n(a[1]+depth)],[b[0],n(b[1]+depth)],b,a].join(' ')+'" fill="'+f+'"/>'
 })
 if(lip===m.shapes[wall[1]])throw Error('Unexpected HBM encapsulant')
 wall[1]=m.shapes.push(lip)-1
}
function nand(m){
 each(m,'L1-1',s=>{
   const p=tops(s).filter(t=>t.f==='#73749c').at(-1).p
   return s+project(p,rect(0,0,100,100,'silicon',.4,.48)+rect(1,1,98,98,'brush',0,.28)+rim())
 })
}
function socket(m){
 const a=m.shapes
 const p=tops(a[173]).find(t=>t.f==='url(#u19)').p
 a[173]+=project(p,wafer())
 // The closed chip has cut sections, so keep that shape and the original cuts.
 for(const i of [419,421,423,425])a[i]=a[i].replaceAll('url(#u67)','url(#ic-silicon)')
}
function pcb(m){
 const s=m.shapes[391],t=surfaces(s).find(t=>t.f==='url(#u56)')
 const bevel=points('379.6,656.6 423.7,682.1 380.4,707.1 336.3,681.6')
 if(t)m.shapes[391]=s+project(bevel,rect(6,6,88,88,'brush',3,.8)+line('M9 15V9H15M86 91H91V86','#303537',.62,.85)+pin(12,12,1.42))
}
