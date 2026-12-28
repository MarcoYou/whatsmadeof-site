// Run over a static server. See product-entry.md for setup.
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const [base='http://127.0.0.1:4406/',engine='chromium']=process.argv.slice(2)

async function check(browser,width){
 const page=await browser.newPage({
  viewport:{width,height:width<400?740:900},isMobile:width<=768,hasTouch:width<=768,
  colorScheme:width<400?'dark':'light',reducedMotion:'reduce'
 })
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 page.setDefaultTimeout(7000)
 const q=s=>page.locator(s)
 const ready=screen=>q('html[data-ready=yes] .desk[data-screen='+screen+']').waitFor()
 // Locator clicks scroll the sticky header into view, changing the outgoing
 // list position before navigation. Use a real point on the visible control.
 async function pressHeader(action){
  const box=await q('header [data-action='+action+']').boundingBox()
  const x=box.x+box.width/2,y=box.y+box.height/2
  assert.equal(await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('button')?.dataset.action,[x,y]),action)
  if(width<=768)await page.touchscreen.tap(x,y)
  else await page.mouse.click(x,y)
 }
 const list='#catalogResults[data-layout=list]'
 const phone='[data-variant=phone]'
 const url=new URL('explore.html#sage/starship/catalog',base)
 await page.goto(url.href)
 await ready('catalog')
 assert.equal(await q('[data-family]').count(),6)
 await q('.catalog-switch label:has([value=list])').click()
 await q(list).waitFor()
 await q(phone).evaluate(s=>s.scrollIntoView({block:'center'}))
 await page.waitForTimeout(300)
 const y=await page.evaluate(()=>scrollY)
 await q(phone).selectOption('iphone-16-pro')
 await ready('products')
 assert.match(await q('.origin>p').innerText(),/애플.*아이폰 16 Pro/)
 await pressHeader('back')
 for(let i=0;i<2;i++){
  await ready('catalog')
  await q(list+' '+phone+':focus').waitFor()
  assert.ok(Math.abs(await page.evaluate(()=>scrollY)-y)<=3)
  if(!i){
   await pressHeader('forward')
   await ready('products')
   await page.goBack()
  }
 }
 await q('#sector').selectOption('spark')
 await q('#kind').selectOption('module')
 await q('#findProduct').fill('NVMe')
 const link=list+' a[href="#sage/semiconductor-nvme-ssd"]'
 await q(link).click()
 await ready('products')
 await q('.root-label[data-key]').first().click()
 await page.waitForFunction(()=>location.hash.includes('/L'))
 await q('nav [data-action=products]').click()
 await ready('catalog')
 await q(link+':focus').waitFor()
 assert.equal(await q('#sector').inputValue(),'spark')
 assert.equal(await q('#kind').inputValue(),'module')
 assert.equal(await q('#findProduct').inputValue(),'NVMe')
 await page.reload()
 await ready('catalog')
 await q(list).waitFor()
 assert.deepEqual(errors,[])
 await page.close()
 console.log(engine,width,'PASS catalogue layout, model, repeated Back, filter and part return')
}
;(async()=>{
 const browser=await ({chromium,webkit})[engine].launch()
 try{for(const width of [390,1440])await check(browser,width)}
 finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
