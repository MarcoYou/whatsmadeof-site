// Keep model choice separate from the catalog and the favorite star.
// Links use the dashboard's normal history, including modified clicks.
export function modelPicker(host,slug,products,href,signal){
 const button=host.querySelector('.choose-model')
 const box=button.parentElement
 const list=document.createElement('div')
 list.id='model-choices'
 list.className='model-options'
 list.setAttribute('role','group')
 list.setAttribute('aria-label','테슬라 차종')
 list.hidden=true
 box.after(list)
 const links=[]
 for(const s of ['automotive-tesla-model-y','automotive-tesla-model-s']){
  const a=document.createElement('a')
  a.className='kit-label'
  a.href=href(s)
  if(slug===s)a.setAttribute('aria-current','page')
  const car=document.createElement('img')
  car.alt=''
  car.src=new URL('./'+s+'.webp',import.meta.url)
  const check=document.createElement('i')
  check.className='kit-icon'
  check.dataset.icon='check'
  check.setAttribute('aria-hidden','true')
  a.append(car,products[s][0],check)
  list.append(a)
  links.push(a)
 }
 const close=()=>{
  button.setAttribute('aria-expanded','false')
  list.hidden=true
 }
 const show=()=>{
  list.hidden=false
  button.setAttribute('aria-expanded','true')
 }
 button.onclick=()=>list.hidden?show():close()
 list.onclick=event=>{
  const a=event.target.closest('a')
  if(!a)return
  if(a.hasAttribute('aria-current'))event.preventDefault()
  close()
  button.focus({preventScroll:true})
 }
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
 },{signal})
 function outside(e){
  if(!list.hidden&&!list.contains(e.target)&&!button.contains(e.target))close()
 }
 document.addEventListener('pointerdown',outside,{signal,capture:true})
 document.addEventListener('focusin',outside,{signal})
 window.addEventListener('hashchange',close,{signal})
}
