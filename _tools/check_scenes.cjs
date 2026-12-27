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
   const points=sceneAtlas[k],anchors=Array.from(document.querySelectorAll('.page-layout.scenes .page-row'),a=>a.hash.split('/').pop())
   if(img.naturalWidth!==1440||img.naturalHeight!==950||img.offsetHeight>img.offsetWidth*.66+1)throw Error(k+' scale')
   if(anchors.length!==Object.keys(points).length||anchors.some(a=>!points[a]?.every(n=>n>0&&n<100)))throw Error(k+' anchors')
   return anchors.length
  },key)
  await press('.scene-zoom')
  await press('[data-magnify]')
  assert(await q('.scene-large').evaluate(e=>e.scrollWidth>e.clientWidth&&e.classList.contains('magnified')))
  await press('[data-magnify]')
  await page.keyboard.press('Escape')
  await q('dialog').waitFor({state:'hidden'})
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
    return p&&p.pos[0]===+t.getAttribute('cx')&&p.pos[1]===+t.getAttribute('cy')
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
