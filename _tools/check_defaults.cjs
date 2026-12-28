// Usage: node _tools/check_defaults.cjs http://127.0.0.1:8000/ chromium mouse
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {gunzipSync}=require('node:zlib')
const {join}=require('node:path')
const [base='http://127.0.0.1:8000/',engine='chromium',mode='mouse',subset='all']=process.argv.slice(2)
const touch=mode==='touch'
const read=name=>readFileSync(join(__dirname,'../assets/sage',name),'utf8')
const {categories,types}=JSON.parse(read('desk/hierarchy-data.js').replace(/^export default /,'').trim().replace(/;$/,''))
const {products}=JSON.parse(read('supply/index.js').replace(/^export default /,'').trim().replace(/;$/,''))
const stateFor=slug=>slug==='battery-process'?'process':'assembled'

function closedFrame(slug){
 const source=JSON.parse(read('models/'+slug+'.json'))
 const art=source.gzip?JSON.parse(gunzipSync(Buffer.from(source.gzip,'base64'))):source
 // A dedicated exterior can cover components visible in the cutaway.
 return (art.exterior||art.frames[1]).map(([key,index,x,y])=>[key,index,'translate('+x+' '+y+')'])
}
async function verify(browser){
 const errors=[],requests=[]
 const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1440,height:900},
  isMobile:touch,hasTouch:touch,reducedMotion:'reduce'})
 page.setDefaultTimeout(60000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])})
 page.on('request',r=>{if(/\/solids\/|\/three-r/.test(r.url()))requests.push(r.url())})
 await page.addInitScript(()=>{
  // Seed the old persistent option. Observe even state changes that happen
  // within a single paint, before Playwright can take a screenshot.
  localStorage.setItem('wmo-rotate-drawing','true')
  window.modelChanges=[]
  new MutationObserver(records=>{
   for(const r of records)if(r.target.id==='model'){
    const name=r.attributeName
    window.modelChanges.push([name,r.oldValue,r.target.getAttribute(name)])
   }
  }).observe(document,{subtree:true,attributes:true,attributeOldValue:true,attributeFilter:['data-view','data-drag','data-orbit']})
 })
 const q=s=>page.locator(s).first()
 const press=s=>q(s)[touch?'tap':'click']()
 const model=q('#model')
 const checkRocketFrame=async mode=>{
  const {expected,actual}=await model.evaluate((m,mode)=>{
   const items=sageRocketArt.frames[1].items
   const source=mode==='assembled'?items.filter(([id])=>id==='ref'):items
   return {
    expected:source.map(([id,x,y])=>[id,'translate('+x+' '+y+')']),
    actual:[...m.querySelectorAll('svg [data-piece]')].map(n=>[n.dataset.piece,n.getAttribute('transform')])
   }
  },mode)
  if(mode==='assembled')assert.equal(expected.length,1,'one complete Starship silhouette')
  else assert(expected.length>1,'Starship comparison drawing')
  assert.deepEqual(actual,expected,'Starship '+mode+' source and coordinates')
 }
 const ready=async(slug,view,part)=>{
  await q('html[data-ready=yes] .desk[data-slug="'+slug+'"][data-screen=products] #model[data-ready=true][data-view="'+view+'"]'+(part?'[data-focus="'+part+'"]':'')).waitFor()
 }
 async function go(slug,route=slug,part=null){
  const url=new URL('explore.html#sage/'+route,base).href
  if(page.url()==='about:blank')await page.goto(url,{waitUntil:'domcontentloaded'})
  else await page.evaluate(url=>{window.modelChanges.length=0;location.href=url},url)
  await ready(slug,part?'part':stateFor(slug),part)
 }
 const fresh=async(slug,part=null)=>{
  const view=part?'part':stateFor(slug)
  const v=await model.evaluate(m=>{
   const btn=document.querySelector('#sgSplit'),lock=document.querySelector('.stagehead button.drag-mode')
   const groups=[...m.querySelectorAll('svg [data-piece]')].map(n=>[n.dataset.piece,+n.dataset.shape,n.getAttribute('transform')])
   const rect=selector=>document.querySelector(selector).getBoundingClientRect()
   const detail=rect('#explorer .detail'),lower=rect('.lower'),stage=rect('.stage')
   const info=innerWidth>=1180?detail.left<stage.left&&detail.top<stage.bottom&&Math.abs(detail.bottom-lower.bottom)<2:
    detail.top>=stage.bottom-1&&detail.bottom<=lower.top+1
   return {info,stats:document.querySelectorAll('#explorer .facts,#explorer .metric').length,groups,drag:m.dataset.drag,radio:document.querySelector('[name=drag-mode]')!==null,
    locked:lock?.getAttribute('aria-pressed'),lockVisible:!!lock?.getClientRects().length,
    orbit:m.dataset.orbit,changes:window.modelChanges,split:!btn.hidden,caption:btn.innerText.trim(),
    state:btn.dataset.mode,description:btn.getAttribute('aria-label'),cube:!!document.querySelector('#path [data-icon=cube]')?.getClientRects().length,
    path:document.querySelector('#path').innerText.trim(),
    title:document.querySelector('#part').textContent,
    pressed:[...document.querySelectorAll('#tree [data-key][aria-pressed=true]')].map(n=>n.dataset.key),
    focus:m.dataset.focus,visible:!!m.getBoundingClientRect().height}
  })
  assert(v.visible,slug+' visible drawing')
  assert.equal(v.stats,0,slug+' standalone summary card removed')
  assert(v.info,slug+' expanded information card layout')
  assert.equal(v.drag,'fixed',slug)
  assert.equal(v.radio,false,slug+' removed the lower switch')
  assert.equal(v.lockVisible,slug!=='battery-process',slug+' lock visibility')
  if(v.lockVisible)assert.equal(v.locked,'false',slug+' rotation off')
  assert.equal(v.orbit,undefined,slug)
  assert.equal(v.focus,part||undefined,slug)
  assert.deepEqual(v.pressed,part?[part]:[],slug+' hierarchy selection')
  assert.equal(v.title,products[slug][2].find(([id])=>id===(part||'root'))[1],slug+' information panel')
  assert.equal(v.split,view==='assembled',slug)
  if(v.split){
   assert.equal(v.caption,'',slug+' icon-only control')
   assert.equal(v.state,'assembled',slug)
   assert.equal(v.path,categories[types[slug][0]],slug+' root category')
   assert(v.cube,slug+' root icon')
   assert.match(v.description,/반분해/,slug+' next action')
  }
  for(const [name,old,current] of v.changes){
   const expected=name==='data-view'?view:name==='data-drag'?'fixed':null
   assert((old===null||old===expected)&&current===expected,slug+' changed on first frame '+[name,old,current])
  }
  if(view==='assembled'){
   if(slug==='space-starship')await checkRocketFrame('assembled')
   else assert.deepEqual(v.groups,closedFrame(slug),slug)
  }
 }
 if(subset!=='history'){
  const totals={}
  let count=0
  for(const slug of Object.keys(products)){
   await go(slug)
   await fresh(slug)
   const v=stateFor(slug)
   totals[v]=(totals[v]||0)+1
   if(++count%25===0)console.log(engine,mode,count,slug)
  }
  assert.deepEqual(requests,[],'unexpected 3D loads')
  assert.deepEqual(errors,[])
  console.log(engine,mode,'PASS initial frames, root information, no preselection and saved rotation ignored',count,totals)
 }
 if(subset!=='drawings'){
  const rocket='space-starship',other='semiconductor-hbm'
  await go(rocket,'starship/L0-1','L0-1')
  await fresh(rocket,'L0-1')
  assert.equal(await q('[data-action=overview]').isHidden(),touch)
  await press(touch?'#path [data-action=vehicle]':'[data-action=overview]')
  await ready(rocket,'assembled')
  await checkRocketFrame('assembled')
  await press('#sgSplit')
  await ready(rocket,'partial')
  await checkRocketFrame('partial')
  await press('#sgSplit')
  await ready(rocket,'exploded')
  await press('button.drag-mode[aria-pressed=false]')
  await q('.orbit-angle select').selectOption('left')
  await q('#model[data-orbit=ready]').waitFor()
  await press('button.drag-mode[aria-pressed=true]')
  await go(other)
  await fresh(other)
  await page.goBack()
  await ready(rocket,'exploded')
  assert.equal(await model.getAttribute('data-orbit'),null)
  assert.equal(await q('.orbit-angle select').isHidden(),true)
  assert.equal(await model.getAttribute('data-drag'),'fixed')
  await press('button.drag-mode[aria-pressed=false]')
  assert.equal(await q('.orbit-angle select').inputValue(),'iso')
  await q('.orbit-angle select').selectOption('left')
  await q('#model[data-orbit=ready][data-starship=solid]').waitFor()
  await press('nav [data-action=products]')
  await q('#catalogResults').waitFor()
  await page.evaluate(()=>window.modelChanges.length=0)
  await press('#catalogResults a[href="#sage/starship"]')
  await ready(rocket,'assembled')
  assert.equal(await model.getAttribute('data-drag'),'fixed')
  assert.equal(await model.getAttribute('data-orbit'),null)
  await page.goBack()
  await q('#catalogResults').waitFor()
  await page.goBack()
  await ready(rocket,'exploded')
  await q('#model[data-orbit=ready][data-starship=solid]').waitFor()
  assert.equal(await model.getAttribute('data-drag'),'rotate')
  assert.equal(await q('.orbit-angle select').inputValue(),'left')
  await page.evaluate(()=>history.replaceState({...history.state,assembled:false,modeAtRoot:'exploded'},''))
  await page.reload({waitUntil:'domcontentloaded'})
  await ready(rocket,'assembled')
  await fresh(rocket)
  console.log(engine,mode,'PASS direct part, fresh catalogue entry, angle and assembly history, reload')
 }
 assert.deepEqual(errors,[])
 await page.close()
}
;(async()=>{
 const browser=await ({chromium,webkit})[engine].launch(engine==='chromium'?{args:['--enable-unsafe-swiftshader']}:{})
 try{await verify(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
