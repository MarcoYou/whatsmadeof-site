// Run against a local copy with Playwright WebKit or Chromium. The WebKit
// regression depends on a live WebGL canvas, not just a responsive CSS box.
const assert=require('node:assert/strict')
const {webkit,chromium}=require('playwright')
const [url='http://127.0.0.1:8000/',engine='webkit']=process.argv.slice(2)
// The cards below the drawing stay open until the reader folds them. Folded, they are
// bars that still open their card, and the drawing gets the height.
async function bars(browser,width,height){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
 await page.goto(new URL('explore.html#sage/automotive-hyundai-ioniq5',url).href)
 await page.locator('#model[data-ready=true]').waitFor()
 const fold=page.locator('.fold-lower'),size=width+'x'+height
 const read=()=>page.evaluate(()=>{
  const box=s=>document.querySelector(s).getBoundingClientRect()
  return {drawing:box('#model').height,bars:['.map','.also',...(innerWidth<1180?['.detail']:[])].map(s=>box('.desk '+s)).map(b=>[b.height,b.top,b.bottom]),
   sideways:document.documentElement.scrollWidth-innerWidth}
 })
 const heights=r=>[r.drawing,...r.bars.map(([h])=>h)]
 const open=await read()
 await page.click('#sgSplit')
 assert.deepEqual(heights(await read()),heights(open),size+' opening the product must not fold the cards')
 assert.equal(await fold.getAttribute('aria-expanded'),'true')
 await fold.click()
 assert.equal(await fold.getAttribute('aria-expanded'),'false')
 const folded=await read()
 assert(folded.drawing>open.drawing*1.2,size+' drawing '+open.drawing+' > '+folded.drawing)
 assert(folded.bars.every(([h,top,bottom])=>h<=44&&Math.abs(top-folded.bars[0][1])<1&&bottom<=height),size+' bars '+JSON.stringify(folded.bars))
 assert.equal(folded.sideways,0)
 if(width<=720)assert(await page.locator('.kit-nav.is-folded').count(),size+' the menu must not cover the bars')
 await page.locator('.also').click({position:{x:12,y:12}})
 assert.equal(await page.locator('#heading').textContent(),'연관 품목')
 await page.click('dialog [data-action=close]')
 await fold.click()
 assert.deepEqual(heights(await read()),heights(open))
 await page.close()
}
async function verify(browser){
 const page=await browser.newPage({viewport:{width:440,height:748},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(new URL('explore.html#sage/automotive-hyundai-ioniq5',url).href)
 const split=page.locator('#sgSplit')
 await page.locator('#model[data-ready=true]').waitFor()
 await page.evaluate(()=>document.fonts.ready)
 assert.equal(await page.locator('#model').getAttribute('data-view'),'partial')
 assert.equal(await page.locator('#model').getAttribute('data-drag'),'fixed')
 await split.tap()
 assert.equal(await page.locator('#model').getAttribute('data-view'),'exploded')
 const model=page.locator('#model')
 const before=await model.boundingBox()
 const drag=page.locator('.stagehead button.drag-mode')
 const angle=page.locator('.stagehead .orbit-angle select')
 await drag.tap()
 assert.equal(await drag.getAttribute('aria-pressed'),'true')
 assert.equal(await model.getAttribute('data-orbit'),null)
 assert.deepEqual(await model.boundingBox(),before)
 assert.equal(await page.locator('.orbit-head').count(),0)
 await angle.selectOption('front')
 await page.locator('#model[data-orbit=ready] canvas').waitFor()
 async function check(){
  const result=await page.evaluate(()=>{
   const rect=s=>document.querySelector(s).getBoundingClientRect()
   const canvas=rect('.orbit-panel canvas'),model=rect('#model')
   const angle=rect('.orbit-angle select'),lock=rect('.drag-mode'),path=rect('#path')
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
    contained:canvas.bottom<=model.bottom+.1&&canvas.top>=model.top-.1,
    aligned:angle.right<=lock.left+.1&&angle.left>=path.right-.1&&Math.abs((angle.top+angle.bottom)-(lock.top+lock.bottom))<2,
    bottom:reset.top>=canvas.bottom-.1&&keys.every(b=>b.top>=canvas.bottom-.1)&&reset.right<=prev.left+.1,
    direction:up.top<down.top&&prev.left<next.left&&next.right>model.left+model.width/2}
  })
  assert.deepEqual(result.collisions,[])
  // Only the visible surface shrinks. The four touch targets retain their size.
  assert(result.seamless)
  assert.deepEqual(result.pad,[96,48,88,36])
  assert.deepEqual(result.slots,[[32,0,32,24],[32,24,32,24],[0,0,32,48],[64,0,32,48]])
  assert.ok(result.aligned&&result.contained&&result.width>0&&result.height>0,JSON.stringify(result))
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
 assert.equal(await model.getAttribute('data-orbit'),null)
 await split.tap()
 assert.equal(await model.getAttribute('data-view'),'assembled')
 await angle.selectOption('left')
 await check()
 await drag.tap()
 assert.equal(await angle.isVisible(),false)
 assert.equal(await model.getAttribute('data-orbit'),null)
 assert.deepEqual(await model.boundingBox(),before)

 // A real turn on the DGX chassis must be reversible without a separate
 // "drawing" button. Preserve the print, including its zoom, on relock.
 await page.goto(new URL('explore.html#sage/ai-dgx-spark',url).href)
 await page.locator('.desk[data-slug=ai-dgx-spark] #model[data-ready=true]').waitFor()
 const print=page.locator('#model>svg')
 const drawing=()=>print.evaluate(svg=>[getComputedStyle(svg).visibility,svg.getAttribute('viewBox'),
   svg.parentElement.dataset.view,svg.parentElement.dataset.focus,svg.getBoundingClientRect().toJSON()])
 const original=await drawing()
 await page.locator('[data-action=in]').tap()
 const zoomed=await drawing()
 assert.notEqual(original[1],zoomed[1])
 await drag.tap()
 assert.deepEqual(await drawing(),zoomed)
 assert.equal(await angle.inputValue(),'iso')
 await model.press('ArrowLeft')
 await model.locator('canvas').waitFor()
 assert.equal(await angle.inputValue(),'custom')
 assert.equal(await print.isVisible(),false)
 await drag.tap()
 assert.deepEqual(await drawing(),zoomed)
 assert.equal(await angle.isVisible(),false)
 assert.equal(await model.locator('canvas').isVisible(),false)
 await drag.tap()
 assert.equal(await angle.inputValue(),'iso')
 await angle.selectOption('right')
 await model.locator('canvas').waitFor()
 await angle.selectOption('iso')
 assert.deepEqual(await drawing(),zoomed)
 await model.press('0')
 assert.deepEqual(await drawing(),original)
 assert.deepEqual(errors,[])
 console.log(engine,'PASS pad, viewport bounds, zoom, assembly, DGX rotation, original print on relock, default and reset')
}
;(async()=>{
 const browser=await ({webkit,chromium})[engine].launch(engine==='chromium'?{args:['--enable-unsafe-swiftshader']}:{})
 try{await verify(browser);await Promise.all([[1440,900],[1040,760],[820,1180],[390,844],[393,659]].map(v=>bars(browser,...v)))}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
