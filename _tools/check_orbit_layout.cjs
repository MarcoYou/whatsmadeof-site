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
 await page.locator('.stagehead button.drag-mode[aria-pressed=false]').tap()
 await page.locator('#model[data-orbit=ready] canvas').waitFor()
 async function check(){
  const result=await page.evaluate(()=>{
   const rect=s=>document.querySelector(s).getBoundingClientRect()
   const canvas=rect('.orbit-panel canvas'),model=rect('#model')
   const obstacles=[...document.querySelectorAll('.stage :is(button,select,.drag-mode)')].filter(e=>e.getClientRects().length)
   const collisions=obstacles.filter(e=>{
    const b=e.getBoundingClientRect()
    return b.left<canvas.right&&b.right>canvas.left&&b.top<canvas.bottom&&b.bottom>canvas.top
   }).map(e=>e.getAttribute('aria-label')||e.className)
   const keys=['up','down','prev','next'].map(k=>rect('[data-action='+k+']'))
   const [up,down,prev,next]=keys,reset=rect('[data-action=reset]'),pad=rect('.controls .part-pad')
   const back=getComputedStyle(document.querySelector('.part-pad'),'::before')
   const faceWidth=pad.width-parseFloat(back.left)-parseFloat(back.right)
   const faceHeight=pad.height-parseFloat(back.top)-parseFloat(back.bottom)
   const seamless=Array.from(document.querySelectorAll('.part-pad .tool')).every(e=>{
    const s=getComputedStyle(e)
    return s.backgroundImage==='none'&&s.boxShadow==='none'&&e.firstElementChild.dataset.icon.startsWith('chevron-')
   })
   const bounds=b=>[b.left-pad.left,b.top-pad.top,b.width,b.height]
   const overlap=(a,b)=>a.left<b.right-.1&&a.right>b.left+.1&&a.top<b.bottom-.1&&a.bottom>b.top+.1
   return {collisions,width:canvas.width,height:canvas.height,
    seamless,pad:[pad.width,pad.height,faceWidth,faceHeight],slots:keys.map(bounds),
    targets:keys.every((k,i)=>k.width>=24&&k.height>=24&&k.right<=innerWidth+.1&&
      !overlap(k,reset)&&keys.every((b,j)=>i===j||!overlap(k,b))),
    contained:canvas.bottom<=model.bottom+.1&&canvas.top>=rect('.orbit-head').bottom-.1,
    bottom:reset.top>=canvas.bottom-.1&&keys.every(b=>b.top>=canvas.bottom-.1)&&reset.right<=prev.left+.1,
    direction:up.top<down.top&&prev.left<next.left&&next.right>model.left+model.width/2}
  })
  assert.deepEqual(result.collisions,[])
  // Only the visible surface shrinks. The four touch targets retain their size.
  assert(result.seamless)
  assert.deepEqual(result.pad,[96,48,88,36])
  assert.deepEqual(result.slots,[[32,0,32,24],[32,24,32,24],[0,0,32,48],[64,0,32,48]])
  assert.ok(result.contained&&result.width>0&&result.height>0,JSON.stringify(result))
  assert(result.bottom&&result.targets&&result.direction,JSON.stringify(result))
 }
 for(const [width,height] of [[440,748],[320,568],[390,844],[768,1024],[1024,768],[1440,900]]){
  await page.setViewportSize({width,height})
  await check()
 }
 await page.setViewportSize({width:440,height:748})
 await page.locator('.orbit-angle select').selectOption('bottom')
 await page.locator('[data-action=in]').tap()
 await check()
 await page.locator('[data-action=reset]').tap()
 assert.equal(await page.locator('.orbit-angle select').inputValue(),'iso')
 await split.tap()
 assert.equal(await page.locator('#model').getAttribute('data-view'),'assembled')
 await check()
 assert.deepEqual(errors,[])
 console.log(engine,'PASS 88×36 surface, 32×48 sides, 32×24 centre, viewport bounds, zoom, reset and assembly')
}
;(async()=>{
 const browser=await ({webkit,chromium})[engine].launch(engine==='chromium'?{args:['--enable-unsafe-swiftshader']}:{})
 try{await verify(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
