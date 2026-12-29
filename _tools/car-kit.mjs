// Drawing tools for a whole vehicle. Everything is given in millimetres:
// x to the left of the car, y to the nose, z up from the ground.
// One drawing unit is 20 mm, as in the other car.
const K=1/20
const round=v=>Math.round(v*1000)/1000
export const lerp=(a,b,t)=>a+(b-a)*t
export const mix=(p,q,t)=>p.map((v,i)=>lerp(v,q[i],t))
// Piecewise straight reading of a measured table [[t,value],…].
export function table(rows){
 const r=rows.slice().sort((a,b)=>a[0]-b[0])
 return t=>{
  if(t<=r[0][0])return r[0][1]
  for(let i=1;i<r.length;i++)if(t<=r[i][0])return lerp(r[i-1][1],r[i][1],(t-r[i-1][0])/(r[i][0]-r[i-1][0]))
  return r.at(-1)[1]
 }
}
export const span=(a,b,n)=>Array.from({length:n+1},(_,i)=>lerp(a,b,i/n))
export const tint=(hex,k)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*k))).toString(16).padStart(2,'0')).join('')
const sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k)
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}

export function kit(){
 const rows=[]
 let row,stack=[]
 const place=p=>stack.reduceRight((q,f)=>f(q),p)
 const push=(kind,col,pts,...nums)=>row.push([kind,col,...nums.map(v=>round(v*K)),...pts.flatMap(p=>place(p).map(v=>round(v*K)))])
 function part(key,offset,draw){row=[key,offset];rows.push(row);draw()}
 const within=(f,draw)=>{stack.push(f);draw();stack.pop()}
 // The same thing on both sides of the car. The drawing is told which side it is on.
 const both=draw=>{draw(1);within(([x,y,z])=>[-x,y,z],()=>draw(-1))}
 const face=(col,...pts)=>push('p',col,pts)
 const tube=(col,r,...pts)=>push('l',col,pts,r)
 // A skin through rows of points. Rows may be measured or computed.
 function skin(col,grid,{closed=false}={}){
  for(let i=1;i<grid.length;i++){
   const a=grid[i-1],b=grid[i],n=a.length
   for(let j=closed?0:1;j<n;j++){
    const k=(j||n)-1,c=typeof col==='function'?col(i-1,j-1):col
    if(!c)continue
    const q=[a[k],a[j],b[j],b[k]].filter((p,m,all)=>Math.hypot(...sub(p,all[(m+1)%all.length]))>.4)
    if(q.length>2)face(c,...q)
   }
  }
 }
 // Triangles of any simple outline given as [u,v].
 function ears(outline){
  let p=outline.map((q,i)=>({q,i}))
  const area=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
  const total=outline.reduce((s,a,i)=>{const b=outline[(i+1)%outline.length];return s+a[0]*b[1]-b[0]*a[1]},0)
  if(total<0)p.reverse()
  const out=[]
  while(p.length>3){
   let cut=-1
   for(let i=0;i<p.length&&cut<0;i++){
    const [a,b,c]=[p[(i+p.length-1)%p.length],p[i],p[(i+1)%p.length]]
    if(area(a.q,b.q,c.q)<=1e-9)continue
    if(!p.some(d=>d!==a&&d!==b&&d!==c&&area(a.q,b.q,d.q)>=0&&area(b.q,c.q,d.q)>=0&&area(c.q,a.q,d.q)>=0))cut=i
   }
   if(cut<0)cut=0
   out.push([p[(cut+p.length-1)%p.length].i,p[cut].i,p[(cut+1)%p.length].i]);p.splice(cut,1)
  }
  return [...out,p.map(a=>a.i)]
 }
 // A sheet of even thickness. lift turns [u,v] at depth t into a place in the car.
 function sheet(col,outline,lift,t0,t1,{top=col,side=tint(col,.86)}={}){
  const a=outline.map(q=>lift(q,t0)),b=outline.map(q=>lift(q,t1))
  for(const t of ears(outline)){face(top,...t.map(i=>b[i]));if(t0!==t1)face(tint(col,.7),...t.map(i=>a[i]))}
  if(t0!==t1)outline.forEach((_,i)=>{const j=(i+1)%outline.length;face(side,a[i],a[j],b[j],b[i])})
 }
 const flat=([u,v],t)=>[u,v,t],upright=([u,v],t)=>[t,u,v],across=([u,v],t)=>[u,t,v]
 // Corners of a rectangle, cut or rounded.
 function corners(x,y,X,Y,r,n=2){
  if(!r)return [[x,y],[X,y],[X,Y],[x,Y]]
  const out=[]
  for(const [cx,cy,s] of [[x+r,y+r,2],[X-r,y+r,3],[X-r,Y-r,0],[x+r,Y-r,1]])for(let i=0;i<=n;i++){
   const t=(s+i/n)*Math.PI/2;out.push([cx+r*Math.cos(t),cy+r*Math.sin(t)])
  }
  return out
 }
 const slab=(col,x,y,X,Y,z,Z,r=0,o={})=>sheet(col,corners(x,y,X,Y,r),flat,z,Z,o)
 // A cushion or a casting: a block whose edges are all taken off.
 function soft(col,x,y,z,X,Y,Z,r,{top=col}={}){
  const m=r*.42,ring=(d,h)=>corners(x+d,y+d,X-d,Y-d,Math.max(2,r-d*.4),2).map(([u,v])=>[u,v,h])
  const g=[ring(r*.8,z),ring(m*.4,z+m),ring(0,z+r),ring(0,Z-r),ring(m*.4,Z-m),ring(r*.8,Z)]
  skin(i=>i>3?top:col,g,{closed:true})
  face(top,...g.at(-1));face(tint(col,.7),...g[0])
 }
 // A round body along any line: [[distance,radius],…] from a towards b.
 function turned(col,a,b,profile,n=16,{from=0,to=1,caps=true}={}){
  const w=unit(sub(b,a)),u=unit(cross(w,Math.abs(w[2])>.9?[0,1,0]:[0,0,1])),v=cross(w,u)
  const g=profile.map(([t,r])=>span(from,to,n).map(k=>{const q=k*2*Math.PI;return add(add(add(a,w,t),u,r*Math.cos(q)),v,r*Math.sin(q))}))
  skin(col,g)
  if(caps&&to-from===1){const c=typeof col==='function'?col(0,0):col;if(profile[0][1]>1)face(tint(c,.75),...g[0].slice(1));if(profile.at(-1)[1]>1)face(tint(c,.95),...g.at(-1).slice(1))}
  return g
 }
 const rod=(col,a,b,r,n=8,R=r)=>turned(col,a,b,[[0,r],[Math.hypot(...sub(b,a)),R]],n)
 // A pressed steel beam along a line in the side view, w wide and h deep.
 function beam(col,path,w,h,{x0=0}={}){
  const g=path.map((p,i)=>{
   const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],t=unit([0,b[1]-a[1],b[2]-a[2]]),n=[0,-t[2],t[1]]
   const W=typeof w==='function'?w(i):w,H=typeof h==='function'?h(i):h
   return [[1,1],[1,-1],[-1,-1],[-1,1]].map(([s,k])=>add([p[0]+s*W/2+x0,p[1],p[2]],n,k*H/2))
  })
  skin((i,j)=>tint(col,[.8,1,.84,.72][(j+4)%4]),g,{closed:true});face(col,...g[0]);face(col,...g.at(-1))
 }
 // A beam in plan: along a line on the floor, w wide and h high.
 function rail(col,path,w,h){
  const g=path.map((p,i)=>{
   const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],t=unit([b[0]-a[0],b[1]-a[1],0]),n=[-t[1],t[0],0]
   return [[1,1],[1,-1],[-1,-1],[-1,1]].map(([s,k])=>{const q=add(p,n,s*w/2);return [q[0],q[1],q[2]+k*h/2]})
  })
  skin((i,j)=>tint(col,[1.02,.84,.7,.9][(j+4)%4]),g,{closed:true});face(col,...g[0]);face(col,...g.at(-1))
 }
 const dot=(col,[x,y,z],r,axis='z',n=8)=>face(col,...span(0,1,n).slice(1).map(k=>{const c=r*Math.cos(k*6.2832),s=r*Math.sin(k*6.2832);return axis==='z'?[x+c,y+s,z]:axis==='x'?[x,y+c,z+s]:[x+c,y,z+s]}))
 return {rows,part,within,both,face,tube,skin,sheet,flat,upright,across,corners,slab,soft,turned,rod,beam,rail,dot,ears}
}
