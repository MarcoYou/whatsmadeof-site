// node _tools/check_item_info.cjs http://127.0.0.1:8000/ [--all]
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const base=process.argv[2]||'http://127.0.0.1:8000/'
const full=process.argv.includes('--all')
const ssd='semiconductor-nvme-ssd'
async function check(browser,touch){
 const page=await browser.newPage({viewport:touch?{width:320,height:640}:{width:1440,height:960},isMobile:touch,hasTouch:touch,reducedMotion:'reduce'})
 const errors=[]
 page.setDefaultTimeout(8000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])})
 const q=s=>page.locator(s)
 const press=s=>q(s)[touch?'tap':'click']()
 await page.goto(base+'explore.html#sage/'+ssd+'/all')
 await q('html[data-ready=yes] #models .more').waitFor()
 const pair=async(model,firm)=>{
  for(const [row,id] of [['models',model],['makers',firm]]){
   assert.equal(await q('#'+row+' [aria-pressed=true]').getAttribute('data-id'),id)
   assert.equal(await q('#'+row+' [data-icon=check]').count(),0)
  }
 }
 await pair('990','005930')
 assert.equal(await q('#model-spec').evaluate(e=>e.previousElementSibling.textContent.trim()),'사양')
 assert.equal((await q('.detail [data-action=materials] .kit-caption').innerText()).trim(),'소재')
 await press('.detail [data-action=materials]')
 assert.match(await q('#heading').innerText(),/NVMe SSD 소재$/)
 await press('dialog [data-action=close]')
 for(const row of ['models','makers']){
  const k='#'+row
  await press(k+' .more')
  assert.equal(await q(k+' [aria-pressed=true]').count(),0)
  assert.equal(await q('#options [aria-selected=true] [data-icon=check]').count(),1)
  assert.equal(await q('#options [data-icon=check]').count(),1)
  assert.equal(await q('#options button').count(),row==='models'?12:6)
  assert.equal(await q('#query').getAttribute('placeholder'),'모델·기업 검색')
  for(const [text,models,maker] of [
   ['Samsung',['990','980','evo'],'005930'],['삼전',['990','980','evo'],'005930'],
   ['SK hynix',['p41','p31'],'000660'],['에스케이하이닉스',['p41','p31'],'000660'],
   ['Micron T500',['t500'],'co-89642e90ff'],['Solidigm',['p44','p41plus'],'co-3a4cf6eb2c'],
   ['Samsung 980 PRO',['980'],'005930']
  ]){
   await q('#query').fill(text)
   assert.deepEqual(await q('#options button').evaluateAll(els=>els.map(e=>e.dataset.id)),row==='models'?models:[maker],row+' '+text)
   assert.equal(await q('#options [data-icon=check]').count(),Number(models.includes('990')))
  }
  await q('#query').fill('no-such-company')
  assert.ok(await q('#empty').isVisible())
  await page.keyboard.press('Escape')
  await pair('990','005930')
 }
 await press('#makers .more')
 await press('#makers [data-id="000660"]')
 await pair('p41','000660')
 await press('#makers .more')
 await q('#query').fill('Samsung 980 PRO')
 await page.keyboard.press('ArrowDown')
 await page.keyboard.press('Enter')
 await pair('980','005930')
 await press('#makers .more')
 await press('#options [data-id="000660"]')
 await pair('p41','000660')
 await press('#makers [data-id="005930"]')
 await pair('980','005930')
 await press('#models .more')
 await press('#hide')
 await pair('980','005930')
 await press('.detail [data-action=detail]')
 assert.match(await q('dialog #inside').innerText(),/980 PRO/)
 await press('dialog [data-action=close]')
 if(full&&!touch){
  const counts=await page.evaluate(async()=>{
   const {products,nodeLabel}=await import('./assets/sage/desk/structures.js?v=qty1')
   const q=s=>document.querySelector(s)
   let total=0,models=0,makers=0,overflow=0
   const issues=[]
   for(const [slug,[,,rows]] of Object.entries(products)){
    for(const [key] of rows){
     const hash='#sage/'+slug+'/'+(key==='root'?'all':key)
     if(hash!==location.hash){
      await new Promise((resolve,reject)=>{
       const timer=setTimeout(()=>reject(Error('No navigation '+hash)),5000)
       addEventListener('hashchange',()=>{clearTimeout(timer);resolve()},{once:true})
       location.hash=hash
      })
     }
     const start=performance.now()
     while(document.documentElement.dataset.ready!=='yes'||q('.desk').dataset.slug!==slug||q('#part').textContent!==nodeLabel(slug,key)){
      if(performance.now()-start>5000||document.documentElement.dataset.ready==='error')throw Error('Failed '+hash)
      await new Promise(r=>setTimeout(r,8))
     }
     const info=q('.detail')
     if(!q('#spec').textContent.trim()||!q('#story img')||info.scrollWidth>info.clientWidth+1||info.querySelector('[data-icon=check]')||/undefined|\[object Object\]/.test(info.innerText))issues.push(hash)
     if(!q('#models').hidden)models++
     if(!q('#makers').hidden)makers++
     for(const row of info.querySelectorAll('.item-chips:not([hidden])')){
      const more=row.querySelector('.more')
      if(!more)continue
      overflow++
      const selected=row.querySelector('[aria-pressed=true]')?.dataset.id
      const count=row.querySelectorAll('[data-id]').length+Number(more.textContent)
      more.scrollIntoView({block:'nearest'})
      more.click()
      if(row.querySelector('[aria-pressed=true]')||q('#popup').hidden||
       q('#options').children.length!==count||q('#options [aria-selected=true]')?.dataset.id!==selected||
       q('#options').querySelectorAll('[data-icon=check]').length!==1)issues.push(hash+' '+row.id+' menu')
      q('#hide').click()
      if(row.querySelector('[aria-pressed=true]')?.dataset.id!==selected)issues.push(hash+' restore')
     }
     await Promise.all([...info.querySelectorAll('img')].map(async img=>{
      img.loading='eager'
      try{await img.decode()}catch{issues.push(hash+' '+img.src.slice(0,80))}
     }))
     total++
    }
   }
   return {drawings:Object.keys(products).length,total,models,makers,overflow,issues}
  })
  console.log(counts)
  assert.deepEqual(counts.issues,[])
 }
 assert.deepEqual(errors,[])
 console.log(touch?'touch':'mouse','PASS')
 await page.close()
}
;(async()=>{
 // The full local route sweep visits thousands of hashes in one tab.
 const browser=await chromium.launch({args:full?['--disable-ipc-flooding-protection']:[]})
 try{await check(browser,true);await check(browser,false)}finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
