// node _tools/check_part_navigation.cjs http://127.0.0.1:8000/ [chromium|webkit]
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {offered}=require('./offered.cjs')
const [base='http://127.0.0.1:8000/',engine='chromium']=process.argv.slice(2)

async function verify(browser,touch){
 const page=await browser.newPage({viewport:touch?{width:320,height:568}:{width:1440,height:900},
  hasTouch:touch,isMobile:touch,reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const q=s=>page.locator(s)
 const key=dir=>q('.part-pad [data-action='+dir+']')
 const move=async dir=>key(dir)[touch?'tap':'click']()
 const spark='ai-dgx-spark'
 const ready=async(part,slug=spark)=>{
  const filter=part?'[data-focus="'+part+'"]':':not([data-focus])'
  await q('html[data-ready=yes] .desk[data-slug="'+slug+'"] #model[data-ready=true]'+filter).waitFor()
  assert.equal(await q('.stage .structure-link, .stage [data-action=inside], .stage [data-action=return-part]').count(),0)
  assert.equal(await q('.stage #model + .controls').count(),1)
  if(part){
   assert.equal(await q('#part-choice').inputValue(),part)
   assert.equal(await q('#tree [data-key="'+part+'"]').getAttribute('aria-pressed'),'true')
  }
 }
 await page.goto(new URL('explore.html#sage/'+spark,base).href)
 await ready()
 assert.equal(await q('.controls').innerText(),'')
 assert.equal(await q('.stagehead .drag-mode [data-icon=lock]').count(),1)
 for(const k of ['up','prev','next'])assert(await key(k).isDisabled())
 if(touch)await move('down')
 else await key('down').press('Enter')
 await ready('L5')
 await q('#part-choice').selectOption('L8')
 await ready('L8')
 await move('next')
 await ready('L5')
 await move('prev')
 await ready('L8')
 await move('down')
 await ready('L8-3')
 assert(await key('down').isDisabled())
 await move('prev')
 await ready('L8-4')
 await move('next')
 await ready('L8-3')
 await q('#group-choice').selectOption('L5')
 await ready('L5')
 await move('down')
 await ready('L5-2')
 await q('#part-choice').selectOption('L5-4')
 await ready('L5-4')
 const destination=await q('#tree .inside-tree').first().getAttribute('href')
 await move('down')
 await ready('L7','semiconductor-socamm')
 assert.equal(new URL(page.url()).hash,destination)
 if(touch)await move('up')
 else await key('up').press('Enter')
 await ready('L5-4')
 if(!touch){
  assert(await q('#model').evaluate(e=>document.activeElement===e))
  await page.keyboard.press('Tab')
  assert(await q('.zoom-keys').evaluate(e=>e.contains(document.activeElement)))
 }
 await move('up')
 await ready('L5')
 await move('up')
 await ready()
 await page.goBack()
 await ready('L5')
 await page.goForward()
 await ready()
 // One group only: there is no sibling to step to.
 const {single}=await offered()
 assert(single,'the site offers no drawing with one group')
 await page.goto(new URL('explore.html#sage/'+single,base).href)
 await ready(null,single)
 await move('down')
 await q('#part-choice:disabled').waitFor({state:'attached'})
 for(const k of ['prev','next'])assert(await key(k).isDisabled())
 // A link and a favourite of a part that was regrouped lead to its present entry.
 const studio='ai-mac-studio'
 await page.evaluate(v=>localStorage.setItem('wmo-favorites-v1',v),JSON.stringify([studio+'/L7-0',studio+'/L4-1',studio+'/L4-2']))
 await page.goto('about:blank')
 await page.goto(new URL('explore.html#sage/'+studio+'/L4-1',base).href)
 await ready('L7-2',studio)
 assert.equal(new URL(page.url()).hash,'#sage/'+studio+'/L7-2')
 const starred=await page.evaluate(async([slug])=>{
  const {favorites}=await import('./assets/sage/desk/favorites.js')
  const {default:index}=await import('./assets/sage/supply/index.js')
  return favorites(index.products,new AbortController().signal,()=>{}).list().map(x=>x.slug+'/'+x.id)
 },[studio])
 assert.deepEqual(starred.sort(),[studio+'/L1-7',studio+'/L7-2'])
 assert.deepEqual(errors,[])
 console.log(engine,touch?'touch':'keyboard + mouse','PASS')
 await page.close()
}
;(async()=>{
 const browser=await (engine==='webkit'?webkit:chromium).launch()
 try{for(const touch of [false,true])await verify(browser,touch)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
