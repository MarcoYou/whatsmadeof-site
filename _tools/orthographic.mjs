// One geometry for the fixed vector drawing and rotatable mesh.
export function orthographic(degrees){
 const frames=[[],[]],shapes=[],rows=[],defs=[]
 const round=x=>Math.round(1000*x)/1000
 const angle=degrees*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle)
 const world=([x,y,z])=>[c*x-s*y,s*x+c*y,z].map(round)
 const screen=([x,y,z])=>[(x-y)*Math.SQRT1_2,(x+y-2*z)/Math.sqrt(6)].map(round)
 const color=(hex,f)=>'#'+hex.slice(1).match(/../g).map(ch=>Math.min(255,Math.round(parseInt(ch,16)*f)).toString(16).padStart(2,'0')).join('')
 const ramp=(id,...colors)=>{
  defs.push('<linearGradient id="'+id+'" x1="0%" y1="0%" x2="94%" y2="40%">'+colors.map((v,i)=>'<stop offset="'+Math.round(100*i/(colors.length-1))+'%" stop-color="'+v+'"/>').join('')+'</linearGradient>')
  return 'url(#'+id+')'
 }
 const alloy=ramp('sl-alloy','#abb5c2','#eef1f5','#bdc6d0','#dee3ea')
 const gold=ramp('sl-gold','#a36828','#ffdb8d','#ecb155','#c78b3d')
 const ice=ramp('sl-ice','#edf2f7','#d9e1e9','#fbfcfe','#e4ebf1')
 const steel='#bdc8d4',silver='#e2e8ee',dark='#344150',brass='#d9a354',carbon='#536374'
 // Every leaf owns its mesh, projection and rigid exploded offset.
 let points,solid,svg
 function piece(key,offset,fn){
  points=[];svg=[];solid=[key,world(offset)]
  fn()
  const i=shapes.push(svg.join(''))-1,X=points.map(p=>p[0]),Y=points.map(p=>p[1])
  const x=Math.min(...X)-.5,y=Math.min(...Y)-.5
  for(const [f,shift] of [screen(solid[1]),[0,0]].entries()){
   frames[f].push([key,i,...shift,...[x,y,Math.max(...X)-x+1,Math.max(...Y)-y+1].map(round)])
  }
  rows.push(solid)
 }
 // A continuous projected surface prevents antialiasing cracks between
 // adjacent facets. Its matching 3D faces are emitted by the caller.
 function surface(coords,fill,edge='none',w=0){
  const xy=coords.map(world).map(screen)
  points.push(...xy)
  svg.push('<polygon points="'+xy.join(' ')+'" fill="'+fill+'" stroke="'+edge+'" stroke-width="'+w+'" stroke-linejoin="round"/>')
 }
 function face(coords,base,fill=base,edge='#485462',w=.44,visible=true){
  const pts=coords.map(world),xy=pts.map(screen)
  solid.push(['p',base,...pts.flat()])
  points.push(...xy)
  if(visible)svg.push('<polygon points="'+xy.join(' ')+'" fill="'+fill+'" stroke="'+edge+'" stroke-width="'+w+'" stroke-linejoin="round"/>')
 }
 function wire(col,r,...coords){
  const pts=coords.map(world),xy=pts.map(screen)
  solid.push(['l',col,r,...pts.flat()])
  points.push(...xy)
  svg.push('<polyline points="'+xy.join(' ')+'" fill="none" stroke="'+col+'" stroke-width="'+2*r+'" stroke-linecap="round" stroke-linejoin="round"/>')
 }
 function block(x,y,z,w,d,h,col,fill=col,T=(...p)=>p){
  const X=x+w/2,Y=y+d/2,u=x-w/2,v=y-d/2
  const base=t=>[T(u,v,t),T(X,v,t),T(X,Y,t),T(u,Y,t)]
  const a=base(z),b=base(z+h)
  face(a,color(col,.66),undefined,undefined,0,false)
  for(let i=0;i<4;i++){
   const j=(i+1)%4
   face([a[i],a[j],b[j],b[i]],color(col,[.65,.77,.76,.56][i]),undefined,'#495564',.4,degrees===0?(i===1||i===2):i>1)
  }
  face(b,col,fill,'#465464',.45)
 }
 const circle=(x,y,z,r,n=24)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*2*Math.PI/n),y+r*Math.sin(i*2*Math.PI/n),z])
 function barrel(x,y,z,r,h,col,r2=r,fill=col){
  const a=circle(x,y,z,r),b=circle(x,y,z+h,r2)
  face(a,color(col,.6),undefined,undefined,0,false)
  a.forEach((p,i)=>{
   const j=(i+1)%a.length
   face([p,a[j],b[j],b[i]],color(col,.76+.21*Math.cos(i*.28-1.3)),undefined,'none',0,degrees===0?(i<9||i>20):i>0&&i<14)
  })
  face(b,col,fill,'#53616e',.42)
 }
 function bolts(x,y,z,w,d){
  for(const X of [x-w/2,x+w/2])for(const Y of [y-d/2,y+d/2])
   face(circle(X,Y,z,.92,8),dark,dark,'#e6edf5',.21)
 }
 return {surface,frames,shapes,rows,defs,round,color,ramp,alloy,gold,ice,steel,silver,dark,brass,carbon,piece,face,wire,block,circle,barrel,bolts}
}
