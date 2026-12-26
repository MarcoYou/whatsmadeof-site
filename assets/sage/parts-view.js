'use strict'
// Both presentations point at the same parts. Disclosure buttons only expand
// the list, so opening a group never resets the part or the model's camera.
function sagePartsView(host, parts, icon, onSelect, onMode) {
  const sections=new Map()
  const expanded=new Set()
  for(const p of parts){
    const stage=p.stage==='1단'?'1단 · 슈퍼 헤비':p.stage==='2단'?'2단 · 스타십':p.stage
    if(!sections.has(stage))sections.set(stage,[])
    sections.get(stage).push(p)
  }
  const branches=parts.filter(p=>p.children?.length)
  const row=(p,child=false)=>`
    <li>
      <div class="sg-node${child?' sg-leaf':''}" data-node="${p.id}">
        ${p.children?.length?`<button class="sg-disclose" data-folder="${p.id}" aria-controls="sgBranch-${p.id}" aria-label="${p.name} 하위 부품">${icon('chevron-right')}</button>`:''}
        <button class="sg-pick" data-key="${p.id}" aria-pressed="false">
          ${child?'':icon(p.children?.length?'layers':'cube')}${p.badge||''}<span>${p.name}</span>
          ${p.children?.length?`<small>${p.children.length}</small>`:''}${icon('check')}
        </button>
      </div>
      ${p.children?.length?`<ul id="sgBranch-${p.id}" aria-label="${p.name} 하위 부품">${p.children.map(c=>row(c,true)).join('')}</ul>`:''}
    </li>`
  host.innerHTML=`
    <div class="sg-line">
      <h2>${icon('layers')}구성 부품<small>${parts.length}</small></h2>
      <button id="sgExpandAll"></button>
    </div>
    <div class="sg-modes" role="group" aria-label="구성 부품 보기 방식">
      <button id="sgPreview" aria-controls="sgCards" aria-pressed="true">${icon('grid')}미리보기</button>
      <button id="sgHierarchy" aria-controls="sgTree" aria-pressed="false">${icon('flow')}계층 목록</button>
    </div>
    <div id="sgSelection" aria-live="polite"></div>
    <div id="sgCards" class="sg-parts">
      ${parts.map((p,i)=>`
        <button data-part="${p.id}" data-tip="${p.name}" data-why="모형과 부품 정보를 함께 바꿉니다.">
          <span class="sg-row"><strong>${p.name}</strong><span class="sg-no">${String(i+1).padStart(2,'0')}</span>${icon('check')}</span>
          <span class="sg-en">${p.eng}</span>
          <span class="sg-mini"></span>
          <span class="sg-row sg-caption">${p.material}<span>${p.role}</span></span>
        </button>`).join('')}
    </div>
    <div id="sgTree" class="sg-tree" role="region" aria-label="부품 계층 목록" hidden>
      ${[...sections].map(([stage,items])=>`
        <section><h3>${stage}</h3><ul aria-label="${stage}">${items.map(p=>row(p)).join('')}</ul></section>`).join('')}
    </div>`
  const tree=host.querySelector('#sgTree'), cards=host.querySelector('#sgCards')
  const preview=host.querySelector('#sgPreview'), hierarchy=host.querySelector('#sgHierarchy')
  const all=host.querySelector('#sgExpandAll')
  const folders=[...tree.querySelectorAll('[data-folder]')]
  const byId=id=>tree.querySelector(`[data-node="${id}"]`)
  let current, parent
  function sync(){
    for(const btn of folders){
      const id=btn.dataset.folder,open=expanded.has(id)
      btn.setAttribute('aria-expanded',String(open))
      document.getElementById(btn.getAttribute('aria-controls')).hidden=!open
      btn.parentNode.classList.toggle('sg-has-current',!open && parent?.id===id && current!==parent)
    }
    all.hidden=!tree.hidden&&!branches.length
    all.textContent=tree.hidden?'전체 보기':expanded.size===branches.length?'모두 접기':'모두 펼치기'
  }
  function reveal(){
    if(!current)return
    const target=tree.hidden?cards.querySelector('[aria-pressed=true]'):byId(current.id)
    const scroller=tree.hidden?cards:tree
    if(!target)return
    const a=target.getBoundingClientRect(),b=scroller.getBoundingClientRect()
    if(a.top<b.top)scroller.scrollTop+=a.top-b.top-8
    if(a.bottom>b.bottom)scroller.scrollTop+=a.bottom-b.bottom+8
  }
  function setMode(mode){
    const showTree=mode==='tree'
    tree.hidden=!showTree
    cards.hidden=showTree
    hierarchy.setAttribute('aria-pressed',String(showTree))
    preview.setAttribute('aria-pressed',String(!showTree))
    if(current && parent!==current)expanded.add(parent.id)
    sync()
    reveal()
  }
  function toggle(id,open){
    if(open)expanded.add(id)
    else expanded.delete(id)
    sync()
  }
  preview.onclick=()=>onMode('preview')
  hierarchy.onclick=()=>onMode('tree')
  all.onclick=()=>{
    const open=tree.hidden || expanded.size!==branches.length
    expanded.clear()
    if(open)branches.forEach(p=>expanded.add(p.id))
    if(tree.hidden)onMode('tree')
    else sync()
    if(!open)tree.scrollTop=0
  }
  cards.onclick=e=>{
    const btn=e.target.closest('[data-part]')
    if(btn)onSelect(btn.dataset.part)
  }
  tree.onclick=e=>{
    const btn=e.target.closest('button')
    if(!btn)return
    const {folder,key}=btn.dataset
    if(folder)toggle(folder,!expanded.has(folder))
    else if(key){
      if(byId(key).querySelector('[data-folder]'))toggle(key,true)
      onSelect(key)
    }
  }
  tree.onkeydown=e=>{
    const node=e.target.closest('[data-node]')
    if(!node || !['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
    e.preventDefault()
    const visible=[...tree.querySelectorAll('[data-node]')].filter(n=>!n.closest('ul[hidden]'))
    const i=visible.indexOf(node), id=node.dataset.node
    const branch=node.querySelector('[data-folder]')
    let next
    if(e.key==='ArrowRight' && branch){
      if(expanded.has(id))next=visible[i+1]
      else toggle(id,true)
    }else if(e.key==='ArrowLeft'){
      if(branch && expanded.has(id))toggle(id,false)
      else next=node.closest('ul').previousElementSibling
    }else if(e.key==='ArrowDown')next=visible[i+1]
    else if(e.key==='ArrowUp')next=visible[i-1]
    else if(e.key==='Home')next=visible[0]
    else if(e.key==='End')next=visible.at(-1)
    next?.querySelector('[data-key]')?.focus()
  }
  function select(main,part,mode){
    const changed=main!==parent
    parent=main
    current=part
    if(main.children?.length&&(changed||part!==main))expanded.add(main.id)
    for(const [index,btn] of cards.querySelectorAll('[data-part]').entries()){
      const active=btn.dataset.part===main.id
      btn.setAttribute('aria-pressed',String(active))
      btn.querySelector('.sg-en').textContent=active && part!==main?part.name:parts[index].eng
    }
    tree.querySelectorAll('[data-key]').forEach(btn=>{
      btn.setAttribute('aria-pressed',String(btn.dataset.key===part.id))
    })
    setMode(mode)
  }
  function open(id){
    toggle(id,true)
    const row=byId(id)
    tree.scrollTop+=row.getBoundingClientRect().top-tree.getBoundingClientRect().top-6
  }
  function clear(mode){
    parent=current=null
    for(const button of host.querySelectorAll('[data-part],[data-key]')){
      button.setAttribute('aria-pressed','false')
    }
    for(const [index,caption] of cards.querySelectorAll('.sg-en').entries())caption.textContent=parts[index].eng
    setMode(mode)
  }
  return {select,setMode,open,clear,slots:[...host.querySelectorAll('.sg-mini')]}
}
