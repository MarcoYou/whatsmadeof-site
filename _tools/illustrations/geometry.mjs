// Drawing space is Z-up. The two visible walls face +X and +Y.
// Lengths are relative to the object on its own sheet, not specification data.
export const pi=Math.PI, tau=2*pi, {cos,sin}=Math
export const repeat=(n,fn)=>{for(let i=0;i<n;i++)fn(i)}
export const ring=(n,fn,start=0)=>repeat(n,i=>fn(start+tau*i/n,i))
export const grid=(nx,ny,fn)=>repeat(ny,j=>repeat(nx,i=>fn(i,j)))
export const range=(n,p)=>Array.from({length:n},(_,i)=>p(i))
export const round=v=>Math.round(v*1000)/1000
export const at=(x,y,r,a,z)=>[x+r*cos(a),y+r*sin(a),z]
export const neutral={
  ink:'#242c38',rubber:'#1b2029',dark:'#36404b',iron:'#596675',gun:'#71808c',steel:'#98a6b0',
  bright:'#c3cdd2',silver:'#dee3e4',light:'#e8e9e6',cream:'#dedbd2',black:'#10151c',
  copper:'#c47744',bronze:'#986049',gold:'#dcaf66',brass:'#b28a50',mint:'#96b2a4',
  board:'#206657',trace:'#62907a',ceramic:'#baaa92',glass:'#506d80',indigo:'#303f5d',
  ice:'#93b7c0',blue:'#426884',enamel:'#698c84',red:'#b84334',orange:'#e87536',yellow:'#e7af46'
}
const center=[0,0,0]
// The same atoms feed the orbit mesh, depth-tested vector prints and thumbnails.
class Pen {
  constructor(dst,map=p=>p,plain=true){this.dst=dst;this.map=map;this.plain=plain}
  push(type,c,...a){this.dst.push([type,c,...a.map(round)])}
  poly(c,...q){this.push('p',c,...q.flatMap(this.map))}
  wire(c,r,...q){this.push('l',c,r,...q.flatMap(this.map))}
  ball(c,x,y,z,r){this.push('s',c,...this.map([x,y,z]),r)}
  // Draw a local object about a joint, before translating it to the parent.
  move(x,y,z,yaw=0,pitch=0,roll=0){
    const C=cos(yaw),S=sin(yaw),U=cos(pitch),V=sin(pitch),A=cos(roll),B=sin(roll)
    return new Pen(this.dst,([i,j,k])=>{
      const a=j*A-k*B,b=k*A+j*B,c=i*U+b*V,d=b*U-i*V
      return this.map([x+c*C-a*S,y+c*S+a*C,z+d])
    },this.plain&&!yaw&&!pitch&&!roll)
  }
  // Corner / centered footprint. Z is always the lower face.
  b(c,x,y,z,w,d,h){
    if(this.plain)return this.push('b',c,...this.map([x,y,z]),w,d,h)
    this.extrude(c,[[x,y],[x+w,y],[x+w,y+d],[x,y+d]],z,h)
  }
  box(c,x,y,z,w,d,h){this.b(c,x-w/2,y-d/2,z,w,d,h)}
  band(c,a,b,close=true){
    for(let i=1;i<a.length+(close?1:0);i++){
      const j=i%a.length
      this.poly(c,a[i-1],a[j],b[j],b[i-1])
    }
  }
  extrude(c,foot,z,h){
    const a=foot.map(p=>[...p,z]),b=foot.map(p=>[...p,z+h])
    this.poly(c,...a);this.poly(c,...b);this.band(c,a,b)
  }
  // Chamfered sheet, or a rounded shell with n facets per corner.
  plate(c,x,y,z,w,d,h,r=2,n=1){
    r=Math.min(w/2,d/2,r)
    const q=[]
    for(const [i,j,t] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]]){
      for(let k=0;k<=n;k++)q.push(at(x+i*(w/2-r),y+j*(d/2-r),r,(t+k/n)*pi/2).slice(0,2))
    }
    this.extrude(c,q,z,h)
  }
  disc(c,x,y,z,r,h,ry=r,n=0){
    // Long circular edges stay round even when a detailed part uses the coarse mesh preset.
    if(!n&&Math.max(r,ry)>=16)n=Math.max(r,ry)>=42?56:36
    if(this.plain&&!n)return this.push('c',c,...this.map([x,y,z]),r,ry,h)
    const k=n||24
    this.extrude(c,range(k,i=>[x+r*cos(tau*i/k),y+ry*sin(tau*i/k)]),z,h)
  }
  roll(c,x,y,z,r,h,axis='x',n=20){
    this.move(x,y,z,0,axis==='x'?pi/2:0,axis==='y'?-pi/2:0).disc(c,0,0,0,r,h,r,n)
  }
  // Revolution, including bores. A section may run over only part of the angle.
  lathe(c,x,y,z,points,n=36,start=0,sweep=tau){
    const path=a=>points.map(([r,h])=>at(x,y,r,a,z+h))
    let prev=path(start)
    if(sweep!==tau)this.poly(c,...prev)
    for(let i=1;i<=n;i++){
      const next=path(start+sweep*i/n)
      this.band(c,prev,next);prev=next
    }
    if(sweep!==tau)this.poly(c,...prev)
  }
  rim(c,x,y,z,r,bore,h,n=40,start=0,sweep=tau){
    this.lathe(c,x,y,z,[[bore,0],[r,0],[r,h],[bore,h]],n,start,sweep)
  }
  // Open centre, so a part can be selected through the hole.
  frame(c,x,y,z,w,d,h,t){
    this.box(c,x,y-(d-t)/2,z,w,t,h);this.box(c,x,y+(d-t)/2,z,w,t,h)
    this.box(c,x-(w-t)/2,y,z,t,d-2*t,h);this.box(c,x+(w-t)/2,y,z,t,d-2*t,h)
  }
  stud(c,x,y,z,r=1.25){
    this.disc(c,x,y,z,r,r*.63)
    this.disc(neutral.iron,x,y,z+r*.63,r*.48,r*.09)
  }
  corners(w,d,fn,x=0,y=0){for(const a of [-1,1])for(const b of [-1,1])fn(x+a*w/2,y+b*d/2,a,b)}
  bolts(w,d,z,r=1.3,x=0,y=0){this.corners(w,d,(a,b)=>this.stud(neutral.bright,a,b,z,r),x,y)}
  boltsOn(r,n,z,d=1.4,x=0,y=0){ring(n,a=>this.stud(neutral.bright,x+r*cos(a),y+r*sin(a),z,d))}
}
// Resolve part indexes against a checked, ordered list. No new selectable nodes,
// duplicate model aliases or supply-chain annotations are introduced here.
export function sheet(keys){
  const rows=[],outerMesh=[],skin=new Set()
  return {
    part(i,offset=center,shell=false){
      if(!keys[i])throw Error('No node at index '+i)
      const row=[keys[i],offset.map(round)]
      rows.push(row)
      if(shell)skin.add(keys[i])
      return new Pen(row)
    },
    casing(i){
      const row=[keys[i],[0,0,0]]
      outerMesh.push(row)
      return new Pen(row)
    },
    finish(options={}){
      if((!skin.size&&!outerMesh.length)||skin.size>=keys.length)throw Error('Expected both skin and interior')
      return {rows,outerMesh,shell:[...skin],...options}
    }
  }
}
