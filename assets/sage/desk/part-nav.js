// Only the immediate children of the current parent are peers. The root has
// no peers on its sheet. A linked drawing carries its own return route.
export function partNav({path,pad,groups,children,name,ic,esc,stage,rootName,select,overview,inside,back}){
 const buttons=[...pad.querySelectorAll('[data-action]')]
 const part=stage?'공정':'부품'
 const labels={up:'상위 단계',down:'하위 단계',prev:'이전 '+part,next:'다음 '+part}
 let targets={}
 function choice(id,keys,key,label){
  const single=keys.length===1
  // The native picker covers the visible name and arrow, while the name
  // sizes the breadcrumb to the selected option instead of the longest one.
  return `<label class="path-choice" title="${esc(name(key))}">
   <span aria-hidden="true">${esc(name(key))}</span>${single?'':ic('chevron-down')}
   <select id="${id}" aria-label="${label}"${single?' disabled':''}>
    ${keys.map(k=>`<option value="${esc(k)}"${k===key?' selected':''}>${esc(name(k))}</option>`).join('')}
   </select></label>`
 }
 function render(current,origin,detail){
  const root=current==='root',group=current.split('-')[0],leaf=!root&&group!==current
  const peers=root?[]:leaf?children(group):groups
  const lower=root?groups:children(current)
  const index=peers.indexOf(current)
  const sibling=offset=>peers.length>1?peers[(index+offset+peers.length)%peers.length]:null
  const local=k=>k?{text:name(k),visit:()=>select(k)}:null
  const fromLink=origin&&(root||current===origin.layer)
  targets={
   up:fromLink?{text:origin.back,visit:back}:root?null:leaf?local(group):{text:rootName,visit:overview},
   down:local(lower[0])||(detail?{text:detail.label,visit:inside}:null),
   prev:local(sibling(-1)),next:local(sibling(1))
  }
  for(const button of buttons){
   const key=button.dataset.action,target=targets[key]
   button.disabled=!target
   button.title=labels[key]+(target?' · '+target.text:'')
   button.setAttribute('aria-label',button.title)
  }
  const cube=ic('cube'),text=`<span class="path-kind">${esc(rootName)}</span>`
  const sep=ic('chevron-right')
  if(root)path.innerHTML=cube+text
  else{
   const start=`<button data-action="vehicle" class="kit-label" aria-label="${esc(rootName)} 전체 보기">${cube}${text}</button>`
   const parent=leaf?choice('group-choice',groups,group,part+' 그룹 선택')+sep:''
   path.innerHTML=start+sep+parent+choice('part-choice',peers,current,'같은 단계 '+part+' 선택')
  }
 }
 path.onchange=e=>{
  if(e.target.matches('select'))select(e.target.value)
 }
 return {render,move:key=>targets[key]?.visit()}
}
