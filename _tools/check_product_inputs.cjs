// Exercise each product that the site offers with native Playwright input. URL needs a trailing slash.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {offered}=require('./offered.cjs')
const [base='http://127.0.0.1:8000/',only='',...slugs]=process.argv.slice(2)
const {products}=JSON.parse(readFileSync(join(__dirname,'../assets/sage/supply/index.js'),'utf8').replace(/^export default /,'').trim().replace(/;$/,''))
async function run(browser,mode,errors,site){
 const touch=mode==='touch'
 const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1440,height:956},isMobile:touch,hasTouch:touch,reducedMotion:'reduce'})
 page.setDefaultTimeout(30000)
 const keys=slugs.length?site.examples(slugs):site.drawings
 let slug,passed=0
 page.on('pageerror',e=>errors.push([mode,slug,e.message]))
 page.on('response',r=>{if(r.status()>=400)errors.push([mode,slug,r.status(),r.url()])})
 const press=async selector=>{
  const point=await page.evaluate(s=>{
   const target=document.querySelector(s)
   if(!target)return null
   target.scrollIntoView({block:'center',behavior:'instant'})
   const r=target.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2
   const hit=document.elementFromPoint(x,y)
   return target.contains(hit)?[x,y]:hit?.outerHTML.slice(0,115)
  },selector)
  assert(Array.isArray(point),selector+' blocked by '+point)
  if(touch)await page.touchscreen.tap(...point)
  else await page.mouse.click(...point)
 }
 for(const key of keys){
  slug=key
  try{
   const url=new URL('explore.html#sage/'+key,base).href
   if(page.url()==='about:blank')await page.goto(url,{waitUntil:'domcontentloaded'})
   else await page.evaluate(link=>{location.href=link},url)
   await page.waitForSelector('html[data-ready=yes] .desk[data-slug="'+key+'"] #model[data-ready=true][data-drag=fixed]:not([data-orbit])')
   const first=await page.evaluate(()=>{
    const tree=document.querySelector('#tree')
    return {keys:[...tree.querySelectorAll('[data-key]')].map(b=>b.dataset.key),
     initial:document.querySelector('#model').dataset.view,
     split:!document.querySelector('#sgSplit').hidden,
     select:tree.querySelector('.leaf[data-key]')?.dataset.key||tree.querySelector('[data-key]').dataset.key,
     overflow:document.documentElement.scrollWidth-innerWidth}
   })
   assert.deepEqual(new Set(first.keys),new Set(products[key][2].map(r=>r[0]).filter(k=>k!=='root')))
   assert.equal(first.split,key!=='battery-process')
   assert.equal(first.initial,key==='battery-process'?'process':'partial')
   assert(first.overflow<2,'page overflow '+first.overflow)
   await press('#tree [data-key="'+first.select+'"]')
   const check=await page.evaluate(()=>[document.querySelector('#model').dataset.focus,document.querySelector('#tree [aria-pressed=true][data-key]')?.dataset.key])
   assert.deepEqual(check,[first.select,first.select])
   await press(touch?'#path [data-action=vehicle]':'[data-action=overview]')
   assert.equal(await page.evaluate(()=>document.querySelector('#model').dataset.focus),undefined)
   assert.equal(await page.locator('#model').getAttribute('data-view'),first.initial)
   passed++
   if(passed%20===0)console.log(mode,passed,slug)
  }catch(e){
   const failure=[mode,key,e.message.slice(0,190)]
   errors.push(failure)
   console.log('FAIL',...failure)
   if(errors.length>=12)break
  }
 }
 await page.close()
 console.log(mode,passed,'of',keys.length)
}
;(async()=>{
 const site=await offered()
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 const errors=[]
 try{for(const mode of only?[only]:['mouse','touch'])await run(browser,mode,errors,site)}
 finally{await browser.close()}
 assert.deepEqual(errors,[])
})().catch(e=>{console.error(e);process.exitCode=1})
