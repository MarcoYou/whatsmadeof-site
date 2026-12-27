// Run with a local Pages-compatible HTTP server and Playwright.
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const [base='http://127.0.0.1:8000/',engine='chromium']=process.argv.slice(2)
async function check(browser,touch){
 const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1440,height:900},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 const q=s=>page.locator(s).first()
 const press=s=>q(s)[touch?'tap':'click']()
 await page.goto(new URL('explore.html#sage/starship/scenes',base).href)
 const picker=q('#scene-select')
 await picker.waitFor()
 const keys=await picker.locator('option').evaluateAll(els=>els.map(o=>o.value))
 assert.equal(new Set(keys).size,17)
 let count=0
 for(const key of keys){
  await picker.selectOption(key)
  const src='assets/scenes/'+key+'.webp'
  await q('.scene-zoom img[src^="'+src+'"]').waitFor()
  count+=await page.evaluate(async k=>{
   const img=document.querySelector('.scene-zoom img')
   await img.decode()
   const points=sceneAtlas[k],rows=Array.from(document.querySelectorAll('.page-layout.scenes .page-row'))
   const anchors=rows.map(a=>a.dataset.location||a.hash.split('/').pop())
   if(img.naturalWidth!==1440||img.naturalHeight!==950||img.offsetHeight>img.offsetWidth*.66+1)throw Error(k+' scale')
   if(anchors.length!==Object.keys(points).length||new Set(anchors).size!==anchors.length||anchors.some(a=>!points[a]?.every(n=>n>0&&n<100)))throw Error(k+' anchors')
   for(const row of rows.filter(r=>r.dataset.location)){
    const target=document.querySelector('.scene-figure .scene-product[data-location="'+row.dataset.location+'"]')
    if(!target||!target.offsetWidth||target.hash!==row.hash)throw Error(k+' product target')
   }
   return anchors.length
  },key)
  // The centre of the orbit scene opens the Starlink product.
  await press('.scene-zoom .tool')
  await press('[data-magnify]')
  assert(await q('.scene-large').evaluate(e=>e.scrollWidth>e.clientWidth&&e.classList.contains('magnified')))
  await press('[data-magnify]')
  await page.keyboard.press('Escape')
  await q('dialog').waitFor({state:'hidden'})
  if(key==='orbit'){
   await page.evaluate(()=>{location.hash='sage/starship/scenes/orbit/starlink'})
   const tile='.catalog-tile[href="#sage/space-starlink"]'
   await q(tile).waitFor()
   const hash=new URL(page.url()).hash
   const row='.page-row[data-location=starlink]'
   for(const selector of ['.scene-figure .scene-product[data-location=starlink]',row,tile]){
    if(!touch&&selector===row)await q(selector).press('Enter')
    else await press(selector)
    await q('.desk[data-slug=space-starlink] #model[data-view=assembled][data-drag=fixed]').waitFor()
    await press('header [data-action=back]')
    await picker.waitFor()
    assert.equal(new URL(page.url()).hash,hash)
    assert.equal(await picker.inputValue(),key)
    assert(await q(selector).evaluate(a=>a===document.activeElement),'restore '+selector)
   }
  }
 }
 assert.equal(count,90)
 await page.goto(new URL('explore.html#scene/campus',base).href)
 await q('#world image').waitFor()
 for(const k of keys){
  await page.evaluate(key=>{location.hash='scene/'+key},k)
  await q('#world image[href^="assets/scenes/'+k+'.webp"]').waitFor()
  assert(await page.evaluate(key=>{
   const targets=[...document.querySelectorAll('#world [data-open]')]
   return targets.length===Object.keys(sceneAtlas[key]).length&&targets.every(t=>{
    const p=document.querySelector('#pins [data-id="'+t.dataset.open+'"]')
    if(!p)return false
    if(t.localName==='rect'){
     // Product links cover the body of the object, not just a point.
     const {x,y,width,height}=t.getBBox()
     const [u,v]=sceneAtlas[key][t.dataset.open]
     return p.pos[0]===80+14.4*u&&p.pos[1]===-25+9.5*v&&
      p.pos[0]>x&&p.pos[0]<x+width&&p.pos[1]>y&&p.pos[1]<y+height
    }
    return p.pos[0]===+t.getAttribute('cx')&&p.pos[1]===+t.getAttribute('cy')
   })
  },k),k)
 }
 await page.evaluate(()=>{location.hash='scene/lng/carrier'})
 await press('[data-tank=membrane]')
 await q('#world image[href*="membrane.webp"]').waitFor()
 await press('[data-tank=moss]')
 await q('#world image[href*="lng.webp"]').waitFor()
 await press('#inside button')
 await press('#schematic')
 assert.equal(await page.locator('#world image').count(),0)
 assert(await page.locator('#world path').count()>0)
 await press('#schematic')
 await q('#world image').waitFor()
 assert.deepEqual(errors,[])
 await page.close()
 console.log(engine,touch?'touch':'mouse',keys.length,'scenes,',count,'anchors, enlargement, legacy map and LNG variants PASS')
}
;(async()=>{
 const browser=await ({chromium,webkit})[engine].launch()
 try{for(const touch of [false,true])await check(browser,touch)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
