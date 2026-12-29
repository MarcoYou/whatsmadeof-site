// node _tools/check_filter_insets.cjs http://127.0.0.1:4179/whatsmadeof-site/ [chromium|webkit]
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const [base='http://127.0.0.1:8000/',engine='chromium']=process.argv.slice(2)
const routes={catalog:['sector','kind'],firms:['firmCountry','firmMarket'],scenes:['scene-select'],world:['trade-year']}

async function check(page,id){
 const field=page.locator('#'+id)
 await field.waitFor({state:'visible'})
 await field.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
 const result=await field.evaluate(el=>{
  const icon=el.parentElement.querySelector('[data-icon="chevron-down"]')
  if(!icon)return {missing:true}
  const r=el.getBoundingClientRect(),i=icon.getBoundingClientRect()
  const x=i.left+i.width/2,y=i.top+i.height/2
  const css=getComputedStyle(el)
  return {
   visible:i.width>=16&&i.height>=16&&getComputedStyle(icon).maskImage!=='none',
   nativeArrow:css.appearance!=='none',
   inset:r.right-i.right,center:Math.abs(y-r.top-r.height/2),
   gap:parseFloat(css.paddingInlineEnd)-(r.right-i.left),
   clickable:document.elementFromPoint(x,y)===el, height:r.height,
   // A finger needs 44px. A mouse works the size that it sees.
   least:matchMedia('(pointer:coarse)').matches?44:32,
   named:!!el.getAttribute('aria-label')&&icon.getAttribute('aria-hidden')==='true'
  }
 })
 const message=id+' '+JSON.stringify(result)
 assert(result.visible&&!result.nativeArrow&&result.named,message)
 assert(result.center<=1&&result.inset>=15&&result.gap>=7,message)
 assert(result.clickable&&result.height>=result.least,message)
}

;(async()=>{
 const browser=await ({chromium,webkit})[engine].launch()
 try{
  for(const width of [320,390,768,1024,1440]){
   const page=await browser.newPage({viewport:{width,height:width<400?740:960},hasTouch:width<=768,isMobile:width<=768,reducedMotion:'reduce'})
   for(const [route,ids] of Object.entries(routes)){
    await page.goto(new URL('explore.html#sage/starship/'+route,base).href)
    for(const id of ids)await check(page,id)
   }
   await page.close()
   console.log(engine,width,'PASS',Object.values(routes).flat().join(' '))
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
