// Run against a local copy with Playwright WebKit or Chromium. The WebKit
// regression depends on a live WebGL canvas, not just a responsive CSS box.
const assert=require('node:assert/strict')
const {webkit,chromium}=require('playwright')
const [url='http://127.0.0.1:8000/',engine='webkit']=process.argv.slice(2)
async function verify(browser){
 const page=await browser.newPage({viewport:{width:440,height:748},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(new URL('explore.html#sage/automotive-tesla-model-s',url).href)
 const split=page.locator('#sgSplit')
 await page.locator('#model[data-ready=true]').waitFor()
 await page.evaluate(()=>document.fonts.ready)
 assert.equal(await page.locator('#model').getAttribute('data-view'),'assembled')
 assert.equal(await page.locator('#model').getAttribute('data-drag'),'fixed')
 await split.tap()
 assert.equal(await page.locator('#model').getAttribute('data-view'),'partial')
 await split.tap()
 assert.equal(await page.locator('#model').getAttribute('data-view'),'exploded')
 await page.locator('.drag-mode [value=rotate]').tap()
 await page.locator('#model[data-orbit=ready] canvas').waitFor()
 async function check(side){
  const result=await page.evaluate(()=>{
   const rect=s=>document.querySelector(s).getBoundingClientRect()
   const canvas=rect('.orbit-panel canvas'),model=rect('#model')
   const obstacles=[...document.querySelectorAll('.stage :is(button,select,.drag-mode)')].filter(e=>e.getClientRects().length)
   const collisions=obstacles.filter(e=>{
    const b=e.getBoundingClientRect()
    return b.left<canvas.right&&b.right>canvas.left&&b.top<canvas.bottom&&b.bottom>canvas.top
   }).map(e=>e.getAttribute('aria-label')||e.className)
   return {collisions,width:canvas.width,height:canvas.height,
    contained:canvas.bottom<=model.bottom+.1&&canvas.top>=rect('.orbit-head').bottom-.1,
    side:rect('[data-action=reset]').right<=canvas.left&&rect('[data-action=next]').left>=canvas.right}
  })
  assert.deepEqual(result.collisions,[])
  assert.ok(result.contained&&result.width>0&&result.height>0,JSON.stringify(result))
  assert.equal(result.side,side)
 }
 for(const [width,height] of [[440,748],[320,568],[390,844],[768,1024],[1024,768],[1440,900]]){
  await page.setViewportSize({width,height})
  await check(width<=720)
 }
 await page.setViewportSize({width:440,height:748})
 await page.locator('.orbit-angle select').selectOption('bottom')
 await page.locator('[data-action=in]').tap()
 await check(true)
 await page.locator('[data-action=reset]').tap()
 assert.equal(await page.locator('.orbit-angle select').inputValue(),'iso')
 await split.tap()
 assert.equal(await page.locator('#model').getAttribute('data-view'),'assembled')
 await check(false)
 assert.deepEqual(errors,[])
 console.log(engine,'PASS mobile rails, viewport bounds, zoom, reset and assembly')
}
;(async()=>{
 const browser=await ({webkit,chromium})[engine].launch(engine==='chromium'?{args:['--enable-unsafe-swiftshader']}:{})
 try{await verify(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
