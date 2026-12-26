const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
  export function draw(data,host,pick,slug){
    const {frames,shapes,defs,labels}=data
    const tire=k=>slug==='automotive-tesla-model-y'&&k==='L3-5'
    const NS='http://www.w3.org/2000/svg'
    const svg=document.createElementNS(NS,'svg')
    svg.setAttribute('aria-hidden','true')
    host.append(svg)
    const primary=k=>k.split('-')[0]
    const part=(rows,k)=>k?rows.filter(([id])=>id===k||primary(id)===k):rows
    const geometry=shapes.map(s=>s.replace(/<polygon(?![^>]*\b(?:fill|stroke)=)/g,'<polygon fill="none" stroke="#23262b" stroke-width=".7" stroke-opacity=".62" stroke-linejoin="round"'))
    const arrange=rows=>rows.map(([k,i,x,y])=>`<g data-piece="${k}" transform="translate(${x} ${y})">${geometry[i]}</g>`).join('')
    function bounds(rows,pad=.05){
      const x=Math.min(...rows.map(r=>r[2]+r[4])),y=Math.min(...rows.map(r=>r[3]+r[5]))
      const w=Math.max(...rows.map(r=>r[2]+r[4]+r[6]))-x,h=Math.max(...rows.map(r=>r[3]+r[5]+r[7]))-y
      const d=Math.max(w,h)*pad+.25
      return [x-d,y-d,w+2*d,h+2*d]
    }
    const rect=(k,rows,pad)=>tire(k)?[387,706,54,57]:bounds(rows,pad)
    const sampleCache=new Map()
    function sample(node,k){
      if(!sampleCache.has(k)){
        const rows=part(frames[0],k)
        const xml=`<svg xmlns="${NS}" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${rect(k,rows,.05).join(' ')}"><defs>${defs}</defs>${arrange(rows)}</svg>`
        sampleCache.set(k,URL.createObjectURL(new Blob([xml],{type:'image/svg+xml'})))
      }
      const thumb=document.createElement('img')
      thumb.alt='';thumb.src=sampleCache.get(k);thumb.draggable=false;node.replaceChildren(thumb)
    }
    let raf=0,startBox,box,drag=null,scale=1,dx=0,dy=0,active=null,isSplit=true,view
    function draw(coords){svg.setAttribute('viewBox',coords.join(' '));view=coords}
    function setFrame(go){
      cancelAnimationFrame(raf)
      const from=view
      if(!go||!from||window.matchMedia('(prefers-reduced-motion: reduce)').matches){draw(box);return}
      const [x,y,w,h]=box
      const ratio=Math.max(.48,Math.min(3.2,Math.max(from[2]/w,from[3]/h)))
      const clamp=(v,m)=>Math.min(m,Math.max(-m,v))
      const sx=clamp((from[0]+from[2]/2)-(x+w/2),w*.6)
      const sy=clamp((from[1]+from[3]/2)-(y+h/2),h*.6)
      const start=performance.now()
      const step=now=>{
        const t=Math.pow(Math.max(0,1-(now-start)/340),3)
        const m=1+(ratio-1)*t
        draw([x+w*(1-m)/2+sx*t,y+h*(1-m)/2+sy*t,w*m,h*m])
        if(t>0)raf=requestAnimationFrame(step)
      }
      step(start)
    }
    function display(k,split,animate){
      const rows=part(frames[split?0:1],k)
      if(!rows.length)return
      const crop=tire(k)
      const mask=crop?'<clipPath id="oneTyre"><rect x="387" y="706" width="54" height="57"/></clipPath>':''
      if(active!==k||isSplit!==split||!box){
        const legend=!k&&labels?labels[split?0:1].map(([n,x,y])=>`<text x="${x}" y="${y}" font-size="10" fill="currentColor" text-anchor="middle">${n}</text>`).join(''):''
        svg.innerHTML=`<defs>${defs}${mask}</defs><g ${crop?'clip-path="url(#oneTyre)"':''}>${arrange(rows)}</g>${legend}`
      }
      active=k;isSplit=split
      if(k)host.dataset.focus=k
      else delete host.dataset.focus
      host.setAttribute('data-view',k?'part':split?'exploded':'assembled')
      box=!k&&labels?(split?[159,156,368,516]:[172,210,268,425]):rect(k,rows,k?(crop?0:.070):.022)
      scale=1;dx=dy=0;setFrame(animate)
    }
    function move(){
      cancelAnimationFrame(raf)
      const [x,y,w,h]=box
      dx=clamp(dx,-.65*w,.65*w);dy=clamp(dy,-.65*h,.65*h)
      draw([x+(w-w/scale)/2-dx,y+(h-h/scale)/2-dy,w/scale,h/scale])
    }
    const zoom=v=>{scale=clamp(scale*v,.6,5);move()}
    const reset=()=>{scale=1;dx=dy=0;move()}

    display(null,true,false)
    host.dataset.ready='true'
    host.onpointerdown=e=>{
      if(e.button!==0||drag)return
      const part=e.target.closest('[data-piece]')?.dataset.piece
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx,dy,part}
      host.setPointerCapture(e.pointerId)
    }
    host.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return
      const factor=1/svg.getScreenCTM().a
      dx=drag.dx+(e.clientX-drag.x)*factor;dy=drag.dy+(e.clientY-drag.y)*factor;move()
    }
    host.onpointerup=e=>{
      if(drag?.id!==e.pointerId)return
      const {x,y,part}=drag;drag=null
      if(part&&part!=='ref'&&Math.hypot(e.clientX-x,e.clientY-y)<5){
        if(part===active)zoom(1.2)
        else pick(part)
      }
    }
    host.onlostpointercapture=host.onpointercancel=()=>drag=null
    host.onkeydown=e=>{
      if(e.key==='+'||e.key==='=')zoom(1.18)
      else if(e.key==='-')zoom(1/1.18)
      else if(e.key==='Home'||e.key==='0')reset()
      else if(e.key.startsWith('Arrow')){
        const w=box[2]/(9*scale),h=box[3]/(9*scale)
        dx+=e.key==='ArrowRight'?w:e.key==='ArrowLeft'?-w:0
        dy+=e.key==='ArrowDown'?h:e.key==='ArrowUp'?-h:0;move()
      }else return
      e.preventDefault()
    }
    function dispose(){
      cancelAnimationFrame(raf)
      sampleCache.forEach(url=>URL.revokeObjectURL(url))
      sampleCache.clear()
    }
    return {sample,zoom,reset,dispose,select:(k)=>display(k,true,true),separate:split=>display(null,split,true)}
  }

