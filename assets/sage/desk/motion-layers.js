// Dense drawings have thousands of paths but move in a few rigid groups.
// Rasterize each group once, in depth order. Use the originals at both ends.
const NS='http://www.w3.org/2000/svg'
const canvasBlob=canvas=>new Promise(resolve=>canvas.toBlob(resolve))
export async function motionLayers(frames,defs,arrange,bounds,signal){
  const groups=[]
  for(const row of frames[0]){
    const [,,x,y]=row
    const last=groups.at(-1)
    if(!last||last.x!==x||last.y!==y)groups.push({x,y,rows:[]})
    groups.at(-1).rows.push(row)
  }
  if(groups.length>32)return
  groups.push({rows:frames[1]})
  const boxes=groups.map(({rows})=>bounds(rows,.015))
  const area=boxes.reduce((sum,[,,w,h])=>sum+w*h,0)
  const density=Math.min(1280/Math.max(...boxes.flatMap(b=>b.slice(2))),Math.sqrt(5000000/area))
  const open=document.createElementNS(NS,'g'),closed=document.createElementNS(NS,'g'),movers=[]
  const urls=[]
  signal.addEventListener('abort',()=>urls.forEach(url=>URL.revokeObjectURL(url)),{once:true})
  for(const [i,group] of groups.entries()){
    if(signal.aborted)return
    const [x,y,w,h]=boxes[i],canvas=document.createElement('canvas')
    canvas.width=Math.ceil(w*density)
    canvas.height=Math.ceil(h*density)
    const xml=`<svg xmlns="${NS}" xmlns:xlink="http://www.w3.org/1999/xlink" width="${canvas.width}" height="${canvas.height}" preserveAspectRatio="none" viewBox="${boxes[i].join(' ')}"><defs>${defs}</defs>${arrange(group.rows)}</svg>`
    const src=URL.createObjectURL(new Blob([xml],{type:'image/svg+xml'}))
    const img=new Image()
    try{
      img.src=src
      await img.decode()
      if(signal.aborted)return
      canvas.getContext('2d').drawImage(img,0,0)
    }finally{URL.revokeObjectURL(src)}
    const bitmap=await canvasBlob(canvas)
    if(signal.aborted||!bitmap)return
    const href=URL.createObjectURL(bitmap)
    urls.push(href)
    const node=document.createElementNS(NS,'image')
    for(const [attr,value] of Object.entries({x,y,width:w,height:h,href,preserveAspectRatio:'none'}))node.setAttribute(attr,value)
    if(group.rows===frames[1])closed.append(node)
    else{
      open.append(node)
      if(group.x||group.y)movers.push({node,x:-group.x,y:-group.y})
    }
    if(node.decode)await node.decode()
  }
  return {open,closed,movers}
}
