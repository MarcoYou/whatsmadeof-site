// Usage: node _tools/check_home_switch.cjs http://127.0.0.1:4179/whatsmadeof-site/
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const [base='http://127.0.0.1:8000/',engine='chromium']=process.argv.slice(2)

// Read the actual SVG mask: an empty rectangular lock and a solid lock
// both lack the isolated mark in the middle of the body.
async function hasKeyhole(icon){
 const css=getComputedStyle(icon)
 const url=(css.maskImage||css.webkitMaskImage).match(/^url\(["']?(.*?)["']?\)$/)
 if(!url)return false
 const image=new Image()
 image.src=url[1]
 await image.decode()
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=64
 const ctx=canvas.getContext('2d')
 ctx.drawImage(image,0,0,64,64)
 const {data}=ctx.getImageData(0,0,64,64)
 const ink=(x,y)=>data[(y*64+x)*4+3]>127
 let rows=0
 for(let y=28;y<48;y++){
  if(ink(32,y)&&!ink(20,y)&&!ink(44,y))rows++
 }
 return rows>=3
}

async function check(browser,touch){
 const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1440,height:900},
  hasTouch:touch,isMobile:touch,colorScheme:touch?'dark':'light',reducedMotion:'no-preference'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const press=async el=>{
  await el.evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}))
  await el[touch?'tap':'click']()
 }
 const reduce=on=>page.emulateMedia({reducedMotion:on?'reduce':'no-preference'})

 // A replaced track can look correct at rest but cannot slide. Count real
 // thumb transitions on the original DOM node, including history traversal.
 async function watch(selector){
  const track=page.locator(selector)
  await track.evaluate(s=>{
   s.slides=0
   s.addEventListener('transitionend',e=>{
    if(e.target===s&&e.propertyName==='transform'&&e.pseudoElement==='::before')s.slides++
   })
  })
  const act=value=>press(track.locator('[value="'+value+'"]'))
  const state=async(value,slides)=>{
   await page.waitForFunction(([sel,count])=>document.querySelector(sel)?.slides===count,
    [selector,slides],{timeout:30000})
   const actual=await track.evaluate(s=>{
    const style=el=>getComputedStyle(el,'::before')
    const thumb=style(s),rect=el=>el.getBoundingClientRect()
    const motion=el=>[style(el).transitionDuration,style(el).transitionTimingFunction]
    const active=s.querySelectorAll('input:checked,button[aria-pressed=true]')
    const pressed=active[0].closest('label,button')
    return {values:[...active].map(el=>el.value),
     position:new DOMMatrixReadOnly(thumb.transform).m41+parseFloat(thumb.left),
     target:rect(pressed).left-rect(s).left,opacity:thumb.opacity,
     view:motion(s),theme:motion(document.querySelector('.theme')),
     reduced:matchMedia('(prefers-reduced-motion:reduce)').matches,
     // A finger needs 44px. A mouse works the size that it sees.
     size:[...s.querySelectorAll('input,button')].every(b=>{
      const least=matchMedia('(pointer:coarse)').matches?44:32
      return rect(b).width>=least&&rect(b).height>=least
     })}
   })
   assert.deepEqual(actual.values,[value])
   assert.deepEqual(actual.view,actual.theme)
   assert.equal(actual.view[0]==='0s',actual.reduced)
   assert.equal(actual.opacity,'1')
   assert.equal(actual.size,true)
   assert(Math.abs(actual.position-actual.target)<1,JSON.stringify(actual))
  }
  return {act,state}
 }

 await page.goto(new URL('explore.html#sage/starship/home',base).href)
 await page.locator('html[data-ready=yes] .home-trends .home-switch').waitFor()
 const theme=await watch('.theme')
 const opposite=await page.locator('.theme input:not(:checked)').getAttribute('value')
 await theme.act(opposite)
 await theme.state(opposite,1)
 await theme.act(opposite==='sun'?'moon':'sun')
 await theme.state(opposite==='sun'?'moon':'sun',2)
 for(const name of ['recent','trends']){
  const panel=page.locator('.home-'+name)
  const cards=panel.locator('[data-home=cards]')
  const toggle=await watch('.home-'+name+' .home-switch')
  const state=async(view,slides)=>{
   await toggle.state(view==='table'?'table':'cards',slides)
   assert.equal(await panel.getAttribute('data-view'),view)
  }
  const recent=name==='recent'
  await state(recent?'9':'table',0)
  await toggle.act(recent?'table':'cards')
  await state(recent?'table':'9',1)
  if(recent)await toggle.act('cards')
  const slides=recent?2:1
  await state('9',slides)
  await cards.press('Space')
  await state('4',slides)
  assert.equal(await cards.locator('i').getAttribute('data-icon'),'grid')
  assert(await cards.evaluate(el=>document.activeElement===el))
  await cards.press('Enter')
  await state('9',slides)
  assert.equal(await cards.locator('i').getAttribute('data-icon'),'grid-nine')
  await reduce(true)
  await toggle.act('table')
  await state('table',slides)
  await reduce(false)
 }
 await page.goto(new URL('explore.html#sage/automotive-tesla-model-y',base).href)
 await page.locator('.desk[data-slug=automotive-tesla-model-y] .drag-mode').waitFor()
 const drag=page.locator('.stagehead button.drag-mode[data-action=drag]')
 assert.equal(await drag.count(),1)
 assert.equal(await page.locator('.controls .drag-mode,[name=drag-mode]').count(),0)
 await drag.locator('.kit-icon').evaluate(icon=>{
  icon.turns=0
  icon.addEventListener('transitionend',e=>{
   if(e.target===icon&&e.propertyName==='transform')icon.turns++
  })
 })
 const checkDrag=async (rotating,turns)=>{
  await page.waitForFunction(n=>document.querySelector('button.drag-mode .kit-icon')?.turns===n,turns,{timeout:15000})
  const state=await drag.evaluate(button=>{
   const b=button.getBoundingClientRect(),head=button.closest('.stagehead').getBoundingClientRect()
   const split=document.querySelector('#sgSplit').getBoundingClientRect(),path=document.querySelector('#path').getBoundingClientRect()
   const icon=button.querySelector('.kit-icon')
   const visible=icon?.getBoundingClientRect()
   return {pressed:button.getAttribute('aria-pressed'),mode:document.querySelector('#model').dataset.drag,
    label:button.getAttribute('aria-label'),caption:button.innerText.trim(),
    reduced:matchMedia('(prefers-reduced-motion:reduce)').matches,duration:getComputedStyle(icon).transitionDuration,
    topRight:b.right<=split.left+.1&&Math.abs(b.top-split.top)<1&&Math.abs(head.right-split.right)<8,
    rootPath:path.right<=b.left+.1&&Math.abs(path.left-head.left)<8,
    target:[b.width,b.height].every(n=>n>=(matchMedia('(pointer:coarse)').matches?44:32)),icon:visible?.width&&visible.height&&icon.dataset.icon}
  })
  assert.equal(state.pressed,String(rotating))
  assert.equal(state.mode,rotating?'rotate':'fixed')
  assert.equal(state.duration==='0s',state.reduced)
  assert(state.label&&state.icon&&state.topRight&&state.rootPath&&state.target,JSON.stringify(state))
  assert.equal(state.caption,'')
  return state.icon
 }
 const locked=await checkDrag(false,0)
 assert.equal(locked,'lock')
 assert(await drag.locator('.kit-icon').evaluate(hasKeyhole),'lock has a visible keyhole')
 await press(drag)
 const turning=await checkDrag(true,1)
 assert.notEqual(turning,locked)
 await page.locator('.stagehead .orbit-angle select').waitFor()
 assert.equal(await page.locator('#model').getAttribute('data-orbit'),null)
 await press(drag)
 assert.equal(await checkDrag(false,2),locked)
 await reduce(true)
 await drag.press('Enter')
 assert.equal(await checkDrag(true,2),turning)
 await drag.press('Space')
 assert.equal(await checkDrag(false,2),locked)
 await reduce(false)
 await press(page.locator('[data-action=route]'))
 const supply=await watch('.supply-views')
 const choices=page.locator('.supply-views label')
 assert.deepEqual(await choices.allTextContents(),['','',''])
 for(const name of ['지도','카드','표']){
  const item=page.locator('.supply-views').getByRole('radio',{name,exact:true})
  assert(await item.isVisible())
  assert(await item.locator('..').locator('i.kit-icon').isVisible())
 }
 const view=async(value,slides)=>{
  await supply.state(value,slides)
  assert.equal(await page.locator('.supply-body').getAttribute('data-view'),value)
  assert(page.url().endsWith('/supply/root/'+value))
  if(slides)assert(await page.locator('.supply-views input:checked').evaluate(el=>document.activeElement===el))
 }
 await view('map',0)
 await supply.act('cards')
 await view('cards',1)
 await page.keyboard.press('ArrowRight')
 await view('table',2)
 await page.goBack()
 await view('cards',3)
 await page.goForward()
 await view('table',4)
 await supply.act('map')
 await view('map',5)
 await reduce(true)
 await supply.act('cards')
 await view('cards',5)
 assert.deepEqual(errors,[])
 await page.close()
 console.log(engine,touch?'touch dark':'mouse light','PASS theme, both home panels, rotation, supply, history and reduced motion')
}
;(async()=>{
 const browser=await ({chromium,webkit})[engine].launch(engine==='chromium'?{args:['--enable-unsafe-swiftshader']}:{})
 try{await check(browser,false);await check(browser,true)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
