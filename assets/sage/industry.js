import {buildIndex,normalize,types,badges} from './industry-index.js?v=depth1'

let nodes
const quick = {'material/copper':'구리','part/tsv':'TSV','page/semiconductor-hbm':'HBM3E','place/grid':'변전소','page/ai-dgx-spark':'DGX 스파크','page/space-starship':'스타십'}
const preferred = ['part/tsv','part/transformer-winding','part/anode-tab','part/busbar',
  'page/semiconductor-hbm','page/power-transformer-large','page/battery-ncm-pouch','page/ai-busway']
const text = s => String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const href = n => '#industry/'+n.id
const title = n => text(n.label)
const link = n => `<a href="${href(n)}">${title(n)}</a>`
const marks={
  part:'M12 2 2 7l10 5 10-5zM2 7v10l10 5 10-5V7M12 12v10',
  material:'M2 7 12 2l10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  company:'M4 21V5l10-3v19M14 10h6v11M8 9h2M8 13h2M8 17h2M2 21h20',
  scene:'M3 4h18v16H3zM3 16l6-7 5 6 3-3 4 5',
  sector:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  place:'M12 22C9 18 4 13 4 10a8 8 0 1 1 16 0c0 3-5 8-8 12ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
  share:'M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2'
}
const icon = k => `<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${marks[k]||marks.part}"/></svg>`
const art = n => `<span class="im-symbol im-${n.type}" aria-hidden="true">${n.art||icon(n.type)}</span>`
function copper(){
  // Coiled copper wire with a hollow core.
  const rings=Array.from({length:11},(_,i)=>`<ellipse cx="50" cy="${54-2.7*i}" rx="33" ry="15" fill="none" stroke="url(#cuEdge)" stroke-width="4"/>`).join('')
  return `<svg class="im-coil" viewBox="0 0 100 80" aria-hidden="true">
    <defs><linearGradient id="cuEdge"><stop stop-color="#7b351b"/><stop offset=".22" stop-color="#f79c5d"/><stop offset=".4" stop-color="#ffd6a3"/><stop offset=".64" stop-color="#dc632d"/><stop offset=".86" stop-color="#8d3719"/><stop offset="1" stop-color="#ed9155"/></linearGradient>
    <linearGradient id="cuTop" x2=".25" y2="1"><stop stop-color="#ffcf96"/><stop offset="1" stop-color="#ad461f"/></linearGradient></defs>
    <ellipse cx="50" cy="59" rx="34" ry="14" fill="#231708" opacity=".15"/>${rings}
    <ellipse cx="50" cy="27" rx="33" ry="15" fill="#522510"/>
    ${[32,29,26,23,20,17,14].map(r=>`<ellipse cx="50" cy="27" rx="${r}" ry="${r*.456}" fill="none" stroke="url(#cuTop)" stroke-width="2.6"/>`).join('')}
    <path d="M52 69Q95 68 94 43" fill="none" stroke="#bc5e31" stroke-width="3" stroke-linecap="round"/></svg>`
}
function bindSearch(root) {
  const field=root.querySelector('#industryQuery'), select=root.querySelector('#industryType')
  const list=root.querySelector('#industryHits'), box=field.closest('form')
  const close=()=>{list.hidden=true;field.setAttribute('aria-expanded','false')}
  function results(){
    const q=normalize(field.value)
    const rows=[]
    for(const n of nodes.values()){
      if(select.value && n.type!==select.value)continue
      if(q && !n.search.includes(q))continue
      const label=normalize(n.label)
      const rank=!q||label===q?0:label.startsWith(q)?1:label.includes(q)?2:3
      rows.push({n,rank})
    }
    rows.sort((a,b)=>a.rank-b.rank||b.n.neighbors.size-a.n.neighbors.size||a.n.label.localeCompare(b.n.label,'ko'))
    list.hidden=false
    field.setAttribute('aria-expanded','true')
    let count=0
    list.replaceChildren()
    list.scrollTop=0
    function more(){
      list.querySelector('button')?.remove()
      const batch=rows.slice(count,count+40)
      list.insertAdjacentHTML('beforeend',batch.map(({n})=>`<a href="${href(n)}"><small>${types[n.type]}</small><span>${title(n)} ${n.subtitle?`<em>${text(n.subtitle)}</em>`:''}</span></a>`).join(''))
      count+=batch.length
      if(count<rows.length){
        list.insertAdjacentHTML('beforeend',`<button type="button">더 보기 · ${count} / ${rows.length}</button>`)
        list.querySelector('button').onclick=more
      }
    }
    if(rows.length)more()
    else list.innerHTML='<p>일치하는 항목이 없습니다. 검색어나 분류를 바꿔 보세요.</p>'
  }
  field.oninput=field.onfocus=results
  field.onclick=()=>{if(list.hidden)results()}
  select.onchange=()=>{field.focus();results()}
  box.onsubmit=e=>{e.preventDefault();list.querySelector('a')?.click()}
  box.onfocusout=e=>{if(!box.contains(e.relatedTarget))close()}
  box.onkeydown=e=>{
    if(e.isComposing)return
    if(e.key==='Escape'){field.focus();close();return}
    if(!['ArrowUp','ArrowDown'].includes(e.key)||e.target===select)return
    e.preventDefault()
    if(list.hidden)results()
    const options=[field,...list.querySelectorAll('a,button')]
    const next=options.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)
    options[(next+options.length)%options.length].focus()
  }
  list.onclick=e=>{if(e.target.closest('a')){close();field.blur()}}
}
function note(records){
  const labels=[...new Set(records.map(r=>r.badge||badges[r.kind]).filter(Boolean))]
  if(labels.length)return labels.join(' · ')
  if(records[0]?.link)return '관련 구조도'
  return records[0]?.layer
}
function groupsFor(n) {
  const groups=new Map()
  for(const [target,records] of n.neighbors){
    if(!groups.has(target.type))groups.set(target.type,[])
    groups.get(target.type).push({target,records})
  }
  const order=n.type==='page'?['part','material','company','page','place','sector']:['page','part','material','company','place','scene','sector']
  const rank=({target,records})=>{
    const pin=preferred.indexOf(target.id)
    if(n.id==='material/copper'&&pin>=0)return pin-20
    if(records.some(r=>r.kind==='page'||r.kind==='material'))return -2
    if(records.some(r=>r.kind==='typical'))return 1
    return 0
  }
  return order.filter(type=>groups.has(type)).map(type=>({
    type,rows:groups.get(type).sort((a,b)=>rank(a)-rank(b))
  }))
}
function branch(group,side){
  const rows=group.rows.slice(0,4)
  const curves=rows.map((_,i)=>{
    const y=(i+.5)*100/rows.length
    return `<path d="M0 ${y} C54 ${y} 46 50 100 50" vector-effect="non-scaling-stroke"/>`
  }).join('')
  return `<div class="im-branch im-${side}">
    <svg class="im-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${curves}</svg>
    ${rows.map(({target,records})=>`<a class="im-node" href="${href(target)}">${art(target)}
      <span><b>${title(target)}</b><small>${text(note(records)||target.subtitle||types[target.type])}</small></span></a>`).join('')}
  </div>`
}
function diagram(n,groups){
  const [a,b]=groups
  const left=b||a,right=b?a:null
  return `<div class="im-diagram${b?'':' im-single'}" role="group" aria-label="주요 연결">
    <div class="im-core">
      ${n.id==='material/copper'?copper():art(n)}
      <small>${types[n.type]}</small><h2 tabindex="-1">${title(n)}</h2>
      ${n.url?`<a href="${n.url}">${n.action} ↗</a>`:`<span>연결 ${n.neighbors.size}개</span>`}
    </div>
    ${branch(left,'left')}${right?branch(right,'right'):''}
  </div>`
}
function proof(r,n,target){
  const page=nodes.get(r.page)
  if(r.badge)return `<li><b>${text(r.badge)}</b> · ${text(r.subject)}<p>${text(r.role)}</p><a href="${r.url}">역할과 출처 보기 ↗</a></li>`
  const chips=r.ids.filter(id=>id!==n.id&&id!==target.id).map(id=>link(nodes.get(id)))
  if(!r.kind&&!r.link)for(const [id,kind] of r.refs)chips.push(link(nodes.get(id))+' · '+badges[kind])
  return `<li><b>${text(r.layer)} · ${text(r.name)}</b>
    ${r.quote?`<p>${badges[r.kind]} · ${text(r.where)}<br>“${text(r.quote)}”</p>`:''}
    ${chips.length?`<div>${chips.join('　')}</div>`:''}
    <a href="${page.url}?view=tree">${title(page)} 계층도 ↗</a></li>`
}
function renderList(root,n,groups){
  const tabs=root.querySelector('.im-tabs'), area=root.querySelector('#industryRows')
  const filters=root.querySelector('.im-filters')
  let group=groups[0],kind='',limit=12
  function paint(){
    const rows=kind?group.rows.filter(row=>row.records.some(r=>r.kind===kind)):group.rows
    const items=rows.slice(0,limit)
    area.innerHTML=items.map(({target,records})=>{
      const refs=kind?records.filter(r=>r.kind===kind):records
      return `<div class="im-row">
        <div class="im-row-head"><a href="${href(target)}">${art(target)}<b>${title(target)}</b></a>
        ${target.url?`<a class="im-open" href="${target.url}">${target.action} ↗</a>`:''}</div>
        ${refs.length?`<details><summary>${text(note(refs)||'연결')} · ${refs.length}건 보기</summary>
          <ul>${refs.map(r=>proof(r,n,target)).join('')}</ul></details>`:''}
      </div>`
    }).join('')
    const more=root.querySelector('#industryMore')
    more.hidden=items.length>=rows.length
    more.textContent='더 보기  '+items.length+' / '+rows.length
    more.onclick=()=>{limit+=24;paint()}
  }
  function switchType(next) {
    group=next
    kind=''
    limit=12
    for(const el of tabs.children)el.setAttribute('aria-pressed',String(el.dataset.type===group.type))
    const kinds=Object.keys(badges).map(k=>[k,group.rows.filter(({records})=>records.some(r=>r.kind===k)).length]).filter(([,count])=>count)
    filters.innerHTML=kinds.length?['',...kinds.map(v=>v[0])].map((k,i)=>`<button type="button" data-kind="${k}" aria-pressed="${!k}">${k?badges[k]+' '+kinds[i-1][1]:'전체'}</button>`).join(''):''
    const tip=root.querySelector('.im-tip')
    tip.textContent=n.type==='company'||group.type==='company'?'기업 역할은 표시된 제품과 부품에 한정됩니다. 산업 예시는 해당 제품의 납품 사실을 뜻하지 않습니다.':
      kinds.some(([k])=>k==='typical')?'직접 근거는 해당 구조도에 적힌 소재입니다. 대표 단면은 같은 종류의 부품이 공유하는 예시로, 실제 사양과 다를 수 있습니다. 한 항목에 여러 근거가 있을 수 있습니다.':
      group.type==='part'?'구조도에서 부품이 놓인 층과 소재를 확인할 수 있습니다.':''
    paint()
  }
  tabs.innerHTML=groups.map(g=>`<button type="button" data-type="${g.type}">${types[g.type]} <b>${g.rows.length}</b></button>`).join('')
  tabs.onclick=e=>{
    const button=e.target.closest('button')
    if(button)switchType(groups.find(g=>g.type===button.dataset.type))
  }
  filters.onclick=e=>{
    if(!e.target.matches('button'))return
    kind=e.target.dataset.kind
    limit=12
    for(const el of filters.children)el.setAttribute('aria-pressed',String(el.dataset.kind===kind))
    paint()
  }
  switchType(group)
}
export function show(root,catalogue,type,key){
  nodes??=buildIndex(catalogue)
  const n=nodes.get(type?type+'/'+key:'material/copper')
  document.title=(n?n.label+' · ':'')+'산업 연결 지도 · WhatsMadeOf'
  const groups=n?groupsFor(n):[]
  root.innerHTML=`<div class="im-tools">
    <h1>산업 연결 지도</h1>
    <form role="search" aria-label="연결 지도 검색">
      <select id="industryType" aria-label="검색 분류"><option value="">전체</option>
        ${Object.entries(types).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select>
      <input id="industryQuery" type="search" autocomplete="off" placeholder="소재, 부품, 제품, 기업 검색" aria-label="지도에서 찾기" aria-expanded="false" aria-controls="industryHits">
      <button type="submit" aria-label="검색">${icon('search')}</button>
      <div id="industryHits" hidden></div>
    </form>
    <button id="industryCopy" type="button">${icon('share')}<span aria-live="polite">링크 복사</span></button>
  </div>
  <div class="im-quick" aria-label="바로 탐색"><a href="supply.html">공급망 지도 ↗</a>${Object.entries(quick).map(([id,name])=>`<a href="#industry/${id}" ${n?.id===id?'aria-current="page"':''}>${name}</a>`).join('')}</div>
  ${n?`<div class="im-plot">${diagram(n,groups)}
    <div class="im-caption">${text(n.description||'주요 연결을 골라 지도의 중심을 바꿔 보세요. 전체 연결과 근거는 아래에서 볼 수 있습니다.')}
    ${n.chain?`<a href="${n.chain}">부품별 공급망 ↗</a>`:''}
    ${n.supply?`<a href="${n.supply}">기업별 공급 근거 ↗</a>`:''}</div></div>
    <div class="im-tabs" role="group" aria-label="전체 연결"></div>
    <div class="im-filters" role="group" aria-label="소재 근거"></div>
    <p class="im-tip"></p>
    <div id="industryRows"></div>
    <button type="button" id="industryMore" hidden></button>`:
    '<p>해당 항목을 찾을 수 없습니다. 위에서 검색하거나 <a href="#industry">구리부터 탐색해 보세요.</a></p>'}`
  bindSearch(root)
  if(n)renderList(root,n,groups)
  root.querySelector('#industryCopy').onclick=async e=>{
    const label=e.currentTarget.querySelector('span')
    try{
      await navigator.clipboard.writeText(location.href)
      label.textContent='복사 완료'
      setTimeout(()=>label.textContent='링크 복사',2000)
    }catch{window.prompt('이 주소를 복사하세요.',location.href)}
  }
  root.querySelector('h2')?.focus({preventScroll:true})
  scrollTo(0,0)
}
