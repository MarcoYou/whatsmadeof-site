// Commits made by Actions do not trigger the legacy Pages builder. Read the
// published JSON directly from main. Keep the local snapshot if offline.
const publicFeed='https://raw.githubusercontent.com/MarcoYou/whatsmadeof-site/main/assets/sage/desk/movers.json'
const interval=300000
const day=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x
export function current(next,prev){
 if(!next?.venues||next.sessions!==5||next.minPct!==10||!day(next.firstClose)||!day(next.lastClose)||
    !Array.isArray(next.movers)||!Number.isInteger(next.checked)||!(next.eligible>0)||
    next.checked<next.eligible*.9||next.checked>next.eligible||next.movers.length>next.checked)return false
 const venues=Object.entries(next.venues)
 if(!venues.length||venues.some(([,v])=>!day(v?.from)||!day(v.asOf)||v.from>=v.asOf||
     v.asOf<next.firstClose||v.asOf>next.lastClose||!Number.isInteger(v.checked)||v.checked<1))return false
 if(venues.reduce((n,[,v])=>n+v.checked,0)!==next.checked)return false
 for(const [mic,v] of Object.entries(prev?.venues||{})){
  if(!next.venues[mic]||next.venues[mic].asOf<v.asOf)return false
 }
 if(new Set(next.movers.map(m=>m?.mic+'/'+m?.symbol)).size!==next.movers.length)return false
 return next.movers.every(m=>m&&next.venues[m.mic]?.asOf===m.asOf&&next.venues[m.mic]?.from===m.from&&
  next.venues[m.mic]?.listings?.[m.symbol]===m.id&&typeof m.id==='string'&&typeof m.quote==='string'&&
  Number.isFinite(m.dayPct)&&Number.isFinite(m.pct)&&m.pct>=10&&Array.isArray(m.series)&&
  m.series.length===6&&m.series[0]===0&&m.series.every(x=>Number.isFinite(x)&&x>-100)&&
  Math.abs((m.series[5]-m.series[4])*100/(100+m.series[4])-m.dayPct)<.001&&Math.abs(m.series[5]-m.pct)<.000051)
}

export function watchCloses(assets,notify){
 let next=0,busy=false,alarm
 const url=location.hostname==='marcoyou.github.io'?publicFeed:new URL('movers.json',import.meta.url)
 async function check(){
  if(busy||document.hidden||!document.querySelector('.home-trends'))return
  clearTimeout(alarm)
  const now=Date.now()
  if(now<next){
   alarm=setTimeout(check,next-now)
   return
  }
  next=now+interval
  busy=true
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000)
  try{
   const res=await fetch(url,{cache:'no-store',credentials:'omit',signal:controller.signal})
   if(!res.ok)return
   const data=await res.json()
   if(current(data,assets.movers)&&JSON.stringify(data)!==JSON.stringify(assets.movers)){
    assets.movers=data
    notify(data)
   }
  }catch{/* Keep showing the last verified closes and their actual dates. */}
  finally{
   clearTimeout(timer)
   busy=false
   alarm=setTimeout(check,Math.max(0,next-Date.now()))
  }
 }
 document.addEventListener('visibilitychange',check)
 window.addEventListener('pageshow',check)
 return check
}
