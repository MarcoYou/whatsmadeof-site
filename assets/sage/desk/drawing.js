import {viewport} from './viewport.js'
import {motionLayers} from './motion-layers.js'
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
    const reduced=matchMedia('(prefers-reduced-motion: reduce)')
    const quiet=()=>reduced.matches||host.closest('[data-motion="none"]')
    let raf=0,box,active=null,isSplit=true,view,travel
    function draw(coords){svg.setAttribute('viewBox',coords.join(' '));view=coords}
    function finish(){
      cancelAnimationFrame(raf)
      const moving=!!travel
      if(travel){
        const {open,closed,clock,movers}=travel
        clock.cancel()
        for(const {node} of movers)node.removeAttribute('transform')
        const retired=isSplit?closed:open
        retired.remove()
        if(travel.cached)(isSplit?open:closed).replaceWith(layer(isSplit))
        open.removeAttribute('opacity')
        closed.removeAttribute('opacity')
        delete host.dataset.moving
        travel=null
      }
      if(raf||moving)draw(box)
      raf=0
      return moving
    }
    const camera=viewport(host,{
      paint:draw,interrupt:finish,
      tap:part=>part===active?camera.zoom(1.2):pick(part)
    })
    function setFrame(go){
      const from=view
      if(!go||!from||quiet()||from.every((v,i)=>v===box[i])){draw(box);return}
      const [x,y,w,h]=box
      const ratio=Math.max(.48,Math.min(3.2,Math.max(from[2]/w,from[3]/h)))
      const clamp=(v,m)=>Math.min(m,Math.max(-m,v))
      const sx=clamp((from[0]+from[2]/2)-(x+w/2),w*.6)
      const sy=clamp((from[1]+from[3]/2)-(y+h/2),h*.6)
      const start=performance.now()
      const step=now=>{
        const t=quiet()?0:Math.min(1,Math.pow(Math.max(0,1-(now-start)/340),3))
        const m=1+(ratio-1)*t
        draw([x+w*(1-m)/2+sx*t,y+h*(1-m)/2+sy*t,w*m,h*m])
        raf=t>0?requestAnimationFrame(step):0
      }
      step(start)
    }
    const projections=[]
    let offsets
    function layer(split,k=null){
      const i=split?0:1
      if(!k&&projections[i])return projections[i]
      const group=document.createElementNS(NS,'g')
      const legend=!k&&labels?labels[i].map(([n,x,y])=>`<text x="${x}" y="${y}" font-size="10" fill="currentColor" text-anchor="middle">${n}</text>`).join(''):''
      if(tire(k))group.setAttribute('clip-path','url(#oneTyre)')
      group.innerHTML=arrange(part(frames[i],k))+legend
      if(!k){
        projections[i]=group
        if(split)offsets=trajectories(group)
      }
      return group
    }
    // Packed vector fragments store the displacement from their assembled
    // position. The rocket uses two independently cropped sprite sheets.
    function trajectories(open){
      const centers=new Map()
      if(labels){
        const locate=rows=>{
          const pieces=new Map()
          for(const row of rows){
            const k=row[0]
            if(!pieces.has(k))pieces.set(k,[])
            pieces.get(k).push(row)
          }
          const result=new Map()
          for(const [key,items] of pieces){
            const [x,y,w,h]=bounds(items)
            result.set(key,[x+w/2,y+h/2])
          }
          return result
        }
        const closed=locate(frames[1])
        for(const [key,[x,y]] of locate(frames[0])){
          if(!closed.has(key))continue
          const [cx,cy]=closed.get(key)
          centers.set(key,[cx-x,cy-y])
        }
      }
      const movers=[]
      // Combine consecutive fragments only. Their depth order must survive.
      let last
      const nodes=[...open.children]
      frames[0].forEach(([id,,tx,ty],i)=>{
        const [x,y]=labels?(centers.get(id)||[0,0]):[-tx,-ty]
        if(!x&&!y){last=null;return}
        if(!last||last.x!==x||last.y!==y){
          const node=document.createElementNS(NS,'g')
          open.insertBefore(node,nodes[i])
          last={node,x,y};movers.push(last)
        }
        last.node.append(nodes[i])
      })
      return movers
    }
    function assemble(split){
      cancelAnimationFrame(raf)
      const style=getComputedStyle(host)
      const speed=Number(style.getPropertyValue('--speed')||1)
      const easing=style.getPropertyValue('--glide').trim()||'cubic-bezier(.3,.7,.1,1)'
      if(!travel&&cache){
        svg.lastElementChild.replaceWith(cache.closed,cache.open)
        travel={...cache,cached:true,amount:split?0:1}
      }else if(!travel){
        const current=svg.lastElementChild,next=layer(split)
        const open=split?next:current,closed=split?current:next
        svg.insertBefore(next,split?null:current)
        travel={open,closed,movers:offsets,amount:split?0:1}
      }
      const {open,closed,amount,movers}=travel
      travel.clock?.cancel()
      const from=view,target=Number(split)
      // Sage travel / glide. Returning to the compact view takes 70%.
      const duration=(split?480:336)*speed*Math.abs(target-amount)
      const clock=travel.clock=svg.animate([],{duration,easing,fill:'both'})
      host.dataset.moving=split?'separating':'assembling'
      // Layout of a dense SVG can occupy the entire first frame. Do not
      // charge that preparation to the trip or skip over the moving parts.
      let elapsed=0
      function tick(){
        if(clock.playState!=='paused'&&!document.hidden&&duration){
          const limit=elapsed+duration/6
          if(clock.currentTime>limit)clock.currentTime=limit
        }
        elapsed=clock.currentTime
        const t=clock.effect.getComputedTiming().progress
        if(quiet()||t===1||clock.playState==='finished'){finish();return}
        const u=travel.amount=amount+(target-amount)*t
        for(const {node,x,y} of movers)node.setAttribute('transform',`translate(${x*(1-u)} ${y*(1-u)})`)
        // Occluded faces differ between projections. Resolve them only
        // at the closed end of the trip, keeping the original art intact.
        const reveal=Math.min(1,u/.055)
        open.setAttribute('opacity',reveal)
        closed.setAttribute('opacity',1-reveal)
        draw(from.map((v,i)=>v+(box[i]-v)*t))
        raf=requestAnimationFrame(tick)
      }
      tick()
    }
    function display(k,split,animate,explicit=false){
      const rows=part(frames[split?0:1],k)
      if(!rows.length)return
      const moving=explicit&&!active&&!k&&split!==isSplit&&!quiet()
      if(!moving)finish()
      if(!moving&&(active!==k||isSplit!==split||!box)){
        const mask=tire(k)?'<clipPath id="oneTyre"><rect x="387" y="706" width="54" height="57"/></clipPath>':''
        svg.innerHTML=`<defs>${defs}${mask}</defs>`
        svg.append(layer(split,k))
      }
      active=k;isSplit=split
      if(k)host.dataset.focus=k
      else delete host.dataset.focus
      host.setAttribute('data-view',k?'part':split?'exploded':'assembled')
      box=!k&&labels?(split?[159,156,368,516]:[172,210,268,425]):rect(k,rows,k?(tire(k)?0:.070):.022)
      camera.fit(box)
      if(moving)assemble(split)
      else setFrame(animate)
    }
    display(null,true,false)
    host.dataset.ready='true'
    const life=new AbortController()
    let cache
    const prepare=async()=>{
      if(quiet()||life.signal.aborted||host.closest('[hidden]')||labels)return
      if(geometry.reduce((n,g)=>n+g.length,0)<350000)return
      try{
        cache=await motionLayers(frames,defs,arrange,bounds,life.signal)
        if(cache&&!life.signal.aborted)layer(false)
      }catch{ /* The regular vector transition also works without a bitmap cache. */ }
    }
    if(window.requestIdleCallback)requestIdleCallback(prepare,{timeout:1500})
    else setTimeout(prepare,250)
    function dispose(){
      life.abort()
      finish()
      camera.dispose()
      sampleCache.forEach(url=>URL.revokeObjectURL(url))
      sampleCache.clear()
      projections.length=0
    }
    return {sample,zoom:camera.zoom,reset:camera.reset,dispose,select:k=>display(k,true,true),separate:(split,explicit)=>display(null,split,true,explicit)}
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
 const board=document.createElement('div')
 board.className='process-steps'
 host.classList.add('process-diagram')
 host.append(board)
 const camera=viewport(host,{
   limits:[.7,1.8],interrupt:()=>false,
   tap:key=>host.dataset.focus?camera.zoom(1.2):pick(key),
   paint:([x,y],scale)=>{board.style.transform=`scale(${scale}) translate(${-x}px,${-y}px)`}
 })
 function select(k){
  host.dataset.view=k?'part':'process'
  if(k)host.dataset.focus=k
  else delete host.dataset.focus
  board.replaceChildren()
  for(const key of k?[k]:keys){
   const b=document.createElement('button')
   b.dataset.piece=key
   sample(b,key)
   b.append((keys.indexOf(key)+1)+'. '+nodes[key].name)
   b.onclick=e=>{if(!e.detail)k?camera.zoom(1.2):pick(key)}
   board.append(b)
  }
  camera.reset()
 }
 select(null)
 host.dataset.ready='true'
 return {select,sample,zoom:camera.zoom,reset:camera.reset,separate:()=>select(null),dispose:camera.dispose}
}
