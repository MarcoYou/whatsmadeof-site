// Run against a local Pages copy. Example: node _tools/check_starship.cjs http://localhost:8000/ chromium
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const [url='http://127.0.0.1:8000/',engine='chromium']=process.argv.slice(2)

async function check(browser,touch){
 const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1440,height:900},isMobile:touch,hasTouch:touch,reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
 page.setDefaultTimeout(60000)
 const press=s=>page.locator(s)[touch?'tap':'click']()
 const model=page.locator('#model')
 const angle=page.locator('.orbit-angle select')
 await page.goto(new URL('explore.html#sage/starship',url).href)
 await page.locator('#model[data-ready=true]').waitFor()
 await page.evaluate(()=>document.fonts.ready)
 const checkSheet=async mode=>{
  assert.equal(await model.getAttribute('data-view'),mode)
  assert.equal(await model.locator('svg text').count(),0,mode+' has drawing labels')
  const keys=await model.locator('svg [data-piece]').evaluateAll(parts=>parts.map(p=>p.dataset.piece))
  if(mode==='assembled'){
   assert.deepEqual(keys,['ref'],'exterior must show the single stack')
   assert(await model.locator('svg [data-piece=ref]').isVisible(),'exterior is hidden')
  }else {
   assert(!keys.includes('ref'),mode+' duplicates the stack')
   for(const key of ['L0-3','L0-4','L0-5','L0-6'])assert(keys.includes(key),mode+' omits '+key)
  }
 }
 assert.equal(await model.getAttribute('data-drag'),'fixed')
 await checkSheet('partial')
 for(const mode of ['exploded','assembled','partial','exploded']){
  await press('#sgSplit')
  await checkSheet(mode)
 }
 const geometry=()=>model.evaluate(m=>{
  const rect=s=>{
   const {x,y,width,height}=document.querySelector(s).getBoundingClientRect()
   return [x,y,width,height]
  }
  return [m.querySelector('svg').getAttribute('viewBox'),...['#model','.drag-mode','[data-action=reset]','#sgSplit','[data-piece=L0-3]','[data-piece=L0-5]','[data-piece=L6-2]'].map(rect)]
 })
 const initial=await geometry()
 const [[mx,my,mw,mh],[bx,by,bw,bh],[rx,ry],[sx,sy]]=initial.slice(1,5)
 // A finger needs 44px. A mouse works the size that it sees.
 const least=touch?44:32
 assert(bx>mx+mw/2&&by+bh<=my+1&&bw>=least&&bh>=least,'lock target above the right of the drawing')
 assert(bx+bw<=sx+.1&&Math.abs(by-sy)<1&&rx<mx+mw/2&&ry>=my+mh-1,'top and bottom control positions')
 await press('[data-action=in]')
 const zoomed=await geometry()
 assert.notEqual(initial[0],zoomed[0])
 await press('button.drag-mode[aria-pressed=false]')
 assert.equal(await model.getAttribute('data-orbit'),null)
 assert.deepEqual(await geometry(),zoomed)
 await press('button.drag-mode[aria-pressed=true]')
 assert.equal(await angle.isVisible(),false)
 assert.deepEqual(await geometry(),zoomed)
 await press('button.drag-mode[aria-pressed=false]')
 await angle.selectOption('front')
 await page.locator('#model[data-orbit=ready][data-starship=solid]').waitFor()
 await angle.selectOption('iso')
 assert.deepEqual(await geometry(),zoomed)
 await press('[data-action=reset]')
 assert.deepEqual(await geometry(),initial)
 await checkSheet('exploded')
 // A camera turn must change pixels and retain the same frame.
 const frame=()=>model.locator('canvas').evaluate(c=>{
  const copy=document.createElement('canvas')
  copy.width=140;copy.height=120
  const g=copy.getContext('2d')
  g.drawImage(c,0,0,140,120)
  const pixels=g.getImageData(0,0,140,120).data
  let ink=0
  for(let i=3;i<pixels.length;i+=4)if(pixels[i]>20)ink++
  return [ink,copy.toDataURL()]
 })
 const frames=new Set()
 for(const side of ['front','back','left','right','top','bottom']){
  await angle.selectOption(side)
  assert.equal(await model.getAttribute('data-starship'),'solid')
  const [ink,screen]=await frame()
  assert(ink>70,side+' missing geometry '+ink)
  frames.add(screen)
  assert.deepEqual((await geometry()).slice(1,5),initial.slice(1,5))
 }
 assert.equal(frames.size,6)
 await angle.selectOption('iso')
 assert.deepEqual(await geometry(),initial)
 await model.press('ArrowLeft')
 assert.equal(await angle.inputValue(),'custom')
 await press('button.drag-mode[aria-pressed=true]')
 assert.equal(await model.getAttribute('data-orbit'),null)
 assert.deepEqual(await geometry(),initial)
 await model.press('ArrowRight')
 assert.equal(await angle.isVisible(),false)
 assert.deepEqual(await geometry(),initial)
 await press('button.drag-mode[aria-pressed=false]')
 assert.equal(await angle.inputValue(),'iso')
 await model.press('ArrowLeft')
 const rotated=await frame()
 await press('#sgSplit')
 assert.equal(await model.getAttribute('data-view'),'assembled')
 assert.notDeepEqual(await frame(),rotated)
 await press('#sgSplit')
 assert.equal(await model.getAttribute('data-view'),'partial')
 assert((await frame())[0]>70)
 await press('#sgSplit')
 assert.equal(await model.getAttribute('data-view'),'exploded')
 await press('#tree [data-key=L0-3]')
 assert.equal(await model.getAttribute('data-focus'),'L0-3')
 assert((await frame())[0]>70)
 assert.equal(await page.locator('[data-action=overview]').isHidden(),touch)
 await press(touch?'#path [data-action=vehicle]':'[data-action=overview]')
 assert.equal(await model.getAttribute('data-focus'),null)
 await press('button.drag-mode[aria-pressed=true]')
 assert.equal(await model.getAttribute('data-orbit'),null)
 assert.equal(await model.getAttribute('data-drag'),'fixed')
 assert.equal((await geometry())[0],initial[0])
 assert.deepEqual(errors,[])
 console.log(engine,touch?'touch':'mouse','PASS zoom, registration, six sides, keyboard, lock, assembly, Raptor focus, return')
 await page.close()
}
;(async()=>{
 const browser=await ({chromium,webkit})[engine].launch(engine==='chromium'?{args:['--enable-unsafe-swiftshader']}:{})
 try{for(const touch of [false,true])await check(browser,touch)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
