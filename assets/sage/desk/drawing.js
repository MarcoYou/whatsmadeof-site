import {shellKeys} from './skin.js?v=study1'
import {orbit} from './orbit.js?v=plates1'
import {gapFor,stackBand} from './layer-control.js?v=depth2'
import {assemblyPlan,ease,mix,pose} from './assembly.js?v=car30'
import {viewport} from './viewport.js?v=hinge1'
import {motionLayers} from './motion-layers.js?v=genie1'
export function outlines(shapes){
  return shapes.map(s=>s.replace(/<polygon(?![^>]*\b(?:fill|stroke)=)/g,'<polygon fill="none" stroke="#23262b" stroke-width=".7" stroke-opacity=".62" stroke-linejoin="round"'))
}
export function bounds(rows,pad=.05){
  const x=Math.min(...rows.map(r=>r[2]+r[4])),y=Math.min(...rows.map(r=>r[3]+r[5]))
  const w=Math.max(...rows.map(r=>r[2]+r[4]+r[6]))-x,h=Math.max(...rows.map(r=>r[3]+r[5]+r[7]))-y
  const d=Math.max(w,h)*pad+.25
  return [x-d,y-d,w+2*d,h+2*d]
}
export const exteriorRows=art=>art.exterior||art.frames[1]
  export function draw(data,host,pick,slug,{movable,modeAtRoot,initialPart,onFixed,lumps={}}){
    const {frames,shapes,defs,labels}=data
    const tire=k=>slug==='automotive-tesla-model-y'&&k==='L3-5'
    const NS='http://www.w3.org/2000/svg'
    const svg=document.createElementNS(NS,'svg')
    svg.setAttribute('aria-hidden','true')
    host.append(svg)
    const primary=k=>k.split(/[-~]/)[0]
    // A lump is a step between the module and its parts: the module holds it, it holds them.
    const holds=(k,id)=>id===k||(lumps[k]?lumps[k].includes(id):primary(id)===k)
    // Pieces of several layers that form one entry stand as they are fitted.
    const fitted=rows=>rows.map(r=>[r[0],r[1],rows[0][2],rows[0][3],...r.slice(4)])
    const part=(rows,k)=>{
      const own=pieces(rows,k)
      return data.together&&!data.apart?.includes(k)&&k?.includes('-')&&rows===frames[0]&&own.length?fitted(own):own
    }
    const pieces=(rows,k)=>k&&data.solo?.[k]&&rows===frames[0]?Array.isArray(data.solo[k][0])?data.solo[k]:[data.solo[k]]:k?rows.filter(([id])=>holds(k,id)):rows
    // enclosures.mjs marks source groups for regeneration. Keep that
    // authoring marker out of runtime opacity and hit testing.
    const geometry=outlines(shapes).map(s=>s.replaceAll('<g data-skin="">','<g>'))
    const pouch=slug==='battery-ncm-pouch'||slug==='battery-lfp-pouch'
    const ghostKeys=data.skinKeys?new Set(data.skinKeys):shellKeys(slug,data)
    const skinStart='<g data-skin="" opacity=".5">'
    const skinOf=row=>ghostKeys.has(row&&data.pieceSkin?row[8]:row?.[0])
    const arrange=(rows,view,ghost=false)=>rows.map(([k,i,x,y],j)=>{
      // Electrolyte is absorbed into the electrode. Let taps pass through the
      // transparent pattern in the full view. Isolated dots need their substrate.
      const wet=pouch&&k==='L4-0'
      const ignore=wet&&rows.length>1?' pointer-events="none"':''
      const alone=wet&&view&&rows.length===1
      const backing=alone?`<g opacity=".48">${geometry[frames[0].find(([key])=>key==='L3-2')[1]]}</g>`:''
      const pores=alone?geometry[data.isolated?.[k]?.[view]]||'':''
      // Group adjacent facets once, so overlapping triangles don't build
      // up opacity. Preserve the original depth order of every other part.
      const skin=ghost&&skinOf(rows[j])
      const start=skin&&!skinOf(rows[j-1])?skinStart:''
      const end=skin&&!skinOf(rows[j+1])?'</g>':''
      return `${start}<g data-piece="${k}" data-shape="${i}" transform="translate(${x} ${y})"${ignore}>${backing}${geometry[i]}${pores}</g>${end}`
    }).join('')
    const rect=(k,rows,pad)=>tire(k)?[387,706,54,57]:bounds(rows,pad)
    const sampleCache=new Map()
    function sample(node,k){
      if(!sampleCache.has(k)){
        const rows=part(frames[0],k)
        const xml=`<svg xmlns="${NS}" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${rect(k,rows,.05).join(' ')}"><defs>${defs}</defs>${arrange(rows,'thumbnail')}</svg>`
        sampleCache.set(k,URL.createObjectURL(new Blob([xml],{type:'image/svg+xml'})))
      }
      const thumb=document.createElement('img')
      thumb.alt='';thumb.src=sampleCache.get(k);thumb.draggable=false;node.replaceChildren(thumb)
    }
    const reduced=matchMedia('(prefers-reduced-motion: reduce)')
    const quiet=()=>reduced.matches||host.closest('[data-motion="none"]')
    const plan=assemblyPlan(frames,slug,bounds,data.sequence)
    const projections=new Map()
    const fullBoxes=labels?[data.box,[172,210,268,425]]:frames.map(rows=>bounds(rows,.022))
    // The middle stop is a material change at the fully seated pose.
    // Only the rocket has a dedicated two-stage inspection composition.
    const timeAt=m=>1-gapFor(m)
    const outside=exteriorRows(data)
    const overlay=data.exterior&&!labels&&!data.panelOffsets
    // A legacy cutaway may retain part of a lid or door. It must not sit
    // opaque under its new, complete translucent replacement.
    const seated=data.panelOffsets?outside:data.partial||frames[1]
    const inside=overlay?seated.filter(([key])=>!ghostKeys.has(key)):seated
    const closedBox=data.exterior?bounds(outside,.022):fullBoxes[1]
    const boxes={assembled:closedBox,partial:labels?fullBoxes[1]:closedBox,exploded:fullBoxes[0]}
    let active=null,mode=modeAtRoot,box,view,transition,cache
    const group=html=>{
      const g=document.createElementNS(NS,'g')
      g.innerHTML=html
      return g
    }
    function draw(coords){svg.setAttribute('viewBox',coords.join(' '));view=coords}
    function layer(m,k=null){
      if(!k&&projections.has(m))return projections.get(m)
      const i=k||m==='exploded'?0:1
      const legend=labels&&!k&&m!=='assembled'?labels[i].map(([n,x,y])=>`<text x="${x}" y="${y}" font-size="10" fill="currentColor" text-anchor="middle">${n}</text>`).join(''):''
      const ghost=!k&&m==='partial'
      const rows=i===0?frames[0]:ghost?inside:outside
      let art=arrange(part(rows,k),'detail',ghost&&!overlay)
      if(ghost&&overlay){
        // The authored outer print is one composite, even when it contains
        // hundreds of fragments. Keep a single set of selectable part IDs.
        art+=skinStart+arrange(outside,'detail').replaceAll('data-piece=','data-cover-piece=')+'</g>'
      }
      const g=group(labels?`<g data-print>${art}</g>${legend}`:art)
      if(tire(k))g.setAttribute('clip-path','url(#oneTyre)')
      if(!k)projections.set(m,g)
      return g
    }
    const definitions=document.createElementNS(NS,'defs')
    definitions.innerHTML=defs+'<clipPath id="oneTyre"><rect/></clipPath>'
    svg.append(definitions)
    function install(...layers){
      while(svg.lastElementChild!==definitions)svg.lastElementChild.remove()
      svg.append(...layers)
    }
    function stop(){
      if(!transition)return
      cancelAnimationFrame(transition.raf)
      transition.clock.cancel()
      transition=null
    }
    function finish(){
      if(!transition)return false
      const done=transition.done
      stop()
      delete host.dataset.moving
      done()
      draw(box)
      return true
    }
    const solid=orbit(host,slug,{
      art:data,ghostKeys,holds,aligned:data.alignedOrbit,interrupt:finish,quiet,projection:()=>({box,view,fullBoxes,mode}),repaint:()=>camera.zoom(1),
      original:onFixed
    })
    const camera=viewport(host,{
      orbit:solid,
      paint:draw,interrupt:finish,precise:true,
      tap:(part,point,shape)=>{
        if(part==='ref'){
          const stack=svg.querySelector('[data-piece="ref"]').getBoundingClientRect()
          part=stackBand((point.y-stack.top)/stack.height)
        }
        if(part===active)camera.zoom(1.2,point)
        else pick(part,{point,shape,matrix:svg.getScreenCTM()})
      }
    })
    // The time axis is shared by every layer, including a mid-travel reversal.
    function run(name,ms,paint,done,assembly=null){
      const duration=ms*Number(getComputedStyle(host).getPropertyValue('--speed')||1)
      const clock=svg.animate([],{duration,fill:'both'})
      const state=transition={clock,done,assembly}
      host.dataset.moving=name
      let elapsed=0
      function tick(){
        if(transition!==state)return
        if(clock.playState!=='paused'&&!document.hidden&&duration){
          const limit=elapsed+duration/9
          if(clock.currentTime>limit)clock.currentTime=limit
        }
        elapsed=clock.currentTime
        const t=clock.effect.getComputedTiming().progress
        if(quiet()||t>=1||clock.playState==='finished'){finish();return}
        paint(t)
        state.raf=requestAnimationFrame(tick)
      }
      tick()
    }
    function cover(next,before){
      // An exterior-to-inspection transition changes only the casing.
      // Crossfading the entire print would dim the internal parts as well.
      const skins=next.querySelectorAll('[data-skin]')
      if(!labels&&skins.length){
        install(next)
        return run('cover',310,t=>{
          const k=ease(t)
          for(const shell of skins)shell.setAttribute('opacity',1-.5*k)
          draw(box.map((v,i)=>mix(before[i],v,k)))
        },()=>{for(const shell of skins)shell.setAttribute('opacity','.5')})
      }
      const old=svg.lastElementChild
      install(old,next)
      run('cover',310,t=>{
        const k=ease(t)
        old.setAttribute('opacity',1-k)
        next.setAttribute('opacity',k)
        draw(box.map((v,i)=>mix(before[i],v,k)))
      },()=>{
        old.removeAttribute('opacity')
        next.removeAttribute('opacity')
        install(next)
      })
    }
    function assemble(previous,m,next){
      const target=timeAt(m)
      if(!transition?.assembly&&target===timeAt(previous))return cover(next,view)
      let state=transition?.assembly
      if(state)stop()
      else{
        finish()
        const art=cache||{
          open:group(plan.groups.map(g=>`<g>${arrange(g.rows)}</g>`).join('')),
          stages:plan.stages.map(g=>group(arrange(g.rows)))
        }
        state={art,time:timeAt(previous)}
        install(...art.stages,art.open)
      }
      const {art,time}=state
      const before=view
      const from=pose(plan,art,time,...fullBoxes)
      // Fade the seated shell before separating any pieces, also when
      // the user reverses direction while the parts are moving.
      if(state.skin){
        state.skin.removeAttribute('opacity')
        state.skin.remove()
      }
      const skin=state.skin=target===1&&data.exterior?next:
        target===0&&previous==='partial'?layer(previous):null
      for(const g of [...art.stages,art.open])g.style.removeProperty('opacity')
      if(skin)svg.append(skin)
      run(target<time?'separating':'assembling',Math.max(60,plan.duration*Math.abs(target-time)),t=>{
        state.time=mix(time,target,t)
        const frame=pose(plan,art,state.time,...fullBoxes)
        if(skin){
          const opacity=ease((state.time-.88)/.12)
          skin.setAttribute('opacity',opacity)
          art.open.style.opacity=String(1-opacity)
          // A style would override the opacity that the pose gives to each stage.
          for(const g of art.stages)g.setAttribute('opacity',g.getAttribute('opacity')*(1-opacity))
          if(target===1)frame.forEach((v,i)=>frame[i]=mix(v,box[i],opacity))
        }
        // If the user panned or pinched, ease out of that camera position.
        draw(frame.map((v,i)=>v+(before[i]-from[i])*(1-ease(t/.32))))
      },()=>{
        next.removeAttribute('opacity')
        skin?.removeAttribute('opacity')
        if(skin)for(const g of [...art.stages,art.open])g.style.removeProperty('opacity')
        install(next)
        for(const node of art.open.children){
          node.removeAttribute('transform')
          node.removeAttribute('opacity')
        }
        for(const node of art.stages)node.removeAttribute('opacity')
      },state)
    }

    // A wheel is shown four times with one part ID. Follow the instance
    // under the finger, including the two axles of the assembled view.
    function wheel(tap,split){
      const opened=[[198,753],[323,681],[288,807],[414,735]]
      const closed=[[208,601],[333,529],[278,642],[404,569]]
      let i=3
      if(tap){
        const {x,y}=new DOMPoint(tap.point.x,tap.point.y).matrixTransform(tap.matrix.inverse())
        const d=(split?opened:closed).map(([a,b])=>Math.hypot(a-x,b-y))
        i=d.indexOf(Math.min(...d))
      }
      return [opened[i],(split?opened:closed)[i]]
    }
    // Restore the overview along the same sight line. The selected layer
    // stays registered with its slot while the rest of the diagram returns.
    let seat
    function returnToProduct(old,next,from,matrix,split){
      const {left:x,top:y,width:w,height:h}=host.getBoundingClientRect()
      let ax=from[0]+from[2]/2,ay=from[1]+from[3]/2
      const initialX=matrix.e+ax*matrix.a-x-w/2,initialY=matrix.f+ay*matrix.d-y-h/2
      let start=matrix.a
      // A history entry can lead back to the closed projection. Replay
      // the registration of the selected fragment in that drawing.
      if(!split&&seat){
        const {dx,dy,scale}=seat
        const wrapper=group('')
        wrapper.setAttribute('transform',`translate(${dx} ${dy}) scale(${scale})`)
        wrapper.append(old)
        old=wrapper
        ax=ax*scale+dx;ay=ay*scale+dy;start/=scale
      }
      const end=Math.min(w/box[2],h/box[3])
      const dx=(ax-box[0]-box[2]/2)*end,dy=(ay-box[1]-box[3]/2)*end
      const background=split&&cache?cache.open:next
      install(background,old)
      run('returning',460,t=>{
        const u=ease(t),scale=start*Math.pow(end/start,u)
        const cx=ax-mix(initialX,dx,u)/scale,cy=ay-mix(initialY,dy,u)/scale
        draw([cx-w/(2*scale),cy-h/(2*scale),w/scale,h/scale])
        background.setAttribute('opacity',ease((t-.45)/.5))
        old.setAttribute('opacity',1-ease((t-.84)/.16))
      },()=>{
        background.removeAttribute('opacity')
        install(next)
      })
    }
    function focus(k,tap,animate,m){
      finish()
      const prev=active,old=svg.lastElementChild,wasSplit=mode==='exploded'||!!prev
      const matrix=tap?.matrix||svg.getScreenCTM()
      const from=view
      const next=layer(m,k)
      const entering=!!k,visible=!prev||holds(prev,k||'')
      const rows=part(frames[0],k)
      let destination=entering?rect(k,rows,.07):boxes[m]
      let origin=destination
      if(tire(k)){
        const [[x,y],[a,b]]=wheel(tap,wasSplit)
        destination=[x-27,y-29,54,57];origin=[a-27,b-29,54,57]
        const clip=definitions.querySelector('#oneTyre rect')
        destination.forEach((v,i)=>clip.setAttribute(['x','y','width','height'][i],v))
      }else if(!wasSplit&&k){
        const closed=part(mode==='assembled'||(overlay&&ghostKeys.has(k))?outside:inside,k)
        // A reused shape can have different metadata bounds when only part
        // of it was exposed. Its real screen position differs by translation.
        const source=closed.find(r=>r[1]===tap?.shape)
        const match=source&&rows.find(r=>r[1]===source[1])
        if(match){
          const [x,y,w,h]=destination
          origin=[x+source[2]-match[2],y+source[3]-match[3],w,h]
        }else if(closed.length)origin=bounds(closed,.07)
      }
      active=k;box=destination
      camera.fit(box)
      if(!animate||quiet()||!from||!matrix?.a||prev===k){
        install(next);draw(box);return
      }
      if(!entering)return returnToProduct(old,next,from,matrix,m==='exploded')
      // Keep both drawings registered. Start at the pre-layout screen
      // transform and let the surroundings recede as the part grows.
      const {left,top,width,height}=host.getBoundingClientRect()
      const [x,y,w,h]=destination
      const cx=x+w/2,cy=y+h/2
      const [ox,oy,ow,oh]=origin
      const endScale=Math.min(width/w,height/h)
      const scale=Math.max(ow/w,oh/h)
      seat=wasSplit?null:{dx:ox+ow/2-cx*scale,dy:oy+oh/2-cy*scale,scale}
      let startScale=matrix.a*scale
      let px=matrix.e+(ox+ow/2)*matrix.a-left-width/2
      let py=matrix.f+(oy+oh/2)*matrix.d-top-height/2
      if(!visible){
        const [a,b,r,s]=fullBoxes[0]
        startScale=Math.min(width/r,height/s)
        px=(cx-a-r/2)*startScale;py=(cy-b-s/2)*startScale
      }
      const context=document.createElementNS(NS,'g')
      context.setAttribute('pointer-events','none')
      const background=!prev&&cache&&wasSplit?cache.open:old
      context.append(background)
      install(context,next)
      // A geometric zoom keeps tiny items trackable all the way to centre.
      const ratio=startScale/endScale
      const offsetX=cx+(matrix.e-left-width/2-px)/startScale
      const offsetY=cy+(matrix.f-top-height/2-py)/startScale
      if(visible)context.setAttribute('transform',`translate(${offsetX} ${offsetY}) scale(${matrix.a/startScale})`)
      const frame=t=>{
        const u=ease(t),scale=endScale*Math.pow(ratio,1-u)
        const vx=cx-px*(1-u)/scale,vy=cy-py*(1-u)/scale
        draw([vx-width/(2*scale),vy-height/(2*scale),width/scale,height/scale])
        const fade=ease((t-.04)/.44)
        context.setAttribute('opacity',1-fade)
        if(!visible)next.setAttribute('opacity',ease(t/.18))
        if(fade===1)context.remove()
      }
      run('focusing',560,frame,()=>{
        context.remove()
        next.removeAttribute('opacity')
      })
    }
    function display(k,m,explicit=false,animate=true,tap){
      const movingSolid=explicit
      if(solid.visible()){animate=false;explicit=false;tap=null}
      if(transition&&!transition.assembly)finish()
      if(k||active){
        focus(k,tap,animate,m)
      }else{
        const moving=explicit&&m!==mode&&!quiet()
        // A rapid cycle may reverse before the outer skin is seated.
        if(!moving||data.exterior)finish()
        const next=layer(m)
        box=boxes[m]
        camera.fit(box)
        if(moving)assemble(mode,m,next)
        else{install(next);draw(box)}
      }
      mode=m
      solid.setView(k,k?1:1-timeAt(m),movingSolid,!k&&m==='partial')
      if(k)host.dataset.focus=k
      else delete host.dataset.focus
      host.dataset.view=k?'part':!movable?'whole':m
    }
    display(initialPart,modeAtRoot,false,false)
    host.dataset.ready='true'
    const life=new AbortController()
    const prepare=async()=>{
      if(quiet()||life.signal.aborted||labels)return
      if(geometry.reduce((n,g)=>n+g.length,0)<350000)return
      try{
        const nav=host.closest('.desk')?.querySelector('.kit-nav')
        cache=await motionLayers(plan,defs,arrange,bounds,life.signal,()=>nav?.dataset.flow)
        if(cache&&!life.signal.aborted)layer('assembled')
      }catch{ /* The same motion is available with the original vectors. */ }
    }
    if(window.requestIdleCallback)requestIdleCallback(prepare,{timeout:1500})
    else setTimeout(prepare,250)
    function dispose(){
      life.abort()
      stop()
      solid.dispose()
      camera.dispose()
      sampleCache.forEach(url=>URL.revokeObjectURL(url))
      sampleCache.clear()
      projections.clear()
    }
    return {sample,zoom:camera.zoom,reset:camera.reset,setRotation:solid.setRotation,
      pose:solid.pose,restorePose:solid.restorePose,dispose,
      select:(k,tap,animate)=>display(k,mode,false,animate,tap),
      separate:(m,explicit,animate)=>display(null,m,explicit,animate)}
  }

