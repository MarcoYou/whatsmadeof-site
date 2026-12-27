// Build only. Read the same geometry routines that supply the flat isometric view,
// replacing projection-dependent paths, partial arcs and silhouettes with solids.
import {createHash} from 'node:crypto'
import {runInNewContext} from 'node:vm'

const approved='762a774fbcc3d83b374a77f45216973542e72a1127caf1ae9c640605e1255684'
const tau=2*Math.PI
const shade=(c,k)=>'#'+c.slice(1,7).match(/../g).map(s=>Math.min(255,Math.round(parseInt(s,16)*k)).toString(16).padStart(2,'0')).join('')
const ring=(n,at)=>Array.from({length:n},(_,i)=>at(i*tau/n))
const sphere=(g,x,y,z,r,c)=>g.push(['s',c,x,y,z,r])
const line=(g,a,b,c,w)=>{if(a.some((v,i)=>v!==b[i]))g.push(['l',c,w/2,...a,...b])}
const box=(g,x,X,y,Y,z,Z,{t:c})=>g.push(['b',c,Math.min(x,X),Math.min(y,Y),Math.min(z,Z),Math.abs(X-x),Math.abs(Y-y),Math.abs(Z-z)])
const cylinder=(g,u,v,z,r,h,c)=>g.push(['c',c,u,v,z,r,r,h||.18])
const face=(g,c,...q)=>g.push(['p',c,...q.flat()])
function bridge(g,color,a,b){
  for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length
    face(g,color,a[i],a[j],b[j],b[i])
  }
}
function solid(g,col,a,b){
  face(g,col,...a)
  face(g,col,...b)
  bridge(g,col,a,b)
}
function shell(g,col,bottom,top,k){
  const a=bottom(1), b=top(1), c=top(k), d=bottom(k)
  bridge(g,col,a,b)
  bridge(g,col,b,c)
  bridge(g,shade(col,.67),c,d)
  bridge(g,col,d,a)
}
function barrel(g,x,y,z,w,r,c,flange=true) {
  const disk=(u,k)=>ring(20,a=>[u,y+r*k*Math.cos(a),z+r*k*Math.sin(a)])
  solid(g,c,disk(x,1),disk(x+w,1))
  if(flange){
    face(g,'#c1d1dc',...disk(x+w+.12,.94))
    face(g,shade(c,.74),...disk(x+w+.24,.78))
    for(const [a,b,h] of ring(12,t=>[x+w,y+r*.86*Math.cos(t),z+r*.86*Math.sin(t)]))
      sphere(g,a,b,h,Math.min(1.4,r*.09),'#20364a')
  }
}
function topRect(g,x,X,y,Y,z,color){
  box(g,x,X,y,Y,z,z+.16,{t:color})
}
// Offset decals slightly off their parent panels to avoid coincident surfaces.
function panel(tag,{points:q,fill:c},g){
  if(tag!=='polygon')throw Error('Unexpected 2D geometry '+tag)
  if(c.length===9)return // Flat specular highlight. Omit in the lit 3D scene.
  const axis=[2,1,0].find(i=>q.every(v=>v[i]===q[0][i]))
  if(axis!==undefined)q=q.map(v=>v.map((n,i)=>i===axis?n+.09:n))
  for(let i=1;i+1<q.length;i++)face(g,c,q[0],q[i],q[i+1])
}
const bores={rim:.63,liner:.84,winding:.79,jacket:.72,pipewall:.89,tube:.66,hot:.66,hole:.66,via:.66}
function curved(g,{type:t,x,y,z,w,d,h},col){
  const u=x+w/2,v=y+d/2,r=w/2,X=x+w,Y=y+d,Z=z+h
  if(bores[t]){
    const ringAt=H=>k=>ring(24,a=>[u+r*k*Math.cos(a),v+r*k*Math.sin(a),H])
    shell(g,col,ringAt(z),ringAt(Z),bores[t])
    if((t==='tube'||t==='hot')&&r>=5){
      for(const b of [z+.12*h,Z-Math.min(4,h*.27)]){
        const rim=H=>k=>ringAt(H)(k*1.16)
        shell(g,'#afbfca',rim(b),rim(b+Math.min(3,h*.15)),.85)
      }
    }
    return true
  }
  switch(t){
    // Opaque meshes cannot reproduce the source's translucent optical covers.
    // Keep the glass edge, top glints and frame, exposing the active cells.
    case 'panelGlass': case 'pvFilm': case 'clearFilm': case 'softFilm': case 'analyzer':{
      const glass=t==='panelGlass',border=glass?4:1.8,base=glass?z-6:z
      const edge={t:glass?'#c1d1dc':col}
      for(const a of [x,X-border])box(g,a,a+border,y,Y,base,Z,edge)
      for(const b of [y,Y-border])box(g,x+border,X-border,b,b+border,base,Z,edge)
      for(const a of [.15,.2])line(g,[x+w*a,y+border,Z],[x+w*(a+.45),Y-border,Z],'#daf0fc',a===.15?2.8:1.5)
      if(t==='analyzer')for(let i=1;i<20;i++)
        line(g,[x+border,y+i*d/20,Z],[X-border,y+i*d/20,Z],'#8eb7d0',.65)
      break
    }
    case 'objective':{
      const optics=['#20364a','#295877','#347b9b','#153e61','#102540']
      for(const [i,k] of [1,.87,.79,.63,.45].entries())
        cylinder(g,u,v,i===0?z:Z+(i-1)*.12,r*k,i===0?h:.12,optics[i])
      sphere(g,x+w*.6,y+d*.39,Z+.48,w*.06,'#d9ffff')
      sphere(g,x+w*.68,y+d*.38,Z+.48,w*.02,'#90d6fe')
      break
    }
    case 'sphereLNG':
      sphere(g,u,v,z+r,r,col)
      for(let i=-2;i<=2;i++){
        const a=i*.41,k=r*Math.cos(a)
        const edge=ring(32,f=>[u+k*Math.cos(f),v+k*Math.sin(f),z+r+r*Math.sin(a)])
        g.push(['l',i?'#546779':'#20364a',i?.45:1.5,...edge.flat(),...edge[0]])
      }
      break
    case 'mirrorLeft': case 'mirrorRight':{
      const off=t==='mirrorLeft'?13:-13
      const disk=(H,R)=>ring(24,f=>[u+R*Math.cos(f),v+R*Math.sin(f),H+off*Math.cos(f)*R/39])
      solid(g,'#c1d1dc',disk(z,39),disk(Z,39))
      face(g,'#478ba6',...disk(Z+.15,34))
      face(g,'#aee5ee',...disk(Z+.3,29))
      for(const p of disk(Z,36).filter((_,i)=>i%3===0))sphere(g,...p,1.4,'#20364a')
      break
    }
    case 'rotor':
      for(let i=0;i<3;i++){
        const a=tau*i/3,s=Math.sin(a),c=Math.cos(a)
        const blade=b=>[[0,0],[-6,22],[-1,92],[2,92],[9,25],[4,0]].map(([m,n])=>[u+m*c+n*s,b,z+51+n*c-m*s])
        solid(g,col,blade(y),blade(Y))
      }
      break
    case 'brace': case 'backbrace':{
      const rib=(l,H)=>[[x,l,H],[X,l,H],[X,l+9,H],[x,l+9,H]]
      solid(g,col,rib(t==='brace'?y:Y-9,z),rib(t==='brace'?Y-9:y,Z))
      break
    }
    case 'arm': case 'backarm':{
      const a=t==='arm'?x:X,b=t==='arm'?X:x
      const plate=l=>[[a,l,z],[a,l,z+7],[b,l,Z],[b,l,Z-7]]
      solid(g,col,plate(y),plate(Y))
      break
    }
    case 'wheel':{
      const cap=a=>ring(24,f=>[a,v+d/2*Math.cos(f),z+h/2*(1+Math.sin(f))])
      solid(g,col,cap(x),cap(X))
      break
    }
    case 'roll': case 'tire': case 'thruster':{
      const at=(b,a,k=1)=>[u+k*r*Math.cos(a),b,z+h/2*(1+k*Math.sin(a))]
      const cap=(b,k=1)=>ring(24,a=>at(b,a,k))
      solid(g,col,cap(y),cap(Y))
      for(const side of [-1,1]){
        const plane=k=>(side===1?Y:y)+side*.12*k
        if(t==='thruster'){
          face(g,'#243449',...cap(plane(1),.86))
          for(let i=0;i<5;i++){
            const pts=[[.08,0],[.49,-.12],[.78,.27],[.72,.58],[.35,.61]]
            face(g,'#c5dce6',...pts.map(([k,a])=>at(plane(2),i*tau/5+a,k)))
          }
          face(g,'#e6a630',...cap(plane(3),.21))
        }else{
          if(t==='tire'){
            face(g,'#273646',...cap(plane(1),.89))
            face(g,'#d4e1e8',...cap(plane(2),.67))
            face(g,'#e2a732',...cap(plane(3),.57))
            for(let i=0;i<8;i++)sphere(g,...at(plane(3),i*tau/8,.39),w*.029,'#25394d')
          }else face(g,'#778b9f',...cap(plane(1),.58))
          face(g,'#405369',...cap(plane(4),.23))
        }
      }
      if(t==='tire')for(let i=0;i<24;i++){
        const a=tau*i/24
        g.push(['l','#1c2c3d',w*.019,...at(y+1,a),...at(v,a-.09),...at(Y-1,a)])
      }
      break
    }
    case 'impeller':
      cylinder(g,u,v,z,r,8,col)
      for(let i=0;i<8;i++){
        const arc=H=>Array.from({length:9},(_,j)=>{
          const a=i*tau/8+j*.065,R=r*(.2+j*.095)
          return [u+Math.cos(a)*R,v+Math.sin(a)*R,H]
        })
        const a=arc(z+8),b=arc(Z)
        for(let j=0;j<8;j++)face(g,'#b7c8d7',a[j],a[j+1],b[j+1],b[j])
      }
      cylinder(g,u,v,z+8,r*.2,h-8,'#c4ccd7')
      break
    case 'fan':
      box(g,x,X,y,Y,z,Z,{t:col})
      cylinder(g,u,v,Z,r*.94,.15,'#1c2633')
      for(let i=0;i<9;i++){
        const points=[[0,.22],[.16,.87],[.46,.91],[.6,.62],[.25,.22]]
        const blade=H=>points.map(([a,k])=>[u+r*k*Math.cos(a+i*tau/9),v+r*k*Math.sin(a+i*tau/9),H])
        solid(g,'#708091',blade(Z+.18),blade(Z+1.25))
      }
      cylinder(g,u,v,Z,r*.25,2,'#aab5c1')
      cylinder(g,u,v,Z+2,r*.14,2,'#899cab')
      for(const k of [.4,.58,.76,.92]){
        const guard=ring(24,f=>[u+r*k*Math.cos(f),v+r*k*Math.sin(f),Z+2])
        g.push(['l','#abc1d2',.6,...guard.flat(),...guard[0]])
      }
      for(const a of [x+4,X-4])for(const b of [y+4,Y-4]){
        sphere(g,a,b,Z,1.6,'#d8e1eb')
        line(g,[u,v,Z+2],[a,b,Z+2],'#b7c8d8',1.35)
      }
      break
    case 'pad': case 'grid':
      for(let a=x;a<=X-3;a+=7)for(let b=y;b<=Y-3;b+=7)
        box(g,a,a+3,b,b+3,z,Z,{t:col})
      break
    default: return false
  }
  return true
}

