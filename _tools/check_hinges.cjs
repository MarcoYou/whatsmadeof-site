// Run against an actual served site. CDP exercises browser scrolling and
// pointer cancellation, which synthetic PointerEvents do not reproduce.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base=process.argv[2]||'http://127.0.0.1:4458/'
const models=['iphone-duo','galaxy-z-flip8','galaxy-z-fold8']

async function check(browser,id,touch){
 const flip=id==='galaxy-z-flip8'
 const page=await browser.newPage({isMobile:touch,hasTouch:touch,reducedMotion:'reduce',
  viewport:touch?{width:390,height:844}:{width:1440,height:900}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const model=page.locator('#model')
 const cdp=touch&&await page.context().newCDPSession(page)
 const angle=()=>model.getAttribute('data-hinge-angle')
 try{
  await page.goto(new URL('explore.html#sage/electronics-phone?model='+id,base).href)
  await page.locator('#model[data-ready=true][data-hinge-angle="0"]').waitFor()
  await page.evaluate(()=>document.fonts.ready)
  async function drag(close){
   // The page moves when the product opens, so the place is measured at each turn.
   const {x,y,width,height}=await model.boundingBox()
   const cx=x+width/2,cy=y+height/2
   const span=await model.evaluate(el=>{
    const v=el.querySelector('svg').viewBox.baseVal
    return Math.min(el.clientWidth/v.width,el.clientHeight/v.height)*Math.max(v.width,v.height)
   })
   const input=async(type,t)=>{
    const d=span*t*(close?1:-1)
    const px=cx+(close?.18*span:0)-(flip?0:d)
    const py=cy+(close?(flip?-.1:.1)*span:0)+(flip?d:0)
    if(touch)return cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,
     touchPoints:type==='End'?[]:[{x:px,y:py,id:1}]})
    if(type==='End')return page.mouse.up()
    await page.mouse.move(px,py)
    if(type==='Start')await page.mouse.down()
   }
   await input('Start',0)
   await input('Move',.2)
   await page.locator('#model[data-orbit=ready] canvas').waitFor()
   assert.ok(+await angle()>70&&+await angle()<110,id+' midpoint')
   await input('Move',.42)
   await input('End',.42)
   assert.equal(await angle(),close?'180':'0')
   assert.equal(await model.getAttribute('data-focus'),null)
   assert.equal(await model.getAttribute('data-drag'),'fixed')
   assert.equal(await model.getAttribute('data-orbit'),close?'ready':null)
  }
  const top=await page.evaluate(()=>scrollY)
  await drag(true)
  await drag(false)
  assert.equal(await page.evaluate(()=>scrollY),top)
  await model.focus()
  await page.keyboard.press(flip?'ArrowUp':'ArrowLeft')
  assert.equal(await angle(),'15')
  await page.keyboard.press('0')
  assert.equal(await angle(),'0')
  await page.locator('#sgSplit').click()
  assert.equal(await model.getAttribute('data-view'),'exploded')
  assert.equal(await angle(),null)
  await page.locator('#sgSplit').click()
  assert.equal(await model.getAttribute('data-view'),'assembled')
  await drag(true)
  await page.locator('.drag-mode').click()
  await page.locator('.orbit-angle select').selectOption('top')
  await page.locator('.drag-mode').click()
  assert.equal(await angle(),'180')
  await page.locator('[data-action=reset]').first().click()
  assert.equal(await angle(),'0')
  assert.deepEqual(errors,[])
  console.log(id,touch?'touch':'mouse','PASS')
 }finally{await page.close()}
}
;(async()=>{
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 try{
  for(const touch of [true,false])for(const id of models)await check(browser,id,touch)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
