// node _tools/check_layers.cjs http://127.0.0.1:8000/ chromium mouse [catalog|history|orbit|all] [slug...]
// Use touch as the third argument to exercise the narrow stage with touch events.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {checkProjection,observeScene,readScene,checkOrbit}=require('./check_transparency.cjs')
const {offered}=require('./offered.cjs')
const [base='http://127.0.0.1:8000/',engine='chromium',input='mouse',suite='all',...only]=process.argv.slice(2)
const touch=input==='touch'
const read=name=>readFileSync(join(__dirname,'../assets/sage',name),'utf8')
const {categories,types}=JSON.parse(read('desk/hierarchy-data.js').replace(/^export default /,'').trim().replace(/;$/,''))
const modes=['assembled','partial','exploded']
const labels=['외관','반분해','분해']
const processPage='battery-process'
const examples=['automotive-tesla-model-y','automotive-hyundai-ioniq5','space-starship','space-starlink',
 'ai-mac-studio','ai-dgx-spark','ai-gpu','semiconductor-socamm','lng-carrier','lng-membrane','lng-sus304l','electronics-phone']

// Sample actual rendered parts. A changed mode or a new viewBox by itself
// cannot make an empty layer count as a successful transition.
function readDrawing(){
 const m=document.querySelector('#model'),b=document.querySelector('#sgSplit')
 const svg=m.querySelector(':scope>svg'),bounds=m.getBoundingClientRect()
 const r=b.getBoundingClientRect()
 // Sample the left/right interior of each plate in SVG coordinates.
 // Merely changing the button's data-mode cannot pass this check.
 const fills=[...b.querySelectorAll('svg path')].filter(el=>getComputedStyle(el).fill!=='none').reverse()
 const swatch=document.createElement('canvas')
 swatch.width=swatch.height=1
 const paint=swatch.getContext('2d',{willReadFrequently:true})
 const plates=[5.8,10.6,15.4].map(y=>[8,16].map(x=>{
  const el=fills.find(path=>path.isPointInFill(new DOMPoint(x,y)))
  if(!el)return '?'
  // Let the browser convert both the kit's OKLCH colors and sRGB white.
  paint.clearRect(0,0,1,1)
  paint.fillStyle=getComputedStyle(el).fill
  paint.fillRect(0,0,1,1)
  const [r,g,b,a]=paint.getImageData(0,0,1,1).data
  if(a===255&&Math.max(r,g,b)<95)return 'B'
  if(a===255&&Math.min(r,g,b)>200)return 'W'
  return '?'
 }).join(''))
 const parts=svg?[...svg.querySelectorAll('[data-piece]')]:[]
 let visible=0
 const geometry=parts.map(el=>{
  const {left,top,right,bottom,width,height}=el.getBoundingClientRect()
  const css=getComputedStyle(el)
  if(width>0&&height>0&&right>bounds.left&&left<bounds.right&&bottom>bounds.top&&top<bounds.bottom&&
    css.visibility==='visible'&&css.display!=='none'&&Number(css.opacity)>0)visible++
  return [el.dataset.piece,el.dataset.shape,el.getAttribute('transform'),css.opacity,
   Math.round((left-bounds.left)*100),Math.round((top-bounds.top)*100)]
 })
 return {view:m.dataset.view,mode:b.dataset.mode,caption:b.innerText.trim(),label:b.getAttribute('aria-label'),plates,
  cube:!!document.querySelector('#path [data-icon=cube]')?.getClientRects().length,
  path:[...document.querySelectorAll('#path .path-name')].map(e=>e.textContent.trim()),drag:m.dataset.drag,shown:!!(r.width&&r.height),
  instances:document.querySelectorAll('#sgSplit').length,size:[r.width,r.height],visible,
  overflow:document.documentElement.scrollWidth-innerWidth,geometry:JSON.stringify(geometry)}
}