// Preserve the original depth order and WebP artwork of the two rocket views.
let rocket
export async function rocketProjection(){
 if(!rocket){
   const script=document.createElement('script')
   script.src=new URL('../rocket.js?v=plates1',import.meta.url)
   rocket=new Promise((resolve,reject)=>{
     script.onload=()=>resolve(sageRocketArt)
     script.onerror=()=>{rocket=null;reject(Error('스타십 도면을 불러오지 못했습니다.'))}
   })
   document.head.append(script)
 }
 return rocketDrawing(await rocket)
}
export function rocketDrawing(art){
 const shapes=[]
 const solo={}
 const frames=art.frames.map(f=>f.items.map(([id,x,y,w,h,index,was,dx,dy])=>{
   const i=shapes.push(`<image width="${w}" height="${h}" preserveAspectRatio="none" href="${art.sprites[index]}"/>`)-1
   // Pieces of one entry stand close together when only that entry is shown.
   if(dx!=null)(solo[id]??=[]).push([id,i,x+dx,y+dy,0,0,w,h,was])
   return [id,i,x,y,0,0,w,h,was]
 }))
 for(const [id,[svg,x,y,w,h]] of Object.entries(art.details||{})){
   solo[id]=[[id,shapes.push(svg)-1,x,y,0,0,w,h,id]]
 }
 // The scale reference is the standalone exterior. The two stages are
 // the same vehicle, so never duplicate the stack on the inspection sheet.
 const exterior=frames[1].filter(([key])=>key==='ref')
 const stages=frames.map(rows=>rows.filter(([key])=>key!=='ref'))
 return {frames:stages,shapes,defs:'',labels:[[],[]],exterior,solo,box:art.box,pieceSkin:true}
}
export const productPreview=slug=>'assets/sage/supply/thumbs/'+slug+'.webp?v='+(slug==='space-starship'?'pair2':['ships1','study1'].includes(sageCatalogue.artVersion(slug))?sageCatalogue.artVersion(slug):'whole1')+'&plate=1'
export function processDiagram(host,nodes,pick,initialPart){
 const keys=Object.keys(nodes).filter(k=>k!=='root')
 const source=k=>productPreview(k?nodes[k].links[0]:'battery-process')
 const sample=(el,key)=>{
  const img=new Image()
  img.alt=''
  img.src=source(key)
  el.replaceChildren(img)
 }
 const board=document.createElement('div')
 board.className='process-steps'
 host.classList.add('process-diagram')
 host.append(board)
 let motion
 function stop(){
   motion?.cancel()
   motion=null
 }
 const camera=viewport(host,{
   limits:[.7,1.8],interrupt:stop,
   tap:(key,point)=>host.dataset.focus?camera.zoom(1.2,point):pick(key,{point}),
   paint:([x,y],scale)=>{board.style.transform=`scale(${scale}) translate(${-x}px,${-y}px)`}
 })
 function select(k,tap,animate=true){
  stop()
  const key=k||host.dataset.focus
  const picture=()=>board.querySelector(`[data-piece="${key}"] img`)
  const before=picture()?.getBoundingClientRect()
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
  if(!animate||!before?.width||matchMedia('(prefers-reduced-motion: reduce)').matches||host.closest('[data-motion="none"]'))return
  const img=picture(),dest=img.getBoundingClientRect()
  if(!dest.width||!dest.height)return
  const x=before.left-dest.left+(before.width-dest.width)/2
  const y=before.top-dest.top+(before.height-dest.height)/2
  const ratio=Math.min(before.width/dest.width,before.height/dest.height)
  motion=img.animate([{transform:`translate(${x}px,${y}px) scale(${ratio})`},{transform:'none'}],
    {duration:k?480:336,easing:'cubic-bezier(.3,.7,.1,1)'})
 }
 select(initialPart,null,false)
 host.dataset.ready='true'
 return {select,sample,zoom:camera.zoom,reset:camera.reset,separate:(split,explicit,animate)=>select(null,null,animate),dispose(){stop();camera.dispose()}}
}