// Preserve the original depth order and WebP artwork of the two rocket views.
let rocket
export async function rocketProjection(){
 if(!rocket){
   const script=document.createElement('script')
   script.src=new URL('../rocket.js',import.meta.url)
   rocket=new Promise((resolve,reject)=>{
     script.onload=()=>resolve(sageRocketArt)
     script.onerror=()=>{rocket=null;reject(Error('스타십 도면을 불러오지 못했습니다.'))}
   })
   document.head.append(script)
 }
 const art=await rocket
 const shapes=[]
 const frames=art.frames.map(f=>f.items.map(([id,x,y,w,h,index])=>{
   const i=shapes.push(`<image width="${w}" height="${h}" preserveAspectRatio="none" href="${art.sprites[index]}"/>`)-1
   return [id,i,x,y,0,0,w,h]
 }))
 return {frames,shapes,defs:'',labels:art.frames.map(f=>f.labels)}
}
export function processDiagram(host,nodes,pick){
 const keys=Object.keys(nodes).filter(k=>k!=='root')
 const source=k=>'assets/sage/supply/thumbs/'+nodes[k].links[0]+'.webp'
 const sample=(el,key)=>{
  const img=new Image()
  img.alt=''
  img.src=key?source(key):'assets/sage/supply/thumbs/battery-process.webp'
  el.replaceChildren(img)
 }
 let scale=1
 host.classList.add('process-diagram')
 const zoom=value=>{
   scale=clamp(value*scale,.7,1.8)
   host.style.setProperty('--zoom',scale)
 }
 const reset=()=>zoom(1/scale)
 function select(k){
  host.dataset.view=k?'part':'process'
  if(k)host.dataset.focus=k
  else delete host.dataset.focus
  host.replaceChildren()
  for(const key of k?[k]:keys){
   const b=document.createElement('button')
   b.dataset.piece=key
   sample(b,key)
   b.append((keys.indexOf(key)+1)+'. '+nodes[key].name)
   b.onclick=()=>k?zoom(1.2):pick(key)
   host.append(b)
  }
  reset()
 }
 select(null)
 host.dataset.ready='true'
 return {select,sample,zoom,reset,separate:()=>select(null),dispose(){}}
}