// A real click/tap, including a hit test of the visible control, avoids
// bypassing pointer interception from a header, island or overlay.
function hitPoint(selector){
 const el=document.querySelector(selector)
 if(!el)return null
 el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})
 const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
 return el.contains(document.elementFromPoint(x,y))?[x,y]:null
}
async function verify(browser){
 const site=await offered()
 const errors=[]
 const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1440,height:900},isMobile:touch,hasTouch:touch,reducedMotion:'reduce'})
 page.setDefaultTimeout(45000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])})
 const q=s=>page.locator(s).first(),button=q('#sgSplit'),model=q('#model')
 const press=async selector=>{
  const point=await page.evaluate(hitPoint,selector)
  assert(point,selector+' centre is blocked')
  if(touch)await page.touchscreen.tap(...point)
  else await page.mouse.click(...point)
 }
 const open=async slug=>{
  assert(site.has(slug),slug+' is not offered')
  const url=new URL('explore.html#sage/'+slug,base).href
  if(page.url()==='about:blank')await page.goto(url,{waitUntil:'domcontentloaded'})
  else await page.evaluate(href=>{location.href=href},url)
  await q('html[data-ready=yes] .desk[data-slug="'+slug+'"][data-screen=products] #model[data-ready=true]').waitFor({state:'attached'})
  await page.evaluate(()=>document.fonts.ready)
 }
 const framing=new Map()
 const checkMode=async(slug,mode)=>{
  const v=await page.evaluate(readDrawing)
  const message=slug+' '+mode
  assert.equal(v.view,mode,message+' diagram')
  assert.equal(v.drag,'fixed',message+' gesture')
  assert(v.overflow<2,message+' horizontal overflow')
  assert.equal(v.shown,slug!==processPage,message+' control visibility')
  if(!v.shown){
   assert.deepEqual(v.path,['제조 공정'],message+' process label')
   assert(v.cube,message+' process icon')
   return
  }
  const index=modes.indexOf(mode),next=labels[(index+1)%3]
  assert.equal(v.instances,1,message+' control count')
  assert.equal(v.mode,mode,message+' control state')
  assert.deepEqual(v.plates,Array(3).fill(['BB','BW','WW'][index]),message+' icon fill')
  assert.equal(v.caption,'',message+' icon only')
  const start=site.start(slug,categories[types[slug][0]])
  assert.deepEqual(v.path,start,message+' path independent of assembly')
  assert.equal(v.cube,start.length===1,message+' icon of a part on its own')
  assert.equal(v.label,'현재 '+labels[index]+', '+next+(next==='외관'?'으로':'로')+' 전환',message+' accessible state and next action')
  if(touch)assert(v.size.every(n=>n>=44),message+' small touch target '+v.size)
  assert(v.visible>0,message+' empty or outside stage')
  const {box,signature}=await checkProjection(model,slug,mode)
  if(mode!=='exploded'&&slug!=='space-starship'){
   if(framing.has(slug))assert.equal(box,framing.get(slug),message+' camera framing changed')
   else framing.set(slug,box)
  }
  return v.geometry+signature
 }
 if(suite==='all'||suite==='catalog'){
  const list=only.length?only:site.drawings
  let cycles=0,sheets=0
  for(const slug of list){
   try{
    await open(slug)
    if(slug===processPage){
     await checkMode(slug,'process')
     sheets++
     continue
    }
    const signatures=[await checkMode(slug,'partial')]
    for(const mode of ['exploded','assembled','partial']){
     await press('#sgSplit')
     signatures.push(await checkMode(slug,mode))
    }
    assert.equal(new Set(signatures.slice(0,3)).size,3,slug+' identical renderings')
    assert(signatures[0]===signatures[3],slug+' partial not restored')
    cycles++
    if(cycles%20===0)console.log(engine,input,cycles,'cycles',slug)
   }catch(e){console.error('Failed product',slug);throw e}
  }
  assert.equal(cycles+sheets,list.length)
  console.log(engine,input,'PASS',list.length,'products,',cycles,'three-state controls,',sheets,'process pages')
 }
 const samples=(only.length?only:site.examples(examples)).filter(s=>s!==processPage)
 if(suite==='all'||suite==='history'){
  for(const slug of samples){
   await open(slug)
   const initial=await checkMode(slug,'partial')
   if(touch)await press('#sgSplit')
   else await button.press('Enter')
   await checkMode(slug,'exploded')
   await press('#sgSplit')
   const exterior=await checkMode(slug,'assembled')
   await press('#sgSplit')
   const partial=await checkMode(slug,'partial')
   assert.equal(partial,initial,slug+' partial before selecting a part')
   for(const action of ['up','prev','next'])assert(await q('[data-action='+action+']').isDisabled(),slug+' root '+action)
   const first=await q('#tree .root-label[data-key]').getAttribute('data-key')
   await press('[data-action=down]')
   await q('#model[data-view=part]').waitFor()
   assert.equal(await page.locator('.controls :is([data-action=jumpInfo],[data-action=jumpTree])').count(),0,slug+' redundant shortcuts')
   assert.equal(await model.getAttribute('data-focus'),first,slug+' first child')
   assert.equal(await q('#part-choice').inputValue(),first,slug+' breadcrumb selection')
   const alone=await page.locator('#tree .root-label[data-key]').count()===1
   assert.equal(await q('#part-choice').isDisabled(),alone,slug+' peer picker availability')
   for(const action of ['prev','next'])assert.equal(await q('[data-action='+action+']').isDisabled(),alone,slug+' '+action)
   const key=await model.getAttribute('data-focus')
   assert(key&&await button.isHidden(),slug+' detail should replace layer control')
   assert.equal(await q('#tree [data-key="'+key+'"]').getAttribute('aria-pressed'),'true')
   await press('header [data-action=back]')
   await q('#model[data-view=partial]').waitFor()
   assert(await checkMode(slug,'partial')===partial,slug+' partial drawing after Back')
   await press('header [data-action=forward]')
   await q('#model[data-focus="'+key+'"]').waitFor()
   await press('[data-action=overview]')
   assert(await checkMode(slug,'partial')===partial,slug+' partial drawing after Overview')
   if(touch)await press('#sgSplit')
   else await button.press('Space')
   await checkMode(slug,'exploded')
   await press('#sgSplit')
   assert.equal(await checkMode(slug,'assembled'),exterior,slug+' exterior not restored')
   // A single-slug run reuses this URL in the orbit suite.
   await press('#sgSplit')
   assert.equal(await checkMode(slug,'partial'),initial,slug+' partial not restored after history')
   console.log(engine,input,'PASS',slug,'partial, part, back, forward and overview')
  }
 }
 if(suite==='all'||suite==='orbit'){
  for(const slug of samples){
   await open(slug)
   await checkMode(slug,'partial')
   await press('button.drag-mode[aria-pressed=false]')
   assert.equal(await model.getAttribute('data-orbit'),null)
   // Use the same oblique angle across the cycle. A front/side view can
   // hide the gap between layers, especially on thin LNG panels.
   await model.press('ArrowLeft')
   await q('#model[data-orbit=ready]').waitFor()
   await page.evaluate(observeScene)
   await model.press('ArrowLeft')
   const pictures=[],scenes=[]
   for(const expected of ['partial','exploded','assembled','partial']){
    if(pictures.length)await press('#sgSplit')
    assert.equal(await model.getAttribute('data-view'),expected,slug)
    assert.equal(await button.getAttribute('data-mode'),expected,slug)
    assert.equal(await q('.orbit-angle select').inputValue(),'custom',slug)
    const frame=await q('#model canvas').evaluate(c=>{
     const sample=document.createElement('canvas')
     sample.width=240;sample.height=200
     const ctx=sample.getContext('2d')
     ctx.drawImage(c,0,0,240,200)
     const ink=ctx.getImageData(0,0,240,200).data.some((v,i)=>i%4===3&&v>80)
     return ink&&getComputedStyle(c).opacity!=='0'&&sample.toDataURL()
    })
    assert(frame,slug+' empty 3D view in '+expected)
    pictures.push(frame)
    scenes.push(await page.evaluate(readScene))
   }
   await checkOrbit(slug,scenes,await model.getAttribute('data-variant'))
   assert.equal(new Set(pictures.slice(0,3)).size,3,slug+' 3D layers do not separate')
   assert(pictures[0]===pictures[3],slug+' partial 3D view changed after cycle')
   await press('button.drag-mode[aria-pressed=true]')
   await checkMode(slug,'partial')
   console.log(engine,input,'PASS',slug,'three distinct rotated layers, angle and drawing recovery')
  }
 }
 assert.deepEqual(errors,[])
 await page.close()
}
;(async()=>{
 assert(['mouse','touch'].includes(input)&&['all','catalog','history','orbit'].includes(suite),'Unknown input or suite')
 const browser=await ({chromium,webkit})[engine].launch(engine==='chromium'?{args:['--enable-unsafe-swiftshader']}:{})
 try{await verify(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
