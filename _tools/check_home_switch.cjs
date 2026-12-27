// Usage: node _tools/check_home_switch.cjs http://127.0.0.1:4179/whatsmadeof-site/
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const [base='http://127.0.0.1:8000/',engine='chromium']=process.argv.slice(2)
async function check(browser,touch){
 const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1440,height:900},
  hasTouch:touch,isMobile:touch,colorScheme:touch?'dark':'light',reducedMotion:'no-preference'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(new URL('explore.html#sage/starship/home',base).href)
 await page.locator('html[data-ready=yes] .home-trends .home-switch').waitFor()
 // A replaced element can appear correct at rest but cannot slide.
 await page.evaluate(()=>{
  for(const s of document.querySelectorAll('.home-switch')){
   s.slides=0
   s.addEventListener('transitionend',e=>{
    if(e.target===s&&e.propertyName==='transform'&&e.pseudoElement==='::before')s.slides++
   })
  }
 })
 for(const name of ['recent','trends']){
  const panel=page.locator('.home-'+name)
  const track=panel.locator('.home-switch')
  const toggle=id=>track.locator('[data-home='+id+']')
  const state=async(view,slides)=>{
   await page.waitForFunction(([key,count])=>document.querySelector('.home-'+key+' .home-switch').slides===count,
    [name,slides],{timeout:4000})
   assert.equal(await panel.getAttribute('data-view'),view)
   const chosen=view==='table'?'table':'cards'
   assert.equal(await track.locator('[aria-pressed=true]').getAttribute('data-home'),chosen)
   const v=await track.evaluate(s=>{
    const style=el=>getComputedStyle(el,'::before')
    const thumb=style(s),r=el=>el.getBoundingClientRect()
    const motion=el=>[style(el).transitionDuration,style(el).transitionTimingFunction]
    const pressed=s.querySelector('[aria-pressed=true]')
    return {position:new DOMMatrixReadOnly(thumb.transform).m41+parseFloat(thumb.left),
     target:r(pressed).left-r(s).left,opacity:thumb.opacity,view:motion(s),theme:motion(document.querySelector('.theme')),
     size:[...s.children].every(b=>r(b).width>=44&&r(b).height>=44)}
   })
   assert.deepEqual(v.view,v.theme)
   assert.equal(v.opacity,'1')
   assert.equal(v.size,true)
   assert(Math.abs(v.position-v.target)<1)
  }
  const act=async id=>{
   const b=toggle(id)
   await b.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
   await b[touch?'tap':'click']()
  }
  const recent=name==='recent'
  await state(recent?'9':'table',0)
  await act(recent?'table':'cards')
  await state(recent?'table':'9',1)
  if(recent)await act('cards')
  const slides=recent?2:1
  await state('9',slides)
  await toggle('cards').press('Space')
  await state('4',slides)
  assert.equal(await toggle('cards').locator('i').getAttribute('data-icon'),'grid')
  assert(await toggle('cards').evaluate(el=>document.activeElement===el))
  await toggle('cards').press('Enter')
  await state('9',slides)
  assert.equal(await toggle('cards').locator('i').getAttribute('data-icon'),'grid-nine')
  await page.emulateMedia({reducedMotion:'reduce'})
  await act('table')
  await state('table',slides)
  assert.equal(await track.evaluate(el=>getComputedStyle(el,'::before').transitionDuration),'0s')
  await page.emulateMedia({reducedMotion:'no-preference'})
 }
 assert.deepEqual(errors,[])
 await page.close()
 console.log(engine,touch?'touch dark':'mouse light','PASS both controls, motion and reduced motion')
}
;(async()=>{
 const browser=await ({chromium,webkit})[engine].launch()
 try{await check(browser,false);await check(browser,true)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
