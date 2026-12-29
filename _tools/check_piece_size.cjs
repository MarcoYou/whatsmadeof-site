// How large is each entry of an exploded drawing on a phone, and can it be seen at all?
// node _tools/check_piece_size.cjs http://127.0.0.1:8000/ [slug ...]
// Named drawings must pass. Without a name, the main drawings are only reported.
// A large product, such as a car, may pass after one press: each part is then
// measured on the sheet of its own module.
const {chromium}=require('playwright')
const {offered}=require('./offered.cjs')
const [base='http://127.0.0.1:8000/',...named]=process.argv.slice(2)
const good=24,small=16,step=3
;(async()=>{
 const {roots}=await import('../assets/sage/desk/families.js')
 const slugs=named.length?named:[...roots],browser=await chromium.launch(),context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 const {has}=await offered()
 let failed=0
 const measure=async slug=>{
  if(!has(slug))throw Error(slug+' is no longer offered')
  const page=await context.newPage()
  await page.goto(new URL('explore.html#sage/'+slug,base).href)
  await page.locator('html[data-ready=yes] .desk[data-slug="'+slug+'"] #model[data-ready=true]').waitFor()
  await page.locator('#sgSplit').evaluate(e=>e.click())
  await page.locator('#model[data-view=exploded]').waitFor()
  await page.waitForTimeout(400)
  const look=()=>page.evaluate(step=>{
   const model=document.querySelector('#model');model.scrollIntoView({block:'center'})
   const box=model.getBoundingClientRect(),seen={}
   for(const e of model.querySelectorAll('svg [data-piece]'))seen[e.dataset.piece]=0
   for(let x=box.left+1;x<box.right;x+=step)for(let y=box.top+1;y<box.bottom;y+=step){
    const key=document.elementFromPoint(x,y)?.closest('[data-piece]')?.dataset.piece
    if(key)seen[key]+=step*step
   }
   return Object.entries(seen).map(([key,area])=>[key,Math.round(Math.sqrt(area))])
  },step)
  const judge=sides=>{
   const tiny=sides.filter(([,n])=>n<small),hidden=sides.filter(([,n])=>!n),large=sides.filter(([,n])=>n>=good)
   return {sides,tiny,hidden,large,pass:large.length*2>=sides.length&&tiny.length*4<=sides.length&&!hidden.length}
  }
  let result=judge(await look()),step2=false
  if(!result.pass){
   const parts=[]
   for(const module of new Set(result.sides.map(([key])=>key.split('-')[0]))){
    await page.goto('about:blank')
    await page.goto(new URL('explore.html#sage/'+slug+'/'+module,base).href)
    await page.locator('html[data-ready=yes] #model[data-ready=true][data-focus="'+module+'"]').waitFor()
    await page.waitForTimeout(250)
    parts.push(...await look())
   }
   const near=judge(parts)
   if(near.pass){result=near;step2=true}
  }
  await page.close()
  const {sides,tiny,hidden,large,pass}=result
  if(!pass)failed++
  console.log(pass?step2?'PASS after one press':'PASS':'SMALL',slug,'entries',sides.length,'from '+good+'px',large.length,'under '+small+'px',tiny.length,'hidden',hidden.map(([key])=>key).join(' ')||0)
 }
 try{
  const queue=[...slugs]
  await Promise.all([0,1,2].map(async()=>{while(queue.length)await measure(queue.shift())}))
 }finally{await browser.close()}
 if(named.length&&failed)process.exitCode=1
})().catch(e=>{console.error(e);process.exitCode=1})
