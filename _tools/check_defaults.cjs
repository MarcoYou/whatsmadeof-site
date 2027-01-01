// Usage: node _tools/check_defaults.cjs http://127.0.0.1:8000/ chromium mouse
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {checkProjection}=require('./check_transparency.cjs')
const {offered}=require('./offered.cjs')
const {join}=require('node:path')
const [base='http://127.0.0.1:8000/',engine='chromium',mode='mouse',subset='all']=process.argv.slice(2)
const touch=mode==='touch'
const read=name=>readFileSync(join(__dirname,'../assets/sage',name),'utf8')
const {categories,types}=JSON.parse(read('desk/hierarchy-data.js').replace(/^export default /,'').trim().replace(/;$/,''))
const {products}=JSON.parse(read('supply/index.js').replace(/^export default /,'').trim().replace(/;$/,''))
const stateFor=slug=>slug==='battery-process'?'process':'partial'

async function verify(browser){
 const site=await offered()
 const errors=[],requests=[]
 const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1440,height:900},
  isMobile:touch,hasTouch:touch,reducedMotion:'reduce'})
 page.setDefaultTimeout(60000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])})
 page.on('request',r=>{if(/\/solids\/|\/three-r/.test(r.url()))requests.push(r.url())})
 await page.addInitScript(()=>{
  if(location.href==='about:blank')return // It has no storage.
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
 const checkRocketFrame=mode=>checkProjection(model,'space-starship',mode)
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
   const rect=selector=>document.querySelector(selector).getBoundingClientRect()
   const detail=rect('#explorer .detail'),lower=rect('.lower'),stage=rect('.stage')
   const info=innerWidth>=1180?detail.left<stage.left&&detail.top<stage.bottom&&Math.abs(detail.bottom-lower.bottom)<2:
    detail.top>=stage.bottom-1&&detail.bottom<=lower.top+1
   return {info,stats:document.querySelectorAll('#explorer .facts,#explorer .metric').length,drag:m.dataset.drag,radio:document.querySelector('[name=drag-mode]')!==null,
    locked:lock?.getAttribute('aria-pressed'),lockVisible:!!lock?.getClientRects().length,
    orbit:m.dataset.orbit,changes:window.modelChanges,split:!btn.hidden,caption:btn.innerText.trim(),
    state:btn.dataset.mode,description:btn.getAttribute('aria-label'),cube:!!document.querySelector('#path [data-icon=cube]')?.getClientRects().length,
    path:[...document.querySelectorAll('#path .path-name')].map(e=>e.textContent.trim()),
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
  assert.equal(v.split,view==='partial',slug)
  if(v.split){
   assert.equal(v.caption,'',slug+' icon-only control')
   assert.equal(v.state,'partial',slug)
   const start=site.start(slug,categories[types[slug][0]])
   assert.deepEqual(v.path,start,slug+' path of the whole product')
   assert.equal(v.cube,start.length===1,slug+' icon of a part on its own')
   assert.match(v.description,/반분해/,slug+' next action')
  }
  for(const [name,old,current] of v.changes){
   const expected=name==='data-view'?view:name==='data-drag'?'fixed':null
   assert((old===null||old===expected)&&current===expected,slug+' changed on first frame '+[name,old,current])
  }
  if(view==='partial')await checkProjection(model,slug,view)
 }
 if(subset!=='history'){
  const totals={}
  let count=0
  for(const slug of site.drawings){
   await go(slug)
   await fresh(slug)
   const v=stateFor(slug)
   totals[v]=(totals[v]||0)+1
   if(++count%25===0)console.log(engine,mode,count,slug)
  }
  // A saved address of a drawing that the site keeps only as a record opens the list.
  // Three are the exception. The place of the Model S is taken by the other Tesla, whose parts have the same numbers.
  // The place of two drawings of ship types is taken by one real ship: an old link opens the part that does the same work.
  const replaced={'automotive-tesla-model-s/L0-1':'automotive-tesla-model-y/L0-1','lng-carrier/L1-1':'lng-samsung-174k/L0','lng-membrane/L2-1':'lng-samsung-174k/L0-0'}
  const left=new Set(Object.keys(replaced).map(place=>place.split('/')[0]))
  for(const [old,now] of Object.entries(replaced)){
   const [slug,key]=now.split('/')
   assert(site.archived.includes(old.split('/')[0]))
   await page.evaluate(url=>{location.href=url},new URL('explore.html#sage/'+old,base).href)
   await page.locator('html[data-ready=yes] .desk[data-slug="'+slug+'"]').waitFor()
   await page.locator('#model[data-focus="'+key+'"]').waitFor()
  }
  for(const slug of site.archived.filter(slug=>!left.has(slug))){
   await page.evaluate(url=>{location.href=url},new URL('explore.html#sage/'+slug,base).href)
   await page.waitForFunction(()=>location.hash==='#sage/starship/catalog'&&document.querySelector('.desk[data-screen=catalog]'))
  }
  console.log(engine,mode,'PASS',site.archived.length,'archived addresses open the catalogue')
  // The site leads back to a list that this visit has seen. The next test needs a visit without one.
  await page.goto('about:blank')
  assert.deepEqual(requests,[],'unexpected 3D loads')
  assert.deepEqual(errors,[])
  console.log(engine,mode,'PASS initial frames, root information, no preselection and saved rotation ignored',count,totals)
 }
 if(subset!=='drawings'){
  const rocket='space-starship',[other]=site.examples(['semiconductor-socamm'])
  await go(rocket,'starship/L0-3','L0-3')
  await fresh(rocket,'L0-3')
  assert.equal(await q('[data-action=overview]').isHidden(),touch)
  await press(touch?'#path [data-action=vehicle]':'[data-action=overview]')
  await ready(rocket,'partial')
  await checkRocketFrame('partial')
  await press('#sgSplit')
  await ready(rocket,'exploded')
  assert.equal(await model.locator('[data-piece=ref],svg text').count(),0)
  await press('#sgSplit')
  await ready(rocket,'assembled')
  await checkRocketFrame('assembled')
  await press('#sgSplit')
  await ready(rocket,'partial')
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
  await ready(rocket,'partial')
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
  await ready(rocket,'partial')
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
