// The path above a drawing: line of products > product > module > part.
// A name goes to that step. The arrow beside it lists what else stands on the same step.
// Parts that touch each other, such as a chip and its memory, form one more step before the part.
// Only the immediate children of the current parent are peers. The root has
// no peers on its sheet. A linked drawing carries its own return route.
export function partNav({path,pad,groups,children,owner,clusterOf,name,ic,esc,stage,rootName,line,select,overview,open,inside,back}){
 const buttons=[...pad.querySelectorAll('[data-action]')]
 const part=stage?'공정':'부품'
 const labels={up:'상위 단계',down:'하위 단계',prev:'이전 '+part,next:'다음 '+part}
 let targets={}
 // The native picker covers the arrow of a step above, and the whole last step.
 function step({id,text,list,chosen,label,visit}){
  const last=!visit,pick=list?.length>1
  const menu=list?`<select id="${id}" aria-label="${label}"${pick?'':' disabled'}>
    ${list.map(([value,caption])=>`<option value="${esc(value)}"${value===chosen?' selected':''}>${esc(caption)}</option>`).join('')}
   </select>`:''
  const shown=`<span class="path-name"${last?' aria-hidden="true"':''}>${esc(text)}</span>`
  return `<span class="path-choice${last?' path-here':''}" title="${esc(text)}">${last?shown:`<button type="button" data-step="${visit}" aria-label="${esc(text)} 보기">${shown}</button>`}${
   pick||last&&list?`<label class="path-more">${pick?ic('chevron-down'):''}${menu}</label>`:''}</span>`
 }
 function render(current,origin,detail){
  const root=current==='root',group=owner(current),cluster=current.includes('~')
  const leaf=!root&&!cluster&&group!==current,lump=leaf?clusterOf(current):null
  // Inside a lump its parts are the peers. Seen from the module, the lump is one of them.
  const within=k=>[...new Set(children(k).map(part=>clusterOf(part)||part))]
  const peers=root?[]:lump?children(lump):leaf||cluster?within(group):groups
  const lower=root?groups:cluster?children(current):within(current)
  const index=peers.indexOf(current)
  const sibling=offset=>peers.length>1?peers[(index+offset+peers.length)%peers.length]:null
  const local=k=>k?{text:name(k),visit:()=>select(k)}:null
  const fromLink=origin&&(root||current===origin.layer)
  const product=line?.products.find(p=>p.current),shown=product?.name||rootName
  targets={
   up:fromLink?{text:origin.back,visit:back}:root?null:leaf||cluster?local(lump||group):{text:shown,visit:overview},
   down:local(lower[0])||(detail?{text:detail.label,visit:inside}:null),
   prev:local(sibling(-1)),next:local(sibling(1))
  }
  for(const button of buttons){
   const key=button.dataset.action,target=targets[key]
   button.disabled=!target
   button.title=labels[key]+(target?' · '+target.text:'')
   button.setAttribute('aria-label',button.title)
  }
  const cube=ic('cube'),sep=ic('chevron-right'),named=keys=>keys.map(k=>[k,name(k)])
  const goods=line?.products.map(p=>[p.id,p.name])
  const steps=[]
  if(line)steps.push(`<button type="button" data-go="catalog" class="path-line-name" aria-label="${esc(line.name)} · 제품 목록 보기"><span class="path-name">${esc(line.name)}</span></button>`)
  const choice={id:'product-choice',list:goods,chosen:product?.id,label:'같은 제품군의 제품 선택',text:shown}
  if(root)steps.push(line?step(choice):`<span class="path-choice path-here">${cube}<span class="path-name">${esc(shown)}</span></span>`)
  else{
   steps.push(`<span class="path-choice path-product" title="${esc(shown)}"><button type="button" data-action="vehicle" aria-label="${esc(shown)} 전체 보기">${line?'':cube}<span class="path-name">${esc(shown)}</span></button>${
    goods?.length>1?`<label class="path-more">${ic('chevron-down')}<select id="product-choice" aria-label="${choice.label}">${goods.map(([v,t])=>`<option value="${esc(v)}"${v===product.id?' selected':''}>${esc(t)}</option>`).join('')}</select></label>`:''}</span>`)
   if(leaf||cluster)steps.push(step({id:'group-choice',text:name(group),list:named(groups),chosen:group,label:part+'군 선택',visit:group}))
   if(lump)steps.push(step({text:name(lump),visit:lump}).replace('path-choice','path-choice path-lump'))
   steps.push(step({id:'part-choice',text:name(current),list:named(peers),chosen:current,label:'같은 단계 '+part+' 선택'}))
  }
  // On a narrow screen the product line stands above, and the place itself below.
  const above=line?root?1:2:0
  path.classList.toggle('path-two',!!above)
  path.innerHTML=above?`<span class="path-row">${steps.slice(0,above).join(sep)}</span>${ic('chevron-right')}<span class="path-row">${steps.slice(above).join(sep)}</span>`:steps.join(sep)
 }
 path.onchange=e=>{
  if(!e.target.matches('select'))return
  if(e.target.id==='product-choice')open(e.target.value)
  else select(e.target.value)
 }
 path.addEventListener('click',e=>{
  const step=e.target.closest('[data-step]')
  if(step)select(step.dataset.step)
 })
 return {render,move:key=>targets[key]?.visit()}
}
