'use strict'
// Orthographic exhibit model. Footprints, layer count and contact positions come
// from the explorable product. Thickness, spacing and finish are illustrative.
const sageStack = (() => {
  const clamp = (v,min,max)=>Math.min(max,Math.max(min,v))
  function ramp(ctx,x,y,u,v,colors) {
    const g=ctx.createLinearGradient(x,y,u,v)
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
    return g
  }
  function surface(type){
    const canvas=document.createElement('canvas')
    canvas.width=1024
    canvas.height=880
    const ctx=canvas.getContext('2d')
    const rect=(x,y,w,h,fill)=>{ctx.fillStyle=fill;ctx.fillRect(x,y,w,h)}
    const top=type==='lid', base=type==='base'
    const metal=base?['#233832','#638078','#253933','#162b26','#41635a']:['#131819','#535b5d','#272d2d','#111617','#363b3a']
    const gold=ramp(ctx,0,0,1024,340,['#f6da8d','#995118','#ffe6af','#a36734','#f7b559','#fff2c6'])
    rect(0,0,1024,880,ramp(ctx,180,-200,820,1070,metal))
    // Unchanging grain keeps the finish stationary while dragging.
    let seed=672
    const rand=()=>((seed=1664525*seed+1013904223>>>0)/4294967296)
    for(let j=0;j<12500;j++){
      rect(rand()*1024,rand()*880,1+rand()*10,1+rand()*2,rand()>.5?'#ffffff12':'#00000018')
    }
    for(let k=0;k<4;k++){
      ctx.save()
      ctx.translate(512,440)
      ctx.rotate(k*Math.PI/2)
      const x=k%2?440:512, y=k%2?512:440
      rect(-x,-y,2*x,3,'#d8d9cb')
      rect(8-x,6-y,2*x-16,2,'#0d1110')
      rect(8-x,10-y,2*x-16,1.5,'#dadbc68a')
      for(let j=0;j<2*x-66;j+=17){
        if(j%187===0)continue
        const a=29-x+j
        rect(a,18-y,10,11,'#00000098')
        rect(a,18-y,9,9,gold)
        rect(a,18-y,8,2,'#faedc5')
      }
      // Fine routing near the perimeter of each die.
      ctx.lineWidth=1.7
      for(let j=0;j<2*x-135;j+=7){
        const a=50-x+j, length=12+rand()*(base?122:29)
        ctx.strokeStyle=base?'#c99751b8':'#becac84a'
        ctx.beginPath()
        ctx.moveTo(a,36-y);ctx.lineTo(a,36-y+length*.5)
        ctx.lineTo(a+13,49-y+length*.5);ctx.lineTo(a+13,49-y+length)
        ctx.stroke()
        rect(a+10,49-y+length,5,5,base?gold:'#d1d6cf57')
      }
      ctx.restore()
    }
    if(top){
      const frame=(inset,color,w)=>{
        ctx.strokeStyle=color;ctx.lineWidth=w
        ctx.strokeRect(inset,inset,1024-2*inset,880-2*inset)
      }
      frame(88,'#dbe3d766',3)
      frame(94,'#0b0d0eb0',5)
      frame(108,'#d1d7c837',2)
      rect(115,115,794,650,ramp(ctx,120,34,890,960,['#ffffff18','#00000010','#00000061']))
      for(let j=0;j<8;j++){
        for(let i=0;i<28;i++){
          rect(157+26*i,155+j*10,18,5,(i+j)%3?'#9399927a':'#b8b8a550')
        }
      }
      ctx.fillStyle='#ff7134'
      for(let i=0;i<3;i++){
        ctx.beginPath()
        ctx.moveTo(155+i*42,306);ctx.lineTo(183+i*42,306)
        ctx.lineTo(198+i*42,270);ctx.lineTo(170+i*42,270);ctx.fill()
      }
      ctx.fillStyle='#f5f7ee';ctx.font='bold 183px Arial'
      ctx.fillText('HBM3E',143,505,735)
      ctx.font='bold 41px Arial'
      ctx.fillText('24 GB    /    8-Hi',155,589)
      rect(155,630,715,2,'#b6c0b893')
      ctx.fillStyle='#c5cac3'
      ctx.font='30px monospace'
      ctx.fillText('HIGH BANDWIDTH MEMORY',155,706)
      for(let i=0;i<13;i++)for(let j=0;j<12;j++){
        if(rand()>.45||!i||j===11)rect(765+i*8,649+j*7,7,6,'#d1d6ce')
      }
      rect(0,0,1024,880,ramp(ctx,0,880,1000,0,['#ffffff02','#ffffff00','#ffffff12','#ffffff00','#ffffff18']))
    } else {
      for(let row=0;row<4;row++)for(let col=0;col<4;col++){
        const x=96+col*210, y=92+row*174+(row>=2?18:0)
        rect(x-4,y-3,206,162,'#0e1514')
        rect(x,y,198,156,base?'#456058':'#384342')
        for(let n=0;n<16;n++){
          rect(x+4+12*n,y+4,9,149,ramp(ctx,x,y,x+50,y+150,
            base?['#23342f','#7c9284','#152b26']:['#1c2123','#696764','#333d3f','#121a1c']))
          for(let k=1;k<6;k++) rect(x+4+12*n,y+25*k,10,2,'#ffffff38')
        }
        rect(x,y,198,3,gold)
        rect(x+2,y,3,155,'#eabf75b0')
      }
      for(let j=0;j<62;j++)rect(82+14*j,433,9,13,gold)
      rect(0,0,1024,880,ramp(ctx,0,510,1024,280,['#ffd28103','#95e7fb3d','#f3ad8750','#ffffff03','#84bc9b54']))
    }
    return canvas
  }
  function create(canvas,minis,detail) {
    const levels=landscape.dies().levels
    const [base,...dies]=levels.flat().filter(node=>node.kind==='box'&&node.word)
    const contacts=levels.find(row=>row[0]?.kind==='cyl')
    const textures={lid:surface('lid'),die:surface('die'),base:surface('base')}
    const pointers=new Map()
    const miniParts=['die','tsv','bump','base']
    let yaw=.46, pitch=.355, zoom=1, split=0, selected='die', dieIndex=4, sample, motion, nextFrame
    // Per-view geometry. Local plane transforms keep the etching attached at all angles.
    function paint(target,kind){
      const width=target.clientWidth, height=target.clientHeight
      if(!width||!height)return
      const mini=kind!=='model', sampleView=target===sample
      const moving=!mini && (pointers.size>0 || motion)
      const ratio=moving?1:clamp(devicePixelRatio,1.6,2.5)
      const w=Math.round(width*ratio), h=Math.round(height*ratio)
      if(target.width!==w||target.height!==h){target.width=w;target.height=h}
      const ctx=target.getContext('2d')
      ctx.resetTransform()
      ctx.clearRect(0,0,w,h)
      const turn=mini?(sampleView ? .16 : .38):yaw
      const elevation=mini?(sampleView ? .16 : .32):pitch
      const c=Math.cos(turn),s=Math.sin(turn),v=Math.sin(elevation),u=Math.cos(elevation)
      const ac=Math.abs(c),as=Math.abs(s)
      const project=(x,y,z)=>[x*c-y*s,(x*s+y*c)*v-z*u]
      const thick=11, baseH=15, gap=7+split*24
      const stackH=baseH+dies.length*(thick+gap)
      const rods=kind==='tsv', balls=kind==='bump'
      const scale = mini
        ? Math.min(w/(rods?560:510), h/(rods?(sampleView?109:160):balls?(sampleView?64:114):sampleView?93:166))
        : Math.min(w/(Math.max(430,ac*base.w+as*base.d)+51),h/(stackH*u+(as*base.w+ac*base.d)*v+50))*zoom
      ctx.translate(w*.5,h*.5+scale*(mini?(rods?24:balls?6:1):stackH*u/2-7))
      ctx.scale(scale,scale)
      const path=points=>{
        ctx.beginPath()
        for(const p of points)ctx.lineTo(...p)
        ctx.closePath()
      }
      function plate(box,z,t,type,hot=false){
        const x=box.w*.5,y=box.d*.5
        const top=z+t
        // Both walls are drawn from left to right in screen space.
        function face(a,b,isSide){
          const p=project(...a,top),q=project(...b,top)
          ctx.save()
          ctx.transform(q[0]-p[0],q[1]-p[1],0,t*u,...p)
          const dark=isSide?ac:as
          const colors=hot
            ?['#b94611','#fc6522','#ff9740','#ff5917','#e24512','#ff6a20']
            :type==='base'
              ?['#0d201d','#33564c','#4f6d63','#19342d','#253d35','#0f221f']
              :['#252a2b','#585d60','#8f9091','#3b4043','#292f32','#676967']
          ctx.fillStyle=ramp(ctx,0,0,1,0,colors)
          ctx.fillRect(0,0,1,1)
          ctx.fillStyle=ramp(ctx,0,0,0,1,['#ffffff54','#ffffff00','#07080024','#0b090869'])
          ctx.fillRect(0,0,1,1)
          for(let i=0;!moving&&i<58;i++){
            if(i%6===0)continue
            ctx.fillStyle=hot?'#f9ae6a88':'#d9dcda4d'
            ctx.fillRect((i+.45)/58,.16,.002,.6)
            ctx.fillStyle='#0e110e55'
            ctx.fillRect((i+.58)/58,.16,.0025,.6)
          }
          ctx.fillStyle=hot?'#ffd095':'#dfdfd8'
          ctx.fillRect(0,0,1,.08)
          ctx.fillStyle='#0e0f0fcc'
          ctx.fillRect(0,.82,1,.18)
          ctx.fillStyle=hot?'#ff952f':type==='base'?'#ebc478':'#b5a689'
          ctx.fillRect(0,.88,1,.046)
          ctx.fillStyle='#000000'+Math.floor(87*dark).toString(16).padStart(2,'0')
          ctx.fillRect(0,0,1,1)
          if(!isSide&&!mini&&type!=='base'){
            ctx.scale(1/box.w,1/t)
            ctx.fillStyle=hot?'#fff4cc':'#e3dfd5'
            ctx.font='bold 6px monospace'
            ctx.fillText(box.word[3],9,t*.68)
          }
          ctx.restore()
        }
        const dx=c>=0?x:-x,dy=s>=0?y:-y
        face([-dx,c>=0?y:-y],[dx,c>=0?y:-y],false)
        face([s>=0?x:-x,dy],[s>=0?x:-x,-dy],true)
        ctx.save()
        ctx.transform(c,s*v,-s,c*v,...project(-x,-y,top))
        ctx.drawImage(textures[type],0,0,2*x,2*y)
        if(!mini&&type!=='lid'){
          ctx.fillStyle=hot?'#ff6a123d':'#0108094f'
          ctx.fillRect(0,0,2*x,2*y)
        }
        ctx.restore()
      }
      // Tapered reflection on the exposed contacts and the enlarged component views.
      function post(x,y,z,length,r,solder,hot=false){
        const [left,bottom]=project(x,y,z)
        const top=bottom-length*u
        const colors=hot?['#bd3107','#ff7900','#ffdda0','#ff8126','#f63c07']:
          solder?['#202625','#757977','#eeeae2','#878989','#383b3a','#161d1a','#959e97']:
          ['#542409','#ac5826','#ffcd90','#ed9152','#8e3813','#6a260b','#d97539']
        ctx.fillStyle=ramp(ctx,left-r,0,left+r,0,colors)
        ctx.beginPath()
        ctx.ellipse(left,bottom,r,r*v,0,0,Math.PI)
        ctx.lineTo(left-r,top);ctx.lineTo(left+r,top)
        ctx.fill()
        ctx.fillStyle=hot?'#ffc263':solder?'#d2d5d1':'#f5b983'
        ctx.beginPath();ctx.ellipse(left,top,r,r*v,0,0,Math.PI*2);ctx.fill()
      }
      // A soft contact shadow projected onto the ground plane.
      ctx.save()
      const floor=mini?-2:-3
      const X=mini?(rods?132:143):169,Y=mini?(rods||balls?75:116):146
      const shadow=[[-X,-Y],[X,-Y],[X,Y],[-X,Y]].map(([x,y])=>project(x,y,floor))
      for(const [offset,blur,color] of [[7,10,'#1424184d'],[2,3,'#070b0966']]){
        ctx.save()
        ctx.translate(offset*.5,offset)
        ctx.filter='blur('+Math.max(1,blur*scale)+'px)'
        path(shadow)
        ctx.fillStyle=color
        ctx.fill()
        ctx.restore()
      }
      ctx.restore()
      if(mini){
        if(rods||balls){
          const points=[]
          const dx=rods?38:22,dy=rods?36:24
          for(let y=-72;y<=72;y+=dy)for(let x=-132;x<=133;x+=dx)points.push([x,y])
          points.sort((a,b)=>a[0]*s+a[1]*c-b[0]*s-b[1]*c)
          for(const [x,y] of points){
            if(rods)post(x,y,0,sampleView?55:70,11,false)
            else {
              const [a,b]=project(x,y,12)
              const g=ctx.createRadialGradient(a-3,b-6,0,a,b,10)
              ;['#fff','#c7cbca','#878b8b','#252a28','#6f7774'].forEach((color,i)=>g.addColorStop(i*.25,color))
              ctx.fillStyle=g
              ctx.beginPath();ctx.arc(a,b,10,0,2*Math.PI);ctx.fill()
            }
          }
        } else plate(kind==='base'?base:dies[0],0,20,kind)
        return
      }
      plate(base,0,baseH,'base',selected==='base')
      const depth=node=>node.x*s+node.y*c
      const pinMargin=6
      const pins=contacts.filter(node=>{
        if(node.kind!=='cyl')return false
        // Contacts entirely behind the next die never reach its visible rim.
        const front=Math.min((130-Math.sign(c)*node.y)/(ac||.001),(152-Math.sign(s)*node.x)/(as||.001))
        return front*v<gap*u+pinMargin
      }).sort((a,b)=>depth(a)-depth(b))
      let z=baseH
      for(let j=0;j<dies.length;j++){
        const isBump=selected==='bump', isTsv=selected==='tsv'
        for(const pin of pins){
          const r=pin.r*.85
          post(pin.x,pin.y,z,gap*.43,r,true,isBump)
          post(pin.x,pin.y,z+gap*.43,gap*.57,r*.86,false,isTsv)
        }
        z+=gap
        plate(dies[j],z,thick,j===dies.length-1?'lid':'die',selected==='die'&&j===dieIndex)
        z+=thick
      }
      if(selected==='tsv'){
        // Show two paths through the silicon, aligned with the die model's pins.
        const side=c>=0?1:-1
        for(const [x] of dies[0].bars){
          post(x*side,dies[0].d*.5*side,baseH,stackH-baseH,3.6,false,true)
        }
      }
    }
    function render(){
      cancelAnimationFrame(nextFrame)
      nextFrame=requestAnimationFrame(()=>paint(canvas,'model'))
    }
    function renderAll(){
      render()
      minis.forEach((target,i)=>paint(target,miniParts[i]))
      if(sample)paint(sample,selected)
    }
    const observer=new ResizeObserver(renderAll)
    for(const node of [canvas,detail,...minis])observer.observe(node)
    function magnify(factor){
      zoom=clamp(zoom*factor,.62,2.4)
      render()
    }
    function rotate(x,y){
      yaw+=x
      pitch=clamp(pitch+y,.09,1.38)
      render()
    }
    function reset(){yaw=.46;pitch=.355;zoom=1;render()}
    const distance=()=>{
      const [a,b]=pointers.values()
      return Math.hypot(a.x-b.x,a.y-b.y)
    }
    canvas.onpointerdown=e=>{
      canvas.setPointerCapture(e.pointerId)
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    }
    canvas.onpointermove=e=>{
      const last=pointers.get(e.pointerId)
      if(!last)return
      const dist=pointers.size===2?distance():0
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
      if(dist)magnify(distance()/dist)
      else rotate((e.clientX-last.x)*.009,(e.clientY-last.y)*.005)
    }
    canvas.onlostpointercapture=e=>{pointers.delete(e.pointerId);render()}
    canvas.onkeydown=e=>{
      const actions={ArrowLeft:()=>rotate(-.14,0),ArrowRight:()=>rotate(.14,0),
        ArrowUp:()=>rotate(0,.08),ArrowDown:()=>rotate(0,-.08),'+':()=>magnify(1.15),
        '=':()=>magnify(1.15),'-':()=>magnify(1/1.15),'0':reset}
      if(!Object.hasOwn(actions,e.key))return
      e.preventDefault()
      actions[e.key]()
    }
    return {zoom:magnify,reset,
      select(key,target){
        const [part,layer]=key.split('-')
        selected=part
        dieIndex=layer?Number(layer)-1:4
        sample=target
        renderAll()
      },
      destroy(){
        observer.disconnect()
        cancelAnimationFrame(nextFrame)
        cancelAnimationFrame(motion)
      },
      separate(open){
        cancelAnimationFrame(motion)
        const start=performance.now(),from=split,to=Number(open)
        const instant=matchMedia('(prefers-reduced-motion: reduce)').matches
        function tick(now){
          const progress=instant?1:clamp((now-start)/360,0,1)
          split=from+(to-from)*(1-(1-progress)**3)
          render()
          motion=progress<1?requestAnimationFrame(tick):null
        }
        tick(start)
      }
    }
  }
  return {create}
})()
