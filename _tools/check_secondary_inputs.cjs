// Secondary screens that remain available through saved links.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const [base='http://127.0.0.1:8000/',...filter]=process.argv.slice(2)
async function check(browser,touch,errors){
 const mode=touch?'touch':'mouse'
 const p=await browser.newPage({hasTouch:touch,isMobile:touch,viewport:touch?{width:390,height:844}:{width:1440,height:900},reducedMotion:'reduce'})
 p.setDefaultTimeout(13000)
 const q=s=>p.locator(s).first()
 const press=async s=>{
  const t=q(s)
  await t.evaluate(e=>e.scrollIntoView({block:'center',inline:'center',behavior:'instant'}))
  await t[touch?'tap':'click']()
 }
 const select=async s=>{
  const el=q(s)
  await el.locator('option').first().waitFor({state:'attached'})
  if(await el.locator('option').count()>1)await el.selectOption({index:1})
 }
 const fill=async(s,v)=>{await press(s);await q(s).fill(v)}
 async function drag(s){
  const rect=await q(s).boundingBox()
  const x=Math.round(rect.x+rect.width*.42),y=Math.round(rect.y+rect.height*.44)
  if(touch){
   const c=await p.context().newCDPSession(p)
   const move=(type,points)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:points})
   await move('touchStart',[{x,y,id:1}])
   // End a deliberate drag at rest. A zero-duration CDP fling can swallow
   // the next unrelated tap even though the button receives pointerup.
   await p.waitForTimeout(40)
   await move('touchMove',[{x:x+38,y:y+8,id:1}])
   await p.waitForTimeout(40)
   await move('touchMove',[{x:x+60,y:y+8,id:1}])
   await p.waitForTimeout(125)
   await move('touchEnd',[])
   await c.detach()
  }else{
   await p.mouse.move(x,y);await p.mouse.down()
   await p.mouse.move(x+60,y+8,{steps:5});await p.mouse.up()
  }
 }
 await p.route('https://**',r=>r.abort())
 p.on('pageerror',e=>errors.push([mode,p.url(),e.message]))
 const cases={
  'explore.html#scene/campus':async()=>{
   for(const s of ['#themeSwitch','#openSearch'])await press(s)
   await fill('#findPart','배터리')
   await q('#matches a').waitFor()
   for(const s of ['#lookup form button','#showThemes','#themesDialog form button','#play','#closer','#farther','#resetMap'])await press(s)
   await drag('#map')
   await press('button.place')
   await q('#inside button').waitFor()
   await drag('#map')
   assert(await q('#inside').isVisible())
   await press('#inside button')
   await q('#inside').waitFor({state:'hidden'})
  },
  'explore.html#industry':async()=>{
   await press('#industryMore')
   await select('#industryType')
   await q('#industryType').selectOption({index:0})
   await fill('#industryQuery','배터리')
   await press('#industryHits a')
   await q('.im-node').waitFor()
  },
  'explore.html#learn':async()=>{
   await press('[data-lj="1"]')
   await press('[data-lj="0"]')
  },
  'explore.html#ai':async()=>{
   await select('#aiGroup')
   await q('#aiGroup').selectOption({index:0})
   await fill('#aiSearch','HBM')
   await fill('#aiSearch','')
   await press('button.sec:not(.on):visible')
   await q('button.sec.on').waitFor()
  },
  'chip.html':async()=>{
   await select('#period')
   await select('#object')
   for(const s of ['#reset','#plus','#minus','#go','[data-value="cell"]','[data-value="process"]','[data-value="supply"]','[data-value="structure"]','[data-value="hbm"]'])await press(s)
  },
  'memory-process.html':async()=>{
   await press('#theme')
   for(const group of ['fab','hbm','ddr']){
    for(let i=1;i<=4;i++){
     const s='#tile-'+group+'-'+i
     await press(s)
     assert.equal(await q(s).getAttribute('aria-pressed'),'true')
    }
    await press('#prev');await press('#next')
    if(touch)await press('#back')
   }
   for(const view of ['structure','supply','trade','process']){
    await press('#tabs [data-view="'+view+'"]')
    await q('#'+view).waitFor()
    if(view==='trade'){
     await select('#series')
     await select('#period')
     await press('#display details summary')
     const [file]=await Promise.all([p.waitForEvent('download'),press('#csv')])
     assert.match(file.suggestedFilename(),/^memory-.*\.csv$/)
     assert.equal(await file.failure(),null)
    }
   }
   await press('.sources summary')
  },
  'compare.html':async()=>{
   await press('#thm')
   await press('#df')
   await press('[data-g="0"]')
   assert.equal(await q('#df').getAttribute('aria-pressed'),'true')
   const total=await p.locator('#grp [data-g]').count()
   for(let i=1;i<total;i++){
    await press('[data-g="'+i+'"]')
    await q('[data-g="'+i+'"][aria-selected="true"]').waitFor()
    if(i===1){
     await p.goBack()
     await q('[data-g="0"][aria-selected="true"]').waitFor()
     assert.equal(await q('#df').getAttribute('aria-pressed'),'true')
     await p.goForward()
     await q('[data-g="1"][aria-selected="true"]').waitFor()
    }
    for(const s of ['[data-preset]','[data-c]','[data-drawing="parts"]','[data-drawing="cut"]','[data-cold="0"]','#chill','[data-cold="100"]','#df']){
     if(await q(s).isVisible())await press(s)
    }
   }
   console.log(mode,'groups',total)
  },
  'globe.html?alone':async()=>{
   await select('#sector');await select('#year')
   await press('#choices button')
   for(const s of ['#plants','#routes','#in','#out','#focus','#reset'])if(await q(s).isEnabled()&&await q(s).isVisible())await press(s)
   await drag('#earth')
  },
  'supply.html?original=1':async()=>{
   await press('#theme')
   await press('[data-type="maker"]')
   await fill('#q','삼성')
   await press('#results [data-id]')
   await fill('#q','')
   await press('[data-type="product"]')
   await select('#filter')
   await press('#results [data-id]')
  }
 }
 for(const [path,fn] of Object.entries(cases)){
  if(filter.length&&!filter.some(key=>path.includes(key)))continue
  try{
   await p.goto(new URL(path,base).href,{waitUntil:'domcontentloaded'})
   await fn()
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page overflow')
   console.log(mode,path,'PASS')
  }catch(e){
   const message=e.message.replace(/\u001b\[\d+m/g,'').replace(/\s+/g,' ').slice(0,380)
   console.log(mode,path,'FAIL',message)
   errors.push([mode,path,message])
  }
 }
 await p.close()
}
;(async()=>{
 const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 const errors=[]
 try{for(const touch of [false,true])await check(b,touch,errors)}
 finally{await b.close()}
 assert.deepEqual(errors,[])
})().catch(e=>{console.error(e);process.exitCode=1})
