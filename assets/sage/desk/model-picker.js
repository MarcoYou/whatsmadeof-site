// Both disclosures use real links so a selected product stays in the
// dashboard's history, and modified clicks still work as expected.
function picker(host,button,anchor,kind,label,active,items,signal){
 const list=document.createElement('div')
 list.id=kind+'-choices'
 list.className=kind+'-options'
 list.setAttribute('role','group')
 list.setAttribute('aria-label',label)
 list.hidden=true
 anchor.after(list)
 button.setAttribute('aria-controls',list.id)
 button.setAttribute('aria-expanded','false')
 const links=items.map(item=>{
  const a=document.createElement('a')
  a.className='kit-label'
  a.href=item.href
  if(item.id===active)a.setAttribute('aria-current','page')
  if(item.logo)a.insertAdjacentHTML('beforeend',item.logo)
  if(item.image){
   const car=document.createElement('img')
   car.alt=''
   car.src=item.image
   a.append(car)
  }
  const text=document.createElement('span')
  text.textContent=item.label
  if(item.caption){
   const caption=document.createElement('small')
   caption.className='kit-caption'
   caption.textContent=item.caption
   text.append(caption)
  }
  const check=document.createElement('i')
  check.className='kit-icon'
  check.dataset.icon='check'
  check.setAttribute('aria-hidden','true')
  a.append(text,check)
  list.append(a)
  return a
 })
 function close(){
  button.setAttribute('aria-expanded','false')
  list.hidden=true
 }
 function show(){
  if(!list.hidden)return
  host.dispatchEvent(new Event('pickeropen'))
  button.setAttribute('aria-expanded','true')
  list.hidden=false
 }
 host.addEventListener('pickeropen',close,{signal})
 button.addEventListener('click',()=>list.hidden?show():close(),{signal})
 list.addEventListener('click',event=>{
  const a=event.target.closest('a')
  if(!a)return
  if(a.hasAttribute('aria-current'))event.preventDefault()
  close()
  button.focus({preventScroll:true})
 },{signal})
 host.addEventListener('keydown',e=>{
  const index=links.indexOf(e.target)
  if(index<0&&e.target!==button)return
  if(e.key==='Escape'&&!list.hidden){
   e.preventDefault();e.stopPropagation();close();button.focus({preventScroll:true});return
  }
  if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return
  e.preventDefault()
  show()
  const next=e.key==='Home'?0:e.key==='End'?links.length-1:e.key==='ArrowDown'?(index+1)%links.length:index<=0?links.length-1:index-1
  links[next].focus({preventScroll:true})
  if(list.scrollHeight>list.clientHeight)links[next].scrollIntoView({block:'nearest'})
 },{signal})
 function outside(e){
  if(!list.hidden&&!list.contains(e.target)&&!button.contains(e.target))close()
 }
 document.addEventListener('pointerdown',outside,{signal,capture:true})
 document.addEventListener('focusin',outside,{signal})
 window.addEventListener('hashchange',close,{signal})
}

export function modelPicker(host,slug,products,href,signal){
 const button=host.querySelector('.choose-model')
 const items=['automotive-tesla-model-y','automotive-hyundai-ioniq5'].map(id=>({
  id,label:products[id][0],href:href(id),image:new URL('./'+id+'.webp',import.meta.url)
 }))
 picker(host,button,button.parentElement,'model','전기차 차종',slug,items,signal)
}

export function makerPicker(host,active,options,signal){
 const button=host.querySelector('.choose-product')
 const box=document.createElement('div')
 box.className='maker-picker'
 button.before(box)
 box.append(button)
 button.setAttribute('aria-label','완성차 업체 선택 · '+button.textContent.trim())
 picker(host,button,button,'maker','전기차 제조사',active,options,signal)
}
