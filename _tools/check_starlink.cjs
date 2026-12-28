// End-to-end contract of a product reached from an illustration. Chromium or WebKit on localhost.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const [base='http://127.0.0.1:8000/',engine='chromium']=process.argv.slice(2)
const pageFile=readFileSync(join(__dirname,'../assets/sage/supply/pages/space-starlink.js'),'utf8')
const {page:{nodes}}=JSON.parse(pageFile.slice('window.WMChain='.length).trim().replace(/;$/,''))
const labels=readFileSync(join(__dirname,'../assets/sage/desk/hierarchy-data.js'),'utf8')
const {quantities}=JSON.parse(labels.replace(/^export default /,'').trim().replace(/;$/,''))
const leaves=Object.keys(nodes).filter(k=>k.includes('-'))
async function test(browser){
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
 page.setDefaultTimeout(45000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 const q=s=>page.locator(s).first(),click=s=>q(s).click()
 const ready=state=>q('.desk[data-slug=space-starlink] #model[data-view='+state+']').waitFor()
 const layout=()=>page.evaluate(()=>{
  const el=s=>document.querySelector(s)
  const svg=el('#model>svg')
  return [getComputedStyle(svg).visibility,svg.getAttribute('viewBox'),
   ...['#model','.controls'].map(s=>el(s).getBoundingClientRect().toJSON())]
 })
 const root='explore.html#sage/starship/scenes/orbit'
 await page.goto(new URL(root,base).href)
 await click('.scene-figure .scene-product[data-location=starlink]')
 await ready('partial')
 await page.evaluate(()=>document.fonts.ready)
 assert.equal(await q('#model').getAttribute('data-drag'),'fixed')
 assert.equal(await q('.detail h2').innerText(),'완제품 정보')
 assert.equal(await page.locator('#tree [aria-pressed=true]').count(),0)
 for(const state of ['partial','exploded','assembled']){
  if(state!=='partial')await click('#sgSplit')
  await ready(state)
  assert.equal(await q('#sgSplit').getAttribute('data-mode'),state)
  const before=await layout()
  await click('.stagehead button.drag-mode[aria-pressed=false]')
  assert.equal(await q('button.drag-mode').getAttribute('aria-pressed'),'true')
  assert.equal(await q('#model').getAttribute('data-orbit'),null)
  assert.deepEqual(await layout(),before,'arming rotation must preserve the original print')
  const r=await q('#model').boundingBox()
  await page.mouse.move(r.x+r.width/2,r.y+r.height/2)
  await page.mouse.move(r.x+r.width/2+2,r.y+r.height/2)
  await page.mouse.down()
  await page.mouse.move(r.x+r.width*.55,r.y+r.height*.57,{steps:3})
  await page.mouse.up()
  await q('#model[data-projection=mesh]').waitFor()
  assert.deepEqual((await layout()).slice(2),before.slice(2))
  for(const direction of ['front','back','top','bottom','left','right']){
   await q('.orbit-angle select').selectOption(direction)
   const bounds=await q('#model canvas').evaluate(el=>{
    const gl=el.getContext('webgl2')||el.getContext('webgl')
    const {width:w,height:h}=el
    const pixels=new Uint8Array(w*h*4)
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
    let x0=w,x1=-1,y0=h,y1=-1
    for(let i=3;i<pixels.length;i+=4)if(pixels[i]>60){
     const x=(i>>2)%w,y=Math.floor((i>>2)/w)
     x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
    }
    return [x0,y0,w-x1-1,h-y1-1,x1-x0,y1-y0]
   })
   assert(bounds.every(v=>v>0),direction+' image missing or clipped '+bounds)
  }
  await click('button.drag-mode[aria-pressed=true]')
  assert.equal(await q('button.drag-mode').getAttribute('aria-pressed'),'false')
  assert.deepEqual(await layout(),before)
 }
 await click('#sgSplit')
 await ready('partial')
 await click('#sgSplit')
 await ready('exploded')
 await click('#all')
 const drawn=await page.locator('#model [data-piece]').evaluateAll(els=>els.map(e=>e.dataset.piece))
 assert.deepEqual(drawn.sort(),leaves.slice().sort())
 for(const key of leaves){
  const el='#tree [data-key="'+key+'"]'
  await click(el)
  await q('#model[data-view=part][data-focus="'+key+'"]').waitFor()
  assert.equal(await q(el).getAttribute('aria-pressed'),'true')
  const item=quantities['space-starlink/'+key]
  assert.equal(await q('#part').textContent(),item?.name??nodes[key].name)
  assert.equal(await q('#quantity').isVisible(),!!item?.counts.length)
  assert.equal(await q('.detail h2').innerText(),nodes[key].parts.length?'부품 정보':'소재 정보')
  await click('[data-action=overview]')
  await ready('exploded')
  assert.equal(await page.locator('#tree [aria-pressed=true]').count(),0)
 }
 await click('#sgSplit')
 await ready('assembled')
 assert.deepEqual(errors,[])
 console.log(engine,'Starlink PASS: illustration, three projections, six directions,',leaves.length,'parts and whole product recovery')
}
;(async()=>{
 const browser=await ({chromium,webkit})[engine].launch(engine==='chromium'?{args:['--enable-unsafe-swiftshader']}:{})
 try{await test(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
