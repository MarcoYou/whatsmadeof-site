// Run with a local Pages-compatible HTTP server and Playwright.
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {offered}=require('./offered.cjs')
const [base='http://127.0.0.1:8000/',engine='chromium']=process.argv.slice(2)
async function check(browser,touch){
 const {drawings}=await offered()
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
 // A place stays while the site offers a product for it. A place that is a
 // direct link stays only with that product.
 const {all,kept}=await page.evaluate(list=>{
  const kept={}
  for(const [scene,[,points]] of Object.entries(views)){
   const stay=points.map(([id])=>id).filter(id=>{
    const [,,,targets,direct]=places[id]||[]
    if(!targets)return false
    return direct?list.includes(targets):targets.split(' ').some(slug=>list.includes(slug))
   })
   if(stay.length)kept[scene]=stay
  }
  return {all:Object.keys(views),kept}
 },drawings)
 assert.deepEqual(keys,Object.keys(kept))
 assert(keys.length>1&&all.length>keys.length)
 let count=0
 for(const key of keys){
  await picker.selectOption(key)
  const src='assets/scenes/'+key+'.webp'
  await q('.scene-zoom img[src^="'+src+'"]').waitFor()
  count+=await page.evaluate(async ([k,expected])=>{
   const img=document.querySelector('.scene-zoom img')
   await img.decode()
   const points=sceneAtlas[k],rows=Array.from(document.querySelectorAll('.page-layout.scenes .page-row'))
   const anchors=rows.map(a=>a.dataset.location||a.hash.split('/').pop())
   if(img.naturalWidth!==1440||img.naturalHeight!==950||img.offsetHeight>img.offsetWidth*.66+1)throw Error(k+' scale')
   if(anchors.join()!==expected.join()||new Set(anchors).size!==anchors.length||anchors.some(a=>!points[a]?.every(n=>n>0&&n<100)))throw Error(k+' anchors')
   for(const row of rows.filter(r=>r.dataset.location)){
    const target=document.querySelector('.scene-figure .scene-product[data-location="'+row.dataset.location+'"]')
    if(!target||!target.offsetWidth||target.hash!==row.hash)throw Error(k+' product target')
   }
   return anchors.length
  },[key,kept[key]])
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
    await q('.desk[data-slug=space-starlink] #model[data-view=partial][data-drag=fixed]').waitFor()
    await press('header [data-action=back]')
    await picker.waitFor()
    assert.equal(new URL(page.url()).hash,hash)
    assert.equal(await picker.inputValue(),key)
    assert(await q(selector).evaluate(a=>a===document.activeElement),'restore '+selector)
   }
  }
 }
 // Saved links of the old map. A scene that the site no longer offers opens
 // one that it does; the address must never end at an empty page.
 for(const scene of all){
  const place=kept[scene]?.at(-1)
  await page.goto('about:blank')
  await page.goto(new URL('explore.html#scene/'+scene+(place?'/'+place:''),base).href)
  await picker.waitFor()
  assert.equal(new URL(page.url()).hash,'#sage/starship/scenes/'+scene+(place?'/'+place:''))
  const shown=await picker.inputValue()
  if(kept[scene]){
   assert.equal(shown,scene)
   if(!(await q('.page-row[data-location="'+place+'"]').count()))assert.equal(await q('.page-row[aria-current]').evaluate(a=>(a.dataset.go||a.hash).split('/').pop()),place)
  }else assert(keys.includes(shown),scene+' opens '+shown)
  await q('.scene-zoom img[src^="assets/scenes/'+shown+'.webp"]').waitFor()
 }
 assert.deepEqual(errors,[])
 await page.close()
 console.log(engine,touch?'touch':'mouse',keys.length,'scenes,',count,'places, enlargement and',all.length,'saved map links PASS')
}
;(async()=>{
 const browser=await ({chromium,webkit})[engine].launch()
 try{for(const touch of [false,true])await check(browser,touch)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