let compiled
function compile(engine){
  // Only reuse drawing code from the checked-in renderer. Never execute supplied
  // product HTML or an unreviewed version of the engine.
  if(createHash('sha256').update(engine).digest('hex')!==approved)
    throw Error('Review ai.js geometry before updating the orbit extractor')
  if(compiled)return compiled
  const body=engine.slice(engine.indexOf('const machineColors='),engine.indexOf('// Typical cross sections,'))
    .replace(/const drum=[\s\S]*?const bolts=/,'const drum=(a,b,c,r,H,color)=>cylinder(g,x+a,y+b,z+c,r,H,color)\n const bolts=')
    .replace(/function barrel\([\s\S]*?function fence/,'const barrel=(a,b,c,...p)=>horizontal(g,x+a,y+b,z+c,...p)\n function fence')
    .replace(/const cyl=[\s\S]*?switch\(t\)\{/,'const cyl=(a,b,i,j,R,c)=>cylinder(g,a,b,i,R,j-i,c)\n switch(t){')
    .replace('if(machineColors[t])','if(curved(g,{type:t,x,y,z,w,d,h},col))return\n if(machineColors[t])')
    .replace("for(const e of g.children)e.classList.add('pv-cover')",'')
    .replace(/i<140;i\+\+/,'i<140;i+=5')
  const draw=runInNewContext(body+'\ndrawPart',{
    curved,cylinder,horizontal:barrel,box,topRect,shade,ln:line,el:panel,dot:sphere,
    ball:(g,u,v,z,r)=>sphere(g,u,v,z,r,'#b1b8c4'),
    P:(x,y,z)=>[x,y,z],pt:p=>p
  },{contextCodeGeneration:{strings:false,wasm:false}})
  return compiled={draw,gap:Number(engine.match(/const GAP=(\d+)/)[1])}
}
export function standard(slug,html,engine){
  const {draw,gap}=compile(engine)
  const model=JSON.parse(html.match(/const MODEL=(.+?)<\/script>/)[1])
  return model.layers.flatMap(({parts},i)=>parts.map(({shapes},j)=>{
    const group=['L'+i+'-'+j,[0,0,i*gap]]
    for(const shape of shapes){
      const n=group.length
      draw(group,shape)
      for(let k=n;k<group.length;k++)group[k][1]=group[k][1].slice(0,7)
      if(n===group.length)throw Error(slug+' '+group[0]+' empty '+shape.type)
    }
    return group
  }))
}
