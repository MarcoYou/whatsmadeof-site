'use strict'
// Keep the dashboard mounted while the user drills into its data.
// Panel history lives on the current entry; sharing a link always shares the selected part.
const sagePanel=(()=>{
  const byId=id=>document.getElementById(id)
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
  const norm=s=>String(s).toLowerCase().replace(/[\s·._\-\/]+/g,'').replaceAll('스타쉽','스타십')
  const uniq=a=>[...new Set(a)]
  const titles={products:'제품 찾기',search:'제품 찾기',firms:'관련 기업',supply:'부품별 공급망',evidence:'기업 근거',relations:'연결 지도',materials:'구성 소재',detail:'부품 정보',learn:'제품 원리와 출처',world:'세계 공급망',scenes:'풍경별 제품',map:'생산 거점',orbit:'위성 배출 궤도',process:'제조 공정',help:'구조도 보는 법',fact:'사양',chart:'그래프 읽기',company:'기업별 제품',part:'관련 부품',parts:'전체 부품과 공정'}
  let ctx,dlg,body,head,back,close,serial=0,icon,active,opener,indexPromise
  const stack=()=>history.state?.sagePanels||[]
  const usable=()=>dlg?.isConnected&&!byId('sageBoard').hidden
  const getIndex=()=>indexPromise??=import('./supply/index.js?v=depth1').then(m=>m.default).catch(e=>{indexPromise=null;throw e})
  function restoreFocus(){
    if(opener?.isConnected)opener.focus({preventScroll:true})
    opener=null
  }
  function dismiss(){
    if(dlg?.open)dlg.close()
    active=null
    serial++
    restoreFocus()
  }
  function record(){
    if(!active||!dlg.open)return
    const a=stack().slice()
    if(a.length){
      a[a.length-1]={...active,scroll:body.scrollTop,focus:[...body.querySelectorAll('button,a')].indexOf(document.activeElement)}
      history.replaceState({...history.state,sagePanels:a},'')
    }
  }
  function leave(all=false){
    const n=stack().length
    if(n)history.go(all?-n:-1)
    else dismiss()
  }
  function open(type,id='',key='',slug=''){
    if(!usable()||byId('sageBoard').getAttribute('aria-busy')==='true')return
    record()
    const v={type,id,key,slug,exact:type==='evidence'&&['company','supply','firms'].includes(active?.type)}
    const scope=t=>t==='firms'||t==='supply'
    if(scope(type)&&scope(active?.type))history.replaceState({...history.state,sagePanels:[...stack().slice(0,-1),v]},'')
    else history.pushState({...history.state,sagePanels:[...stack(),v]},'')
    present(v)
  }
  function sync(){
    if(!usable())return
    const v=stack().at(-1)
    if(v)present(v)
    else dismiss()
  }
  addEventListener('popstate',()=>{
    // Hash changes are handled by the router after the corresponding drawing loads.
    if(usable()&&ctx?.hash===location.hash)sync()
  })
  const btn=(type,caption,id='',key='',slug='',cls='sp-row')=>
    `<button type="button" class="${cls}" data-show="${type}" data-target="${esc(id)}" data-partkey="${esc(key)}" data-drawing="${esc(slug)}">${caption}</button>`
  const label=(name,sub='')=>`<span class="sp-label"><strong>${esc(name)}</strong>${sub?`<small>${esc(sub)}</small>`:''}</span>`
  const iconRow=(glyph,text,sub='')=>icon(glyph)+label(text,sub)+icon('chevron-right')
  const go=(slug,key,caption,cls='sp-row')=>`<button type="button" class="${cls}" data-choose="${esc(slug)}" data-partkey="${esc(key)}">${caption}</button>`
  const section=(title,count='')=>`<h3>${esc(title)} <span>${esc(count)}</span></h3>`
  const note=text=>`<p class="sp-note">${esc(text)}</p>`
  const pill=text=>`<span class="sp-pill">${esc(text)}</span>`
  const source=(url,title)=>{
    if(/^https?:\/\//i.test(url))return `<a class="sp-source" target="_blank" rel="noopener noreferrer" href="${esc(url)}">${esc(title)} <span>↗</span><small>새 탭</small></a>`
    const slug=url.match(/^([\w-]+)\.html$/)?.[1]
    return slug?go(slug,'L0',iconRow('cube','근거가 된 구조도')):''
  }
  function choose(slug,key='L0'){
    const k=key==='root'?'L0':key
    if(!slug||!/^[\w-]+$/.test(slug)||!/^L\d+(?:-\d+)?$/.test(k))return
    const same=ctx.slug===slug&&!ctx.memory
    const tree=!!k.includes('-')||ctx.mode==='tree'
    const hash='#sage/'+(slug==='space-starship'?'starship':slug)+'/'+k+(tree?'?view=tree':'')
    if(location.hash===hash)return leave(true)
    record()
    dismiss()
    location.hash=hash
    if(!same||innerWidth<=740)window.scrollTo(0,0)
  }
  const nameOf=(page,key)=>key==='root'?page.title:page.nodes[key]?.name||page.title
  function keysIn(nodes,key){
    return Object.keys(nodes).filter(k=>key==='root'||key===k||k.startsWith(key+'-'))
  }
  function pageOf(s){
    return s===ctx.slug&&ctx.data?Promise.resolve(ctx.data):sageCatalogue.page(s)
  }
  function renderFinder(state,products,companies){
    const companyTab=state.tab==='company',all=Object.keys(products)
    const groups=uniq(all.map(k=>products[k][1])).sort((a,b)=>a.localeCompare(b,'ko'))
    const options=groups.map(g=>`<option ${g===state.sector?'selected':''}>${esc(g)}</option>`).join('')
    body.innerHTML=`<div class="sp-search">
      <label>${icon('search')}<input id="spQuery" type="search" autocomplete="off" placeholder="제품, 부품, 소재, 기업 검색" aria-label="제품, 부품, 소재, 기업 검색" value="${esc(state.q)}"></label>
      <div class="sp-filters"><button data-tab="product" aria-pressed="${!companyTab}">제품</button><button data-tab="company" aria-pressed="${companyTab}">기업</button>
      <select id="spSector" aria-label="산업 고르기"><option value="">전체 산업</option>${options}</select></div>
      <div class="sp-result-count" aria-live="polite"></div></div><div class="sp-results"></div>`
    const query=byId('spQuery'),sector=byId('spSector'),list=body.querySelector('.sp-results')
    function filter(){
      state.q=query.value;state.sector=sector.value
      const q=norm(state.q),byFirm=new Map(),rows=[],ranked=[]
      const tab=state.tab==='company'
      for(const s of all){
        const [t,g,nodes]=products[s]
        if(state.sector&&state.sector!==g)continue
        const names=norm([t,s,g,s==='battery-process'?'배터리 공정 2차전지 공정 전극 코팅 전극 적층 주액 밀봉 활성화 팩 조립':''].join(' '))
        const match=names.includes(q)
        let key='L0',hit=''
        for(const [k,n,m,e] of nodes){
          if(!match&&!hit&&norm([n,...m].join(' ')).includes(q)){key=k;hit=n}
          for(const [i,,role] of e){
            const nm=companies[i][0]
            if(!match&&!hit&&norm(nm+' '+role).includes(q)){key=k;hit=nm+' · '+n}
            if(tab&&(match||norm([nm,companies[i][1],role,n,...m].join(' ')).includes(q))){
              if(!byFirm.has(i))byFirm.set(i,new Set())
              byFirm.get(i).add(s)
            }
          }
        }
        if(tab||(!match&&!hit))continue
        const art=`<img src="assets/sage/supply/thumbs/${s}.webp" alt="" loading="lazy">`
        const priority=!q?0:norm(t).startsWith(q)?0:norm(t).includes(q)?1:match?2:3
        const desc=hit||(s==='semiconductor-hbm'?'반도체 · 전체 패키지':g)
        ranked.push([priority,go(s,key,art+label(t,desc)+icon('chevron-right'),'sp-row sp-drawing')])
      }
      for(const [,row] of ranked.sort((a,b)=>a[0]-b[0]))rows.push(row)
      if(tab)for(const [i,set] of [...byFirm].sort((a,b)=>companies[a[0]][0].localeCompare(companies[b[0]][0],'ko'))){
        rows.push(btn('company',iconRow('factory',companies[i][0],set.size+'개 제품·공정'),i))
      }
      body.querySelector('.sp-result-count').textContent=(tab?'기업·기관 ':'제품·공정 ')+rows.length+(tab?'곳':'개')
      list.innerHTML=rows.join('')||note('일치하는 결과가 없습니다. 검색어나 산업을 바꿔 보세요.')
      body.scrollTop=0
    }
    for(const b of body.querySelectorAll('[data-tab]'))b.onclick=()=>{
      state.tab=b.dataset.tab
      for(const x of body.querySelectorAll('[data-tab]'))x.setAttribute('aria-pressed',String(b===x))
      filter()
    }
    query.oninput=sector.onchange=filter
    query.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();list.querySelector('button')?.click()}}
    filter()
    if(state.type==='search'&&!state.q)query.focus({preventScroll:true})
  }
  function renderEvidence(state,data,products,companies){
    const {page}=data,{nodes}=page,s=data.slug
    const key=state.key||ctx.key,all=state.type==='supply',single=state.type==='evidence'
    const context=all?'root':key
    const rows=(single&&state.exact?[context]:keysIn(nodes,context)).flatMap(k=>nodes[k].edges.map(e=>({k,e}))).filter(r=>!single||r.e.id===state.id)
    const ids=uniq(rows.map(r=>r.e.id))
    const verified=kind=>['분해 확인','계약 확인','공식 확인'].includes(kind)
    let html=''
    if(single){
      head.textContent=companies[state.id][0]
      html+=note('확인 범위는 각 자료에 표시한 제품과 사양에 한정됩니다.')
      for(const {k,e} of rows){
        html+=`<section class="sp-proof">${pill(e.kind)}<h4>${esc(e.role)}</h4><small>${esc(nameOf(page,k))}</small><p>${esc(e.note)}</p>${source(e.url,'근거 원문')}</section>`
        if(k!=='root'&&(k!==ctx.key||ctx.slug!==s))html+=go(s,k,iconRow('layers','이 부품 선택',nameOf(page,k)))
      }
      html+=btn('company',iconRow('grid','이 기업의 다른 제품과 부품'),state.id)
      return html
    }
    html+=`<div class="sp-switch">${btn('firms','선택 부품','',ctx.key,ctx.slug,!all?'sp-active':'')+btn('supply','제품 전체','','root',ctx.slug,all?'sp-active':'')}</div>`
    html+=section(all?page.title:nameOf(page,key),ids.length+'곳 · 근거 '+rows.length+'건')
    html+=note('정비 자료는 부품 구성을 설명합니다. 설계·소재·공정 예시만으로 실제 납품을 확인할 수 없습니다.')
    if(!all&&rows.length&&!nodes[key]?.edges.length)html+=note('이 조립 단위의 제조사는 아직 확인되지 않았습니다. 아래는 하위 부품별 기업 자료입니다.')
    if(all)html+=btn('products',iconRow('search','전체 제품과 기업 찾기'))
    if(!rows.length){
      html+=note('선택한 부품에 연결된 기업 자료가 아직 없습니다.')
      if(!all)html+=btn('supply',iconRow('factory','제품 전체의 관련 기업'))
    }
    let last=''
    const grouped=new Map()
    for(const {k,e} of rows){
      const id=k+'/'+e.id
      if(!grouped.has(id))grouped.set(id,{k,e,references:[]})
      grouped.get(id).references.push(e)
    }
    for(const {k,e,references} of grouped.values()){
      if(k!==last){if(k!==context||all)html+=section(nameOf(page,k));last=k}
      const nm=companies[e.id][0]
      html+=btn('evidence',label(nm,uniq(references.map(r=>r.role)).join(' · '))+pill(references.length>1?'근거 '+references.length+'건':e.kind)+icon('chevron-right'),e.id,k,s,'sp-row'+(references.some(r=>verified(r.kind))?' sp-verified':''))
    }
    return html
  }
  function renderCompany(i,products,companies){
    const links=[]
    for(const [s,[t,,nodes]] of Object.entries(products))for(const [k,n,,es] of nodes){
      const matches=es.filter(e=>e[0]===i)
      if(matches.length)links.push(btn('evidence',label(t+' · '+n,uniq(matches.map(e=>e[2])).join(' · '))+icon('chevron-right'),i,k,s))
    }
    head.textContent=companies[i][0]
    return section('제품·부품별 근거',links.length+'개')+links.join('')
  }
  function renderTopic(type,{page,slug:s},products){
    const {nodes}=page,key=ctx.key,n=nodes[key]||nodes.root
    const activity=keysIn(nodes,key),scope=activity.map(k=>nodes[k])
    const materials=uniq(scope.flatMap(v=>v.materials.map(m=>m.name)))
    const targets=uniq(scope.flatMap(v=>[...v.links,...(v.peers||[]).map(x=>x.slug)])).filter(t=>products[t]&&t!==s)
    const tree=activity.filter(k=>k!==key)
    const partRow=k=>go(s,k,iconRow('layers',nodes[k].name,nodes[k].spec))
    const at=ctx.part
    const summary=()=>`<div class="sp-proof"><h4>${esc(n.name)}</h4><p>${esc(n.spec||'')}</p></div>`
    let html=''
    if(type==='detail'){
      html+=summary()
      if(at.note&&at.note!==n.spec&&at.note!==esc(n.spec))html+=`<p>${at.note}</p>`
      html+=btn('firms',iconRow('factory','관련 기업과 근거'))+btn('materials',iconRow('box','구성 소재',materials.slice(0,3).join(' · ')))
      if(tree.length)html+=section('세부 부품',tree.length)+tree.map(partRow).join('')
      return html+btn('learn',iconRow('note','제품 자료와 출처'))
    }
    if(type==='parts'){
      const groups=Object.keys(nodes).filter(k=>k!=='root'&&!k.includes('-'))
      for(const k of groups){
        const children=keysIn(nodes,k).filter(t=>t!==k)
        if(children.length)html+=section(nameOf(page,k),children.length+'개')+children.map(partRow).join('')
        else html+=partRow(k)
      }
      return html
    }
    if(type==='part'){
      const group=key.split('-')[0],siblings=Object.keys(nodes).filter(k=>k.startsWith(group+'-'))
      const list=siblings.length?siblings:Object.keys(nodes).filter(k=>k!=='root'&&!k.includes('-'))
      return section(nameOf(page,group),list.length+'개')+list.map(partRow).join('')
    }
    if(type==='materials'){
      if(!materials.length)html+=note('도면에서 소재를 특정하지 않았습니다.')
      for(const m of materials){
        const group=activity.filter(k=>nodes[k].materials.some(t=>t.name===m))
        const examples=uniq(group.flatMap(k=>nodes[k].materials.filter(t=>t.name===m&&t.quote).map(t=>t.quote)))
        html+=section(m)+examples.map(q=>note(q)).join('')
        html+=group.filter(k=>k!==key).map(partRow).join('')
      }
      return html+btn('firms',iconRow('factory','관련 기업과 근거'))
    }
    if(type==='relations'){
      const group=key.split('-')[0]
      html+=`<div class="sp-path"><span>${esc(page.title)}</span><i></i><span>${esc(nameOf(page,group))}</span>${key!==group?'<i></i><b>'+esc(n.name)+'</b>':''}</div>`
      html+=btn('firms',iconRow('factory','관련 기업과 근거',uniq(scope.flatMap(v=>v.edges.map(e=>e.id))).length+'곳'))
      html+=btn('materials',iconRow('box','구성 소재',materials.slice(0,3).join(' · ')||'소재 미기재'))
      const other=targets.length?targets:uniq(Object.values(nodes).flatMap(v=>v.links)).filter(t=>products[t]&&t!==s)
      if(other.length){
        html+=section(targets.length?'이어지는 구조도':'이 제품과 연결된 구조도')
        for(const t of other){
          const peer=scope.flatMap(v=>v.peers||[]).find(x=>x.slug===t)
          html+=go(t,peer?.key||'L0',iconRow('cube',products[t][0],peer?'유사 부품':'관련 구조도'))
        }
      }
      if(tree.length)html+=section('세부 부품')+tree.map(partRow).join('')
      return html+btn('scenes',iconRow('grid','풍경별 제품'))
    }
    if(type==='map'||type==='orbit'){
      const rocket=type==='orbit'
      html+=`<img class="sp-map" src="assets/sage/${rocket?'orbit.jpg':'fabs.svg'}" alt="${rocket?'위성 배출 궤도':'이천, 평택, 청주 생산 거점'}">`
      html+=note(rocket?'우주선의 화물칸에서 위성을 한 기씩 내보냅니다.':'HBM 생산 거점으로 이천, 평택, 청주를 표시했습니다.')
      if(rocket)html+=go('space-starship','L6-1',iconRow('layers','위성 배출기'))+go('space-sat','L0',iconRow('cube','위성 구조도'))
      return html+btn('world',iconRow('globe','세계 공급망'))+btn('learn',iconRow('note','제품 자료와 출처'))
    }
    if(type==='process'){
      const steps=[['semiconductor-cleanroom','웨이퍼 가공','청정 환경에서 회로를 만듭니다.'],['ai-bump','범프 형성','칩을 연결할 돌기를 만듭니다.'],['ai-bonder','적층과 접합','메모리 칩을 정렬해 열과 압력으로 붙입니다.'],['semiconductor-cowos','패키징','여러 칩을 하나의 패키지에 조립합니다.']]
      return steps.filter(([t])=>products[t]).map(([t,title,note])=>go(t,'L0',iconRow('layers',title,note))).join('')+btn('learn',iconRow('note','참고 자료'))
    }
    const intro=typeof objects!=='undefined'?objects.get(s)?.s:''
    html+=section(page.title)+note(page.model||page.sector)
    if(intro)html+=`<p>${esc(intro)}</p>`
    html+=section('구성 살펴보기')+Object.keys(nodes).filter(k=>k!=='root'&&!k.includes('-')).map(partRow).join('')
    const refs=page.refs.filter(r=>Array.isArray(r)&&/^https?:\/\//.test(r[1]))
    if(refs.length)html+=section('참고 자료',refs.length+'건')+refs.map(([t,u])=>source(u,t)).join('')
    return html
  }
  async function present(v){
    const seq=++serial
    active=v
    if(!dlg.open){
      opener=document.activeElement
      dlg.showModal()
    }
    const {type}=v
    head.textContent=titles[type]||'제품 정보'
    back.hidden=stack().length<2
    body.scrollTop=0
    close.focus({preventScroll:true})
    body.innerHTML='<p role="status">자료 불러오는 중…</p>'
    const crumb=byId('sgCrumb')
    const scope={world:'품목별 교역 · 2024–2025',scenes:'산업별 풍경',products:'WhatsMadeOf · 전체 구조도',search:'WhatsMadeOf · 전체 구조도',company:'기업별 제품과 부품',fact:ctx.title,chart:ctx.title}
    crumb.textContent=scope[type]||ctx.title+'  ›  '+ctx.part.name
    try{
      if(['help','fact','chart'].includes(type)){
        const [caption,html]=ctx.explain(type,v.id)
        head.textContent=caption
        const action=type!=='fact'?'':caption==='관련 기업'?btn('supply',iconRow('factory','제품 전체의 기업과 근거')):
          ['세부 부품','조립 단위','제조 순서','공정별 근거'].includes(caption)?btn('parts',iconRow('layers',ctx.slug==='battery-process'?'전체 공정 보기':'전체 부품 보기')):''
        body.innerHTML=html+action+btn('learn',iconRow('note','제품 자료와 출처'))
      }else{
        const {products,companies}=await getIndex()
        if(seq!==serial)return
        if(type==='products'||type==='search')renderFinder(v,products,companies)
        else if(type==='company')body.innerHTML=renderCompany(v.id,products,companies)
        else if(type==='world'||type==='scenes'){
          const mod=await import('./places.js?v=atlas1')
          if(seq!==serial)return
          const host=document.createElement('div')
          body.replaceChildren(host)
          if(type==='world')body.insertAdjacentHTML('afterbegin',note('품목 전체의 교역 통계입니다. 선택한 제품이나 부품의 납품 실적과는 별개입니다.'))
          await mod.places(host,type,{slug:ctx.slug,open,choose,products,icon,state:v})
        }else{
          const data=await pageOf(v.slug||ctx.slug)
          if(seq!==serial)return
          crumb.textContent=data.page.title+'  ›  '+((v.key||ctx.key)==='root'||['supply','parts','learn'].includes(type)?'제품 전체':nameOf(data.page,v.key||ctx.key))
          body.innerHTML=['firms','supply','evidence'].includes(type)?renderEvidence(v,data,products,companies):renderTopic(type,data,products)
        }
      }
      if(seq!==serial)return
      if(v.focus>=0)body.querySelectorAll('button,a')[v.focus]?.focus({preventScroll:true})
      body.scrollTop=v.scroll||0
    }catch(e){
      if(seq!==serial)return
      console.error(e)
      body.innerHTML='<p>자료를 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.</p><button class="sp-row">다시 시도</button>'
      body.querySelector('button').onclick=()=>present(v)
    }
  }
  function bind(glyph){
    icon=glyph
    dlg=byId('sgDialog')
    body=byId('sgDialogText')
    head=byId('sgDialogTitle')
    back=byId('sgPanelBack')
    close=byId('sgClose')
    dlg.oncancel=e=>{e.preventDefault();leave()}
    back.onclick=()=>leave()
    close.onclick=()=>leave(true)
    dlg.onclick=e=>{
      if(e.target===dlg){
        const r=dlg.getBoundingClientRect()
        if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)leave(true)
      }
    }
    byId('sageBoard').onclick=e=>{
      const b=e.target.closest('[data-show],[data-choose]')
      if(!b)return
      e.preventDefault()
      const {show,target,partkey,drawing,choose:dest}=b.dataset
      if(b.classList.contains('sp-active'))return
      if(dest)choose(dest,partkey)
      else open(show,target,partkey,drawing)
    }
  }
  function select(context){
    ctx={...context,hash:location.hash}
    sync()
  }
  document.addEventListener('keydown',e=>{
    if(!usable()||e.isComposing||e.metaKey||e.altKey||e.ctrlKey||e.target.closest('input,textarea,select'))return
    if(e.key==='/'&&!dlg.open){
      e.preventDefault()
      e.stopImmediatePropagation()
      open('search')
    }
  },true)
  return {bind,open,select,dismiss,mode(mode){ctx.mode=mode;ctx.hash=location.hash}}
})()
