// Regressions need real input, including browser history and scroll restoration.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const [base='http://127.0.0.1:8000/',engine='chromium']=process.argv.slice(2)
async function check(browser,touch){
 const modelS='automotive-tesla-model-s',modelY='automotive-tesla-model-y'
 const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1440,height:900},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const q=s=>page.locator(s).first()
 const act=k=>'[data-action="'+k+'"]'
 const press=async s=>{
  const target=q(s)
  // Scrolling down to the second panel collapses the mobile navigation.
  if(touch&&s.startsWith('nav ')&&await target.evaluate(el=>el.inert)){
   await q('nav .nav-handle').tap()
  }
  if(!s.startsWith('nav ')&&!s.startsWith('header ')){
   await target.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
  }
  await target[touch?'tap':'click']()
 }
 const ready=(name,slug=modelS)=>q('html[data-ready=yes] .desk[data-slug="'+slug+'"][data-screen="'+name+'"]').waitFor()
 const action=k=>press(act(k))
 const state=()=>q('#model').getAttribute('data-view')
 await page.goto(new URL('explore.html#sage/'+modelS,base).href)
 await ready('products')
 assert(await q('header '+act('back')).isDisabled())
 assert.equal(await state(),'partial')
 assert.equal(await q('#model').getAttribute('data-drag'),'fixed')
 await press('header .search')
 await q('#inside input').fill('모델 s')
 await press('#matches a[href="#sage/'+modelS+'"]')
 await q('dialog').waitFor({state:'hidden'})
 assert.equal(await state(),'partial')
 await press('#sgSplit')
 const before=await state()
 assert.equal(before,'exploded')
 await press('#all')
 const folders='#tree [data-fold][aria-expanded=true]'
 const total=await page.locator(folders).count()
 assert(total>1)
 await press('#tree .leaf[data-key]')
 const key=await q('#model').getAttribute('data-focus')
 assert(key)
 assert.equal(await page.locator(folders).count(),total)
 await press('nav '+act('products'))
 await ready('catalog')
 await q('#findProduct').fill('모델')
 const count=await page.locator('#catalogResults a').count()
 await press('#catalogResults a[href="#sage/'+modelY+'"]')
 await ready('products',modelY)
 assert.equal(await state(),'partial')
 assert.equal(await q('#model').getAttribute('data-drag'),'fixed')
 await press('header '+act('back'))
 await ready('catalog')
 assert.equal(await q('#findProduct').inputValue(),'모델')
 assert.equal(await page.locator('#catalogResults a').count(),count)
 await press('.subhead a')
 await ready('products')
 assert.equal(await q('#model').getAttribute('data-focus'),key)
 await action(touch?'vehicle':'overview')
 assert.equal(await state(),before)
 await action('in')
 const svg=q('#model>svg')
 const view=()=>svg.evaluate(el=>{const r=el.viewBox.baseVal;return [r.x,r.y,r.width,r.height]})
 if(!touch){
  const start=await view()
  const b=await q('#model').boundingBox()
  const x=b.x+b.width*.55,y=b.y+b.height*.52
  await page.mouse.move(x,y)
  await page.mouse.down()
  await page.mouse.move(x+112,y+85,{steps:5})
  await page.mouse.up()
  const end=await view()
  assert(end[0]<start[0]&&end[1]<start[1])
  assert.equal(end[2],start[2])
  assert.equal(await q('#model').getAttribute('data-focus'),null)
 }
 await action('reset')
 await action('route')
 await ready('supply')
 assert(page.url().endsWith('/supply/root/map'))
 await press('header '+act('back'))
 await ready('products')
 await press('header .brand')
 await ready('home')
 for(const panel of ['.home-recent','.home-trends']){
  const cards=panel+' [data-home=cards]'
  if(await q(panel).getAttribute('data-view')==='table')await press(cards)
  for(const count of [9,4]){
   assert.equal(await q(panel).getAttribute('data-view'),String(count))
   assert.equal(await q(cards).innerText(),'')
   assert.equal(await q(cards+' .kit-icon').getAttribute('data-icon'),count===9?'grid-nine':'grid')
   const tiles=await page.locator(panel+' .product-card').evaluateAll(nodes=>nodes.map(node=>{
    const img=node.querySelector('img'),style=getComputedStyle(img.parentElement)
    return {slug:node.dataset.product,url:img.src,fit:getComputedStyle(img).objectFit,shadow:style.boxShadow}
   }))
   if(panel==='.home-recent')assert(tiles.length)
   assert(tiles.length<=count)
   for(const tile of tiles){
    assert(new URL(tile.url).pathname.endsWith('/supply/thumbs/'+tile.slug+'.webp'))
    assert.equal(tile.fit,'contain')
    assert.equal(tile.shadow,'none')
   }
   await press(cards)
  }
  await press(panel+' [data-home=table]')
  await press(cards)
  assert.equal(await q(panel).getAttribute('data-view'),'9')
 }
 await press('nav '+act('products'))
 await ready('catalog')
 assert.equal(await q('#findProduct').inputValue(),'')
 // Saved links of the old map open the same place of the new screen.
 for(const [scene,selector,slug,view] of [
  ['orbit/booster','.catalog-tile[href="#sage/starship/L0-3"]','space-starship','part'],
  ['orbit/starlink','.scene-figure .scene-product[data-location=starlink]','space-starlink','partial']
 ]){
  const hash='#sage/starship/scenes/'+scene
  await page.goto('about:blank')
  await page.goto(new URL('explore.html#scene/'+scene,base).href,{waitUntil:'domcontentloaded'})
  await q(selector).waitFor()
  assert.equal(new URL(page.url()).hash,hash)
  await press(selector)
  await ready('products',slug)
  assert.equal(await state(),view)
  assert.equal(await q('header '+act('back')).isDisabled(),false)
  await press('header '+act('back'))
  await q(selector).waitFor()
  assert.equal(new URL(page.url()).hash,hash)
  await page.goForward()
  await ready('products',slug)
  assert.equal(await q('header '+act('back')).isDisabled(),false)
 }
 await page.close()
 assert.deepEqual(errors,[])
 console.log(engine,touch?'touch':'mouse','PASS')
}
;(async()=>{
 const browser=await (engine==='webkit'?webkit:chromium).launch({args:engine==='webkit'?[]:['--enable-unsafe-swiftshader']})
 try{for(const touch of [false,true])await check(browser,touch)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
