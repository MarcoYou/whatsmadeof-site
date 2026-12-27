// Build-time adapter for the project's original, trusted inline drawings.
// Preserve coordinates immediately before their isometric projection, including
// each die's MAP. Rebuild primitives before the SVG-only hidden-face pass.
import {runInNewContext} from 'node:vm'

function color(c){
  if(!c || typeof c!=='string')return null
  if(/^#[0-9a-f]{6}$/i.test(c))return c
  if(/^#[0-9a-f]{3}$/i.test(c))return '#'+[...c.slice(1)].map(x=>x+x).join('')
  if(/^rgba?\(/i.test(c))return '#'+c.slice(c.indexOf('(')+1).split(',').slice(0,3).map(x=>Math.round(parseFloat(x)).toString(16).padStart(2,'0')).join('')
  return null
}
function point(a,x,y,z){a.xyz=[x,y,z];return a}
function stub(){
  return {childNodes:[],classList:{toggle(){},add(){},remove(){},contains(){return false}},style:{},dataset:{},
    appendChild:x=>x,insertBefore:x=>x,setAttribute(){},getAttribute(){return ''},
    querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},remove(){}}
}
function box(g,a,b,c){
  const A=a.xyz,B=b.xyz,lo=A.map((n,i)=>Math.min(n,B[i])),size=A.map((n,i)=>Math.abs(n-B[i]))
  for(const i of [0,1,2])if(!size[i])size[i]=0.04
  add(g,'b',c,...lo,...size)
}
function add(g,t,c,...nums){
  const co=color(c)
  if(g?.shapes&&co&&nums.every(Number.isFinite))g.shapes.push([t,co,...nums])
}
function wire(g,q,r,c){
  if(q.length<2 || !q.every(p=>p?.length===3))return
  const a=[q[0]]
  for(let i=1;i<q.length;i++)if(!q[i].every((n,j)=>n===q[i-1][j]))a.push(q[i])
  if(a.length>1)add(g,'l',c,r,...a.flat())
}
// Split only curved quads and concave contours. Project onto the dominant
// plane for ear clipping but emit the original unprojected XYZ vertices.
function face(g,q,c){
  if(!g?.shapes||!color(c)||q.length<3||!q.every(p=>p?.length===3))return
  const p=Array.from(q).filter((v,i)=>v.some((x,k)=>Math.abs(x-q[(i+1)%q.length][k])>1e-7))
  if(p.length<3)return
  const n=[0,0,0]
  for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length]
    n[0]+=(a[1]-b[1])*(a[2]+b[2])
    n[1]+=(a[2]-b[2])*(a[0]+b[0])
    n[2]+=(a[0]-b[0])*(a[1]+b[1])
  }
  const len=Math.hypot(...n)
  if(len<1e-7)return
  const k=n.map(Math.abs).indexOf(Math.max(...n.map(Math.abs))),X=(k+1)%3,Y=(k+2)%3,sign=Math.sign(n[k])
  const area=(a,b,d)=>sign*((b[X]-a[X])*(d[Y]-a[Y])-(b[Y]-a[Y])*(d[X]-a[X]))
  const isConvex=()=>p.every((a,i)=>area(a,p[(i+1)%p.length],p[(i+2)%p.length])>=-1e-7)
  const offset=p[0][0]*n[0]+p[0][1]*n[1]+p[0][2]*n[2]
  const curved=p.some(a=>Math.abs(a[0]*n[0]+a[1]*n[1]+a[2]*n[2]-offset)>1e-4*len)
  while(p.length>3&&(curved||!isConvex())){
    const i=p.findIndex((b,i)=>{
      const a=p[(i+p.length-1)%p.length],d=p[(i+1)%p.length]
      if(area(a,b,d)<=1e-7)return false
      return !p.some(x=>x!==a&&x!==b&&x!==d&&area(a,b,x)>=0&&area(b,d,x)>=0&&area(d,a,x)>=0)
    })
    if(i<0)return
    add(g,'p',c,...p[(i+p.length-1)%p.length],...p[i],...p[(i+1)%p.length])
    p.splice(i,1)
  }
  if(p.length===3&&Math.abs(area(...p))<1e-7)return
  add(g,'p',c,...p.flat())
}
function el(t,a={},p){
  const g=stub()
  if(a.class==='sub')g.shapes=[]
  else if(!/(?:^| )(?:oa|shell-op)(?: |$)/.test(a.class))g.shapes=p?.shapes
  if(!g.shapes||!Array.isArray(a.points))return g
  if(t==='polygon'&&color(a.fill))face(g,a.points.map(v=>v.xyz),a.fill)
  else if(t==='polyline'&&a['stroke-width']>=1)wire(g,a.points.map(v=>v.xyz),a['stroke-width']*.5,a.stroke)
  return g
}
function cyl(g,a,b,r,c){
  if(a[0]===b[0]&&a[1]===b[1])add(g,'c',c,a[0],a[1],Math.min(a[2],b[2]),r,r,Math.abs(a[2]-b[2])||.04)
  else wire(g,[a,b],r,c)
}
function outline(g,x0,x1,y0,y1,z0,z1){
  for(const x of [x0,x1])for(const y of [y0,y1])wire(g,[[x,y,z0],[x,y,z1]],.55,'#9aa0aa')
  for(const z of [z0,z1])wire(g,[[x0,y0,z],[x0,y1,z],[x1,y1,z],[x1,y0,z],[x0,y0,z]],.55,'#9aa0aa')
}
// For cylindrical walls and the cover lip, pair matching arc vertices instead
// of triangulating the projected outline across the hollow centre.
function strip(g,a,b,c){
  for(let j=1;j<a.length;j++)face(g,[a[j-1],a[j],b[j],b[j-1]].map(p=>p.xyz),c)
}
function instrument(code){
  const stop=code.indexOf('const tn=document')
  if(stop<0)throw Error('Missing end of inline drawing')
  return code.slice(0,stop)
    .replace('[OX+(x-y)*C,OY+(x+y)*S-z]',' __point([OX+(x-y)*C,OY+(x+y)*S-z],x,y,z)')
    .replace(/const pt=a=>[^;]+;/,'const pt=a=>a;')
    .replace(/function el\(t,a,p\)\{/,'$&return __el(t,a,p);')
    .replace(/function box\(g,x0,x1,y0,y1,z0,z1,m\)\{/,'$&return __box(g,P(x0,y0,z0),P(x1,y1,z1),m.t);')
    .replace('function ball(g,x,y,z,r){',"$&return __add(g,'s','#b7bec6',...P(x,y,z).xyz,r);")
    .replace('function dot(g,x,y,z,r,f){',"$&return r>=.7&&__add(g,'c',f,...P(x,y,z).xyz,r,r,.1);")
    .replace('function ln(g,a,b,s,w,x){',"$&if(w>=1)__wire(g,[a.xyz,b.xyz],w*.5,s);")
    .replace('function cyl(g,cx,cy,r,z0,z1,m,n){','$&return __cyl(g,[cx,cy,z0],[cx,cy,z1],r,m.t);')
    .replace('function cylM(g,x,y,z0,z1,r,col,top){','$&return __cyl(g,P(x,y,z0).xyz,P(x,y,z1).xyz,r,top||col);')
    .replace('function cyl3(g,c0,c1,e1,e2,r,m,o){','$&return __cyl(g,c0,c1,r,m.t);')
    .replace('function rod(g,a,b,r,f){','$&return __cyl(g,a,b,r,f);')
    .replace('function pipe(g,q,r,c,o){','$&return __wire(g,q,r,c);')
    .replace('function pipe(g,q,r,col,o){','$&return __wire(g,q,r,col);')
    .replace('function push(g,q3,off,nf,col,o){','$&__face(g,q3.map(p=>p.map((v,j)=>v+off[j])),col);')
    .replace('function wire(g,x0,x1,y0,y1,z0,z1){', '$&return __outline(g,x0,x1,y0,y1,z0,z1);')
    .replace('function obox(g,x0,x1,b,s0,s1,a0,a1,m,o){',`$&
      const p=(x,s,a)=>BP(x,b,s,a)
      for(const x of [x0,x1])__face(g,[p(x,s0,a0),p(x,s0,a1),p(x,s1,a1),p(x,s1,a0)],m.t)
      for(const s of [s0,s1])__face(g,[p(x0,s,a0),p(x1,s,a0),p(x1,s,a1),p(x0,s,a1)],m.t)
      for(const a of [a0,a1])__face(g,[p(x0,s0,a),p(x1,s0,a),p(x1,s1,a),p(x0,s1,a)],m.t)
      return;`)
    .replace('function tube(g,x0,x1,y0,y1,t,z0,z1,m,wire){',`$&
      for(const x of [x0,x1-t])box(g,x,x+t,y0,y1,z0,z1,m)
      for(const y of [y0,y1-t])box(g,x0+t,x1-t,y,y+t,z0,z1,m)
      if(wire)for(let z=z0+2.4;z<z1-1;z+=wire)__wire(g,[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],[x0,y0,z]],.22,m.r)
      return;`)
    .replace('wz0=z0+t,wz1=z1-t;', `$&
      for(const x of [x0,x1-t])box(g,x,x+t,y0,y1,z0,z1,m)
      for(const z of [z0,z1-t])box(g,x0+t,x1-t,y0,y1,z,z+t,m)
      return;`)
    .replace(/const cylS=\(g,r,a0,a1,z0,z1,f,o\)=>[^;]+;/,
      'const cylS=(g,r,a0,a1,z0,z1,f,o)=>__strip(g,arc(r,a0,a1,z0),arc(r,a0,a1,z1),f);')
    .replace(/const ringT=\(g,r0,r1,a0,a1,z,f,o\)=>[^;]+;/,
      'const ringT=(g,r0,r1,a0,a1,z,f,o)=>__strip(g,arc(r0,a0,a1,z),arc(r1,a0,a1,z),f);')
    .replace('function prism(g,fp,z0,z1,m){','$&__face(g,fp.map(p=>[...p,z0]),m.t);')
    .replace('if(nx+ny>0)poly(g,','poly(g,')
    // Complete full shafts that the fixed engine drew as front half shells.
    .replace('function rev(B,prof,a0,a1,col,o){', '$&if(a0===-45&&a1===135)a1=315;')
    .replace('function ann(B,x,r0,r1,a0,a1,col,o){', '$&if(a0===-45&&a1===135)a1=315;')
    .replace('function vc(g,x,y,z0,z1,r,c,r1){','$&if(!r1||r1===r)return __cyl(g,[x,y,z0],[x,y,z1],r,c);')
    .replace('function revZ(g,x,y,prof,col,o){', `$&
       if(prof.length===2&&prof[0][1]===prof[1][1]&&prof[0][1]>0)
         return __cyl(g,[x,y,prof[0][0]],[x,y,prof[1][0]],prof[0][1],col)
       if(!o?.open&&prof[0][1]>.2)ring(g,x,y,prof[0][0],prof[0][1],col);`)
    .replace('const ringTop=(g,r0,r1,z,a0,a1,c,o)=>{',
      '$&return __strip(g,arc(r0,z,a0,a1).map(PP),arc(r1,z,a0,a1).map(PP),c);')
    .replace('function ring(g,cx,cy,r0,r1,z0,z1,m,n){',`$&
       const ringAt=r=>circ(cx,cy,r,n||64).map(([x,y])=>P(x,y,z0))
       const close=q=>[...q,q[0]]
       __strip(g,close(ringAt(r0)),close(ringAt(r1)),m.t);`)
    .replace('face(g,q.map((_,i)=>p(x1,i)),lit(col,[1,0,0]));',
      '$&__face(g,q.map((_,i)=>p(x0,i)),col);')
    .replace('function lit(h,n,thin){','$&return h;')
    .replace('const vis=n=>n[0]+n[1]+n[2]>1e-6','const vis=n=>true')
    // Recover nozzle offsets applied via an SVG translation in the flat view.
    .replace('function canCyl(g,a,t0,t1,r0,r1,col,cls,face){',
      'function canCyl(g,a,t0,t1,r0,r1,col,cls,face,du=0,dv=0){')
    .replace('for(let i=0;i<n;i++){const j=(i+1)%n,m=canP', `if(du||dv){
      const delta=canP(a,46,du,dv).map((v,i)=>v-canP(a,46,0,0)[i])
      for(const p of [...A,...Z])delta.forEach((v,i)=>p[i]+=v)
    }
    for(let i=0;i<n;i++){const j=(i+1)%n,m=canP`)
    .replace("K.stD,'','#5a6068').setAttribute", "K.stD,'','#5a6068',4.7*Math.cos(q),4.7*Math.sin(q)).setAttribute")
    .replace('rev(D,out,315,360,K.red)', 'rev(D,out,180,360,K.red)')
    .replace('rev(D,out,90,135,K.red)', 'rev(D,out,90,180,K.red)')
    .replace('if(o.lim){rt=Math.min(rt,o.lim(x,f));if(rh>rt-1)return;}','')
    .replace('if(Math.cos(f)<.15&&o.hid)' ,'if(false)')
    .replace('if(inner?v>=0:v<=0)continue;','')
    .replace('if(c+s<=0)continue;','')
    .replace('if(Math.cos(m)+Math.sin(m)<-.05)continue;','')
    +'\nglobalThis.out=LAYERS;globalThis.gap=GAP;}'
}

export function legacy(slug,html){
  const code=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).find(s=>s.includes('function sub(L,name,spec,sw,'))
  if(!code)throw Error('Missing inline drawing: '+slug)
  const context={document:{getElementById:stub,createElementNS:stub,createElement:stub,querySelectorAll:()=>[]},
    __strip:strip,__outline:outline,__point:point,__el:el,__add:add,__box:box,__wire:wire,__cyl:cyl,__face:face}
  runInNewContext(instrument(code),context,{filename:slug+'.inline.js',timeout:12000,contextCodeGeneration:{strings:false,wasm:false}})
  const rows=[],explicit=code.includes("L.exv")
  for(const [i,L] of context.out.entries())for(const [j,s] of L.subs.entries()){
    const z=explicit||L.fixed?0:i*context.gap+(/^semiconductor-hbm/.test(slug)&&i===5?64:0)
    const d=s.exv||L.exv||[0,0,z]
    const row=['L'+i+'-'+j,[...d],...s.g.shapes]
    for(const [g] of s.more||[])row.push(...g.shapes)
    // Alternate cutaway layers can repeat exactly the same face.
    const uniq=new Map()
    for(const shape of row.slice(2))uniq.set(shape.join(','),shape)
    if(!uniq.size)throw Error(slug+' '+row[0]+': no recoverable 3D geometry')
    rows.push([row[0],row[1],...uniq.values()])
  }
  return rows
}
