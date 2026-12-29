// The projection stores every fragment in paint order. Move adjacent fragments
// as one rigid group, then replace seated layers with the original cutaway.
const clamp=t=>Math.max(0,Math.min(1,t))
export const ease=t=>{t=clamp(t);return t*t*(3-2*t)}
export const mix=(a,b,t)=>a+(b-a)*t
const parent=k=>k.split('-')[0]
// A regrouped drawing keeps the layer of each piece for the motion.
const seat=row=>row[8]||row[0]
const tesla='automotive-tesla-model-y'

// A stage contains the systems that have already arrived, in the depth order
// of the assembled drawing. The enlarged drives and cooling unit return to
// the 1:1 scale of the source illustration before they meet the chassis.
const car=[
  // start, seat, stage, scale, target centre (if drawn away from the axle)
  [.08,.37,0],                  // battery tray
  [.10,.41,0,.4,366,548],      // rear drive
  [.17,.44,0,.4,241,620],      // front drive
  [.00,.30,0,.94],             // running gear
  [.26,.54,1,.5,245,617],      // cooling
  [.34,.64,1],                 // frame
  [.44,.70,2],                 // wiring
  [.53,.79,2],                 // cabin
  [.65,.96,3]                  // outer shell
]
// sequence: the layers in the order in which they are fitted, if the print order is another one.
export function assemblyPlan(frames,slug,bounds,sequence){
  const [spread,solid]=frames
  const sedan=slug==='automotive-tesla-model-s'
  const vehicle=slug===tesla||sedan,rocket=slug==='space-starship'
  const groups=[],keys=sequence||[...new Set(spread.map(r=>parent(seat(r))))]
  const seats=vehicle?[.44,.64,.79,.96]:[.96]
  const stages=seats.map((at,i)=>({at,rows:vehicle?solid.filter(row=>car[+parent(seat(row)).slice(1)][2]<=i):solid}))
  for(const row of spread){
    const [,,x,y]=row,key=seat(row)
    const id=parent(key)
    const lid=vehicle&&!sedan&&id==='L0'&&Number(key.split('-')[1])>=3
    const tag=rocket?key:lid?'lid':id
    const last=groups.at(-1)
    if(!last||last.tag!==tag||last.x!==x||last.y!==y)groups.push({tag,id,x,y,rows:[]})
    groups.at(-1).rows.push(row)
  }
  const count=keys.length
  for(const g of groups){
    const {x,y,id,rows,tag}=g
    const [left,top,w,h]=bounds(rows,0)
    const cx=left+w/2,cy=top+h/2
    let homeX=cx-x,homeY=cy-y,scale=1,stage=0
    const n=+id.slice(1)
    let slot=keys.indexOf(id)/Math.max(1,count-1)
    if(rocket){
      const target=solid.filter(r=>seat(r)===tag)
      if(target.length){
        const rect=bounds(target,0)
        homeX=rect[0]+rect[2]/2;homeY=rect[1]+rect[3]/2
        // The two engine callouts are enlarged in the spread.
        if(tag==='L0-1'||tag==='L4-1')scale=rect[3]/h
      }else{homeX=cx;homeY=cy}
      // Both stacks seat from the engines upwards. The central silhouette
      // is a height reference, independent of the two launch stages.
      slot=id==='ref'?.5:[0,.2,.55,.86,.05,.27,.63,.9,1][n]
    }
    const delay=Math.min(.59,.11*(count-1))
    let start=slot*delay,end=start+.96-delay
    if(vehicle){
      const spec=car[n]
      start=spec[0];end=spec[1];stage=spec[2]
      if(!sedan){scale=spec[3]??1;homeX=spec[4]??homeX;homeY=spec[5]??homeY}
      if(tag==='lid'){start=.19;end=.43;homeY+=66}
    }
    Object.assign(g,{cx,cy,w,h,homeX,homeY,scale,stage,start,end})
  }
  return {groups,stages,duration:vehicle?1440:480+Math.min(800,Math.max(0,count-2)*120)}
}

// Use one reversible time axis. The view must fit every layer still in
// transit, even if the final projection is much smaller than the open one.
export function pose(plan,art,time,expanded,assembled){
  const {groups,stages}=plan
  const lens=ease((time-.12)/.88)
  const frame=expanded.map((v,i)=>mix(v,assembled[i],lens))
  let [l,t,w,h]=frame,r=l+w,b=t+h
  const alpha=stages.map(({at})=>ease((time-at+.014)/.042))
  art.stages.forEach((node,i)=>{
    node.setAttribute('opacity',alpha[i]*(1-(alpha[i+1]||0)))
  })
  groups.forEach((g,i)=>{
    const node=art.open.children[i]
    const u=ease((time-g.start)/(g.end-g.start)),k=mix(1,g.scale,u)
    const x=mix(g.cx,g.homeX,u),y=mix(g.cy,g.homeY,u)
    node.setAttribute('transform',`translate(${x-g.cx*k} ${y-g.cy*k}) scale(${k})`)
    node.setAttribute('opacity',1-alpha[g.stage])
    const margin=Math.min(w,h)*.018
    const dw=g.w*k/2+margin,dh=g.h*k/2+margin
    const visible=1-alpha[g.stage]
    l-=Math.max(0,l-x+dw)*visible
    t-=Math.max(0,t-y+dh)*visible
    r+=Math.max(0,x+dw-r)*visible
    b+=Math.max(0,y+dh-b)*visible
  })
  return [l,t,r-l,b-t]
}
