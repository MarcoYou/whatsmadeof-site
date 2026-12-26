'use strict'
const sageBoardView = (() => {
  const el=id=>document.getElementById(id)
  const root=el('sageBoard')
  const icon=name=>`<i aria-hidden="true" class="sg-icon" style="--glyph:var(--icon-${name})"></i>`
  const arrow=`<span class="sg-ne">${icon('arrow-right')}</span>`
  const tip=(text,why=text)=>`aria-label="${text}" title="${text}" data-tip="${text}" data-why="${why}"`
  const tool=(id,glyph,label,why)=>`<button class="sg-tool" id="${id}" ${tip(label,why)}>${icon(glyph)}</button>`
  const navItem=(href,glyph,label)=>`<a class="sg-tool" href="${href}" ${tip(label)}>${icon(glyph)}</a>`
  const heading=(glyph,text)=>`<h2>${icon(glyph)}${text}</h2>`
  const logo=`<svg width="31" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
    <path d="M17 1 33 9.5 17 18 1 9.5Z" fill="var(--live)"/>
    <path d="M1 13 17 21.5 33 13V18L17 26.5 1 18ZM1 21 17 29.5 33 21V26L17 34 1 26Z" fill="currentColor"/></svg>`
  // HBM uses workspace.js part IDs. A die number only changes the layer
  // highlighted here, while downstream process and supply views use 'die'.
  const memory=[
    {id:'die',stage:'메모리 적층',name:'DRAM 다이',eng:'DRAM die',material:'실리콘',element:'Si',role:'데이터 저장',
      note:'한 장에 3GB씩 저장하는 메모리 칩을 8장 쌓아 24GB를 만듭니다.',
      children:Array.from({length:8},(_,i)=>({
        id:'die-'+(8-i),name:`DRAM 다이 ${8-i}단`,eng:'D'+(8-i),material:'실리콘',role:'데이터 저장',
        note:`베이스 다이 위에 쌓은 메모리 칩 중 아래에서 ${['여덟','일곱','여섯','다섯','네','세','두','첫'][i]} 번째 층입니다. 한 층에 3GB를 저장합니다.`
      }))},
    {id:'tsv',stage:'층간 연결',name:'관통 전극',eng:'TSV',material:'구리',element:'Cu',role:'신호와 전력 전달',
      note:'실리콘을 뚫고 구리로 채운 통로입니다. 위아래 칩 사이에 신호와 전력을 전달합니다.'},
    {id:'bump',stage:'층간 연결',name:'마이크로범프',eng:'Microbump',material:'주석계 솔더',element:'Sn',role:'층간 접합',
      note:'다이 사이의 작은 금속 돌기입니다. 맞닿은 전극을 붙여 전기가 통하게 합니다.'},
    {id:'base',stage:'외부 회로 연결',name:'베이스 다이',eng:'Base die',material:'실리콘',element:'Si',role:'외부 회로 연결',
      note:'맨 아래에서 여덟 장의 메모리 칩과 외부 회로 사이로 신호를 전달합니다.'}
  ]
  // B200 configuration (data/compare/hbm.json) and Starship V3 (space-starship.html).
  const memoryFacts=[
    ['layers','DRAM 적층','8','단','데이터를 저장하는 DRAM 다이 8장을 쌓습니다. 신호를 주고받는 맨 아래 베이스 다이는 이 숫자에서 뺍니다.'],
    ['chip','스택당 용량','24','GB','B200 가속기의 물리 메모리 192GB를 HBM 스택 8개로 나눈 값입니다. 실제로 쓸 수 있는 용량은 더 작습니다.'],
    ['flow','데이터 폭','1,024','bit','스택 하나가 한 번에 1,024비트를 보낼 수 있습니다. 데이터가 나란히 지나는 길의 수를 뜻합니다.'],
    ['gauge','스택당 대역폭','1','TB/s','DGX B200의 전체 대역폭 64TB/s를 GPU 8개로 나눈 뒤 GPU당 HBM 8개로 한 번 더 나눈 값입니다.']
  ]
  const rocketFacts=[
    ['layers','전체 높이','124','m','1단 부스터와 2단 우주선을 발사할 때처럼 쌓은 높이입니다. 분해도 가운데 쌓인 그림은 좌우 그림의 절반 크기입니다.'],
    ['cube','동체 지름','9','m','스타십 V3의 원통형 동체 지름입니다. 바깥으로 펼쳐진 날개는 제외합니다.'],
    ['gauge','이륙 추력','8,240','tf','이륙할 때 1단 부스터의 랩터 3 엔진 33기가 함께 내는 힘입니다.'],
    ['bolt','랩터 3 엔진','39','기','1단 부스터에 33기, 2단 우주선에 6기가 달려 있습니다.']
  ]
  let custom=null,request,model,panel,rocket,parts,main,part,mode,toastTimer,artPromise
  const family=()=>main.children||[]
  function path(id){
    return '#sage/'+(custom?custom.slug+'/':rocket?'starship/':'')+id+(mode==='tree'?'?view=tree':'')
  }
  function go(id){
    if(path(id)!==location.hash)location.hash=path(id)
  }
  function changeMode(next){
    mode=next
    panel.setMode(mode)
    history.replaceState(history.state,'',path(part.id))
  }
  function step(n){
    const items=part===main?parts:family()
    const i=items.indexOf(part)
    go(items[(i+n+items.length)%items.length].id)
  }
  function explain(title,html){
    el('sgDialogTitle').textContent=title
    el('sgDialogText').innerHTML=html
    el('sgDialog').showModal()
  }
  function theme(){
    const dark=document.documentElement.dataset.theme==='dark'
    el('sgDark').setAttribute('aria-pressed',String(dark))
    el('sgLight').setAttribute('aria-pressed',String(!dark))
  }
  async function share(){
    try{
      await navigator.clipboard.writeText(location.href)
      el('sgToast').textContent='부품 링크를 복사했습니다'
      el('sgToast').hidden=false
      clearTimeout(toastTimer)
      toastTimer=setTimeout(()=>{el('sgToast').hidden=true},1800)
    }catch{
      explain('현재 부품 링크','<input aria-label="현재 부품 링크" readonly>')
      const input=el('sgDialog').querySelector('input')
      input.value=location.href
      input.select()
    }
  }
  document.addEventListener('keydown',e=>{
    if(root.hidden||!model||e.key!=='/'||e.metaKey||e.ctrlKey||e.altKey||document.querySelector('dialog[open]'))return
    e.preventDefault()
    el('sgSearch').click()
  })
  function build(isRocket,data=null) {
    model?.destroy?.()
    custom=data
    rocket=isRocket
    const layered=rocket||!!custom
    parts=custom?custom.parts:rocket?sageRocketParts:memory
    const facts=custom?custom.facts:rocket?rocketFacts:memoryFacts
    const name=custom?custom.title:rocket?'스타십 V3':'HBM3E 8단'
    const chart=custom?custom.chart:rocket?'단별 추진제 질량':'스택당 대역폭'
    const unit=custom?'곳':rocket?'t':'TB/s'
    const bars=custom?custom.bars:rocket?[['1단 부스터','Super Heavy',3650],['2단 우주선','Starship',1600]]:
      [['HBM3','RNGD',0.75],['HBM3E','B200',1],['HBM4','Rubin',2.4]]
    const max=Math.max(1,...bars.map(r=>r[2]))
    root.dataset.slug=custom?.slug||''
    root.dataset.product=custom?'catalogue':rocket?'starship':'hbm'
    root.setAttribute('aria-label',name+' 구조 탐색')
    root.innerHTML=`
      <header class="sg-head">
        <a class="sg-logo" href="#sage/starship">${logo}WhatsMadeOf</a>
        <button id="sgSearch" ${tip('구조도 검색','다른 제품과 부품, 소재를 찾습니다.')}>${icon('search')}<span>제품, 부품, 소재 검색</span><kbd>/</kbd></button>
        <div class="sg-actions">
          <a class="sg-tool sg-spark-link" href="supply.html" ${tip('공급망 지도','전체 제품과 부품에서 관련 기업을 찾습니다.')}> ${icon('chip')}<span>공급망 지도</span></a>
          <div class="sg-theme">${tool('sgLight','sun','라이트 모드')}${tool('sgDark','moon','다크 모드')}</div>
          ${tool('sgShare','link','현재 부품 링크 복사')}${tool('sgInfo','info','구조도 보는 법')}
        </div>
      </header>
      <nav class="sg-rail" aria-label="사이트 탐색">
        <a class="sg-tool sg-current" href="${custom?path('L0'):rocket?'#sage/starship':'#sage'}" aria-current="page" ${tip(name+' 개요')}>${icon('home-on')}</a>
        ${navItem('#ai','grid','제품 목록')}
        ${rocket?navItem('#sage','chip','HBM3E 구조 탐색'):navItem('#sage/starship','rocket','스타십 구조 탐색')}
        <a class="sg-tool sg-spark-small" href="supply.html" ${tip('공급망 지도','제품과 부품별 기업을 살펴봅니다.')}><strong>공급망</strong></a>
        ${navItem('#globe','globe','세계 공급망')}${navItem('#learn','note','제품 원리')}
        ${navItem('#scene/campus','arrow-left','풍경뷰로 돌아가기')}
      </nav>
      <h1>${custom?custom.head:rocket?'<span>Starship</span><i></i>V3<strong>스페이스X 스타십</strong>':'<span>HBM3E</span><i></i>8단<strong>고대역폭 메모리</strong>'}</h1>
      <section class="sg-facts" aria-label="${layered?name:'B200에 탑재된 HBM3E 스택 한 개'} 기준">
        ${facts.map(([glyph,label,num,u],i)=>`
          <button data-fact="${i}" class="sg-panel" data-tip="${label} 상세 정보" data-why="수치의 기준을 확인합니다.">
            <span class="sg-fact-top">${icon(glyph)}${arrow}</span>
            <span>${label}</span><b>${num}<small>${u}</small></b>
          </button>`).join('')}
      </section>
      <section class="sg-panel sg-detail">
        <div class="sg-line">${heading('flow',custom?.stages?'공정 정보':'부품 정보')}${layered?
          `<button id="sgMore" ${tip('부품 정보 크게 보기')}>${arrow}</button>`:
          `<a id="sgMore" ${tip('선택한 부품 자세히 보기')}>${arrow}</a>`}</div>
        <div id="sgDetail" aria-live="polite"></div>
        <div class="sg-jump">${layered?
          `<button id="sgRelated">${icon('layers')}관련 부품${icon('chevron-right')}</button>
           <button id="sgMaterials">${icon('box')}구성 소재${icon('chevron-right')}</button>`:
          `<a id="sgProcess">${icon('factory')}제조 공정${icon('chevron-right')}</a>
           <a id="sgRaw">${icon('globe')}원료 공급망${icon('chevron-right')}</a>`}
        </div>
      </section>
      <section class="sg-stage" aria-label="${name} 구조 모형">
        <div class="sg-line">
          ${heading('cube',custom?custom.stages?'제조 공정':'제품 구조':rocket?'발사체 구조':'메모리 구조')}
          <a class="sg-tool sg-industry" href="#industry" ${tip('산업 연결 지도','소재에서 부품, 제품, 설비까지 연결을 따라갑니다.')}><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="5" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8 10.5 7.3-4M8 13.5l7.3 4"/></svg><span>연결 지도</span></a>
          <a id="sgChainLink" class="sg-tool" data-tip="선택한 부품의 공급망" data-why="부품에 연결된 기업과 근거를 확인합니다.">관련 기업</a>
          <button id="sgSplit" class="sg-tool" aria-pressed="${layered}" data-tip="분해 또는 조립" data-why="부품이 맞닿는 곳을 확인합니다.">${icon('layers')}<span>${custom?.stages?'한 단계씩':layered?'조립 보기':'분해 보기'}</span></button>
        </div>
        <div class="sg-viewport">
          ${custom?'<div id="sgModel" role="group" tabindex="0" aria-label="구조도. 드래그와 방향키로 이동하고 더하기와 빼기 키로 확대하거나 축소합니다."></div>':rocket?'<div id="sgModel" tabindex="0" aria-label="스타십 V3 발사체 구조도"></div>':
          '<canvas id="sgModel" tabindex="0" role="img" aria-label="HBM3E 8단 구조 개념도. 드래그나 방향키로 회전하고 더하기와 빼기 키로 확대 또는 축소하세요."></canvas>'}
        </div>
        <div class="sg-controls">
          ${tool('sgMinus','minus','축소')}${tool('sgPlus','plus','확대')}
          <button id="sgReset" class="sg-tool" ${tip('시점 초기화')}>${icon('reset')}초기화</button>
          ${tool('sgPrev','chevron-left','이전 부품')}${tool('sgNext','chevron-right','다음 부품')}
        </div>
      </section>
      <section class="sg-bottom">
        <button class="sg-panel sg-chart" id="sgChart" data-tip="${chart} 계산 기준">
          <span class="sg-line"><b>${icon('bars')}${chart}</b><small>${unit}</small></span>
          <span class="sg-bars">${bars.map(([label,sub,n])=>`
            <span class="sg-col" aria-label="${label} ${sub} ${n} ${unit}">
              <span class="sg-bar" style="--percent:${100*n/max}%"><b>${n.toLocaleString('ko-KR')}</b></span><span>${label}</span><small>${sub}</small>
            </span>`).join('')}</span>
        </button>
        ${custom?custom.bottom(icon,heading,arrow):`<a href="${rocket?'#scene/orbit':'chip.html#hbm/country/IC?part=all'}" class="sg-panel sg-map">
          <div class="sg-line">${heading('pin',rocket?'위성 배출 궤도':'국내 생산 거점')}${arrow}</div>
          ${rocket?'<img src="assets/sage/orbit.jpg" alt="궤도에 위성을 내보내는 스타십">':'<img src="assets/sage/fabs.svg" alt="반도체 생산 거점 이천, 평택, 청주">'}
        </a>`}
      </section>
      <section class="sg-panel sg-tray" aria-label="구성 부품"></section>
      <dialog id="sgDialog" aria-labelledby="sgDialogTitle">
        <div class="sg-line"><h2 id="sgDialogTitle"></h2>${tool('sgClose','close','닫기')}</div>
        <div id="sgDialogText"></div>
      </dialog>
      <output id="sgToast" hidden></output>`

    panel=sagePartsView(root.querySelector('.sg-tray'),parts,icon,go,changeMode)
    if(custom){
      if(!custom.stages)root.querySelector('.sg-industry').href='#industry/page/'+custom.slug
      model=custom.create(el('sgModel'),panel.slots,el('sgDetail'),go)
    }else if(rocket){
      model=sageRocket.create(el('sgModel'),panel.slots,el('sgDetail'),go)
    }else{
      const canvases=panel.slots.map(node=>node.appendChild(document.createElement('canvas')))
      model=sageStack.create(el('sgModel'),canvases,el('sgDetail'))
    }
    const on=(id,fn)=>{el(id).onclick=fn}
    const dialog=el('sgDialog')
    on('sgClose',()=>dialog.close())
    dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
    on('sgInfo',()=>explain('구조도 보는 법',`
      <p>구성 부품에서 계층 목록을 선택하세요. 화살표로 묶음을 펼치고 이름을 누르면 그림과 설명이 바뀝니다.</p>
      <p>목록에서는 위아래 방향키로 이동하고 좌우 방향키로 접거나 펼칩니다. Enter 키로 부품을 선택합니다.</p>
      ${custom?`<p>마우스나 손가락으로 도면을 옮기고 더하기와 빼기 버튼으로 확대하거나 축소하세요. 관련 기업에서 출처와 해당 회사의 역할을 확인할 수 있습니다.</p>
       <a href="${custom.slug}.html">원본 도면과 참고 자료 보기 ${icon('arrow-right')}</a>`:rocket?'<p>스타십 V3 분해도에서 중앙의 발사체는 절반 크기입니다. 따로 표시한 랩터 엔진은 3.4배로 키웠습니다. 주황색은 강조 표시입니다.</p>':
      `<p>모형을 드래그하거나 방향키로 돌려 보세요. 접점 수를 줄이고 층간 간격과 두께를 과장한 개념도입니다.</p>
       <a href="semiconductor-hbm.html#learn">HBM 작동 원리 보기 ${icon('arrow-right')}</a>`}`))
    root.querySelectorAll('[data-fact]').forEach(button=>{
      const [,label,num,u,note]=facts[button.dataset.fact]
      button.onclick=()=>explain(label,`<b>${num} ${u}</b><p>${note}</p>${layered?'':`<a href="compare.html#hbm">사양과 출처 보기 ${icon('arrow-right')}</a>`}`)
    })
    on('sgChart',()=>explain(chart,custom?
      `<p>선택한 제품 전체에서 기업을 역할별로 한 번씩 셉니다. 여러 역할을 맡은 기업은 각 항목에 포함됩니다. 공개된 동종 부품과 소재의 예시도 포함해 실제 납품사 수와 다릅니다.</p>
       <a href="supply.html?product=${custom.slug}">부품별 기업 목록 ${icon('arrow-right')}</a>`:rocket?
      '<b>5,250 t</b><p>1단 부스터 3,650 t과 2단 우주선 1,600 t의 합계입니다. 두 단 모두 액체산소와 액체메탄을 사용합니다.</p>':
      `<p>가속기 한 개의 메모리 대역폭을 HBM 스택 수로 나눈 값입니다. 제품 구성에 따라 달라집니다.</p>
       <p>RNGD 　1.5 TB/s ÷ 2 = 0.75 TB/s<br>B200 　 8 TB/s ÷ 8 = 1 TB/s<br>Rubin 　19.2 TB/s ÷ 8 = 2.4 TB/s</p>
       <a href="semiconductor-npu-card.html#learn">RNGD 작동 원리 ${icon('arrow-right')}</a>
       <a href="compare.html#hbm">B200과 Rubin 비교 ${icon('arrow-right')}</a>`))
    if(layered){
      on('sgRelated',()=>{
        changeMode('tree')
        if(family().length)panel.open(main.id)
        if(matchMedia('(max-width:900px)').matches)root.querySelector('.sg-tray').scrollIntoView({block:'center'})
      })
      on('sgMore',()=>explain(part.name,custom?custom.roleInfo(part):`<p>${part.note}</p><p>${part.material} · ${part.role}</p>${related([main,...family()])}`))
      on('sgMaterials',()=>explain((custom?part:main).name+' 소재',custom?'<p>'+(part.mats.join(' · ')||'도면에 별도 소재 정보가 없습니다.')+'</p>'+related(part.children||[],true):related(family(),true)))
    }
    function related(list,materials=false){
      return `<div class="sg-related">${list.map(p=>`<a href="${path(p.id)}" ${p===part?'aria-current="true"':''}>${p.name}<span>${materials?p.material:icon('chevron-right')}</span></a>`).join('')}</div>`
    }
    el('sgDialogText').onclick=e=>{if(e.target.closest('a'))dialog.close()}
    on('sgSearch',()=>el('openSearch').click())
    on('sgShare',share)
    for(const type of ['Light','Dark']){
      on('sg'+type,()=>{
        if(document.documentElement.dataset.theme!==type.toLowerCase())el('themeSwitch').click()
        theme()
      })
    }
    on('sgPrev',()=>step(-1))
    on('sgNext',()=>step(1))
    on('sgPlus',()=>model.zoom(1.18))
    on('sgMinus',()=>model.zoom(1/1.18))
    on('sgReset',model.reset)
    on('sgSplit',()=>{
      const btn=el('sgSplit')
      const expanded=btn.getAttribute('aria-pressed')!=='true'
      btn.setAttribute('aria-pressed',String(expanded))
      btn.querySelector('span').textContent=custom?.stages?(expanded?'한 단계씩':'전체 공정'):expanded?'조립 보기':'분해 보기'
      model.separate(expanded)
    })
  }
  function loadArt(){
    if(typeof sageRocket!=='undefined')return Promise.resolve()
    if(!artPromise)artPromise=new Promise((resolve,reject)=>{
      const s=document.createElement('script')
      s.src='assets/sage/rocket.js'
      s.onload=resolve
      s.onerror=()=>{artPromise=null;s.remove();reject(new Error('스타십 그림을 불러오지 못했습니다.'))}
      document.head.append(s)
    })
    return artPromise
  }
  async function show(){
    const hash=location.hash
    const [route,query]=hash.split('?')
    const [,raw,sub]=route.split('/')
    const key=sageCatalogue.key(raw)
    request?.abort()
    const catalogue=/^[a-z0-9]+-[a-z0-9-]+$/.test(key)&&!/^die-/.test(key)
    if(catalogue&&(!model||custom?.slug!==key)){
      model?.destroy?.()
      model=null
      custom=null
      request=new AbortController()
      const {signal}=request
      root.dataset.slug=''
      root.innerHTML='<p class="sg-loading" role="status">구조도 불러오는 중…</p>'
      try{
        const data=await sageCatalogue.load(key,signal)
        if(signal.aborted||root.hidden||location.hash!==hash)return
        build(false,data)
      }catch(error){
        if(!signal.aborted&&location.hash===hash){
          console.error(error)
          root.innerHTML='<div class="sg-loading"><p>구조도를 불러오지 못했습니다.</p><button id="sgRetry">다시 시도</button> · <a href="#ai">제품 목록</a></div>'
          el('sgRetry').onclick=show
        }
        return
      }
    }
    const isRocket=key==='starship'
    if(isRocket && typeof sageRocket==='undefined'){
      model?.destroy?.()
      model=null
      root.innerHTML='<p class="sg-loading" role="status">스타십 구조도 불러오는 중…</p>'
      try{await loadArt()}catch(error){
        if(location.hash===hash){
          root.innerHTML='<div class="sg-loading"><p>스타십 그림을 불러오지 못했습니다.</p><button id="sgRetry">다시 시도</button> · <a href="#sage">HBM3E 보기</a></div>'
          el('sgRetry').onclick=show
        }
        return
      }
      if(root.hidden||location.hash!==hash)return
    }
    if(!catalogue&&(!model||custom||rocket!==isRocket))build(isRocket)
    document.title=(custom?.title||(rocket?'스타십 V3':'HBM3E 8단'))+' · WhatsMadeOf'
    if(el('sgDialog').open)el('sgDialog').close()
    theme()
    mode=new URLSearchParams(query).get('view')==='tree'?'tree':'preview'
    const id=rocket||custom?sub:key
    main=parts.find(p=>p.id===id||p.children?.some(c=>c.id===id))||parts[0]
    part=family().find(p=>p.id===id)||main
    const nodeKey=rocket||custom?part.id:part.id.startsWith('die-')?'L4-'+(Number(part.id.slice(4))-1):({die:'L4',base:'L3',tsv:'L3-1',bump:'L3-0'})[part.id]
    el('sgChainLink').href=(custom?custom.slug:rocket?'space-starship':'semiconductor-hbm')+'.html?chain='+(nodeKey||'root')
    panel.select(main,part,mode)
    if(custom){
      el('sgDetail').innerHTML=custom.detail(part)
      model.select(part.id)
      return
    }
    el('sgDetail').innerHTML=`
      <div class="sg-name"><b>${part.name}</b><span>${part.eng||main.name}</span></div>
      <div class="sg-sample">${rocket?'':'<canvas aria-hidden="true"></canvas>'}</div>
      <p>${part.note}</p>
      <dl><dt>주요 소재</dt><dd>${part.material}${rocket?'':' · '+main.element}</dd><dt>역할</dt><dd>${part.role}</dd></dl>`
    if(!rocket){
      el('sgMore').href='chip.html#hbm/product/IC?detail=1&part='+main.id
      el('sgProcess').href='chip.html#hbm/product/IC?view=process&part='+main.id
      el('sgRaw').href='chip.html#hbm/raw/IC?part='+main.id+'&reporter=KR'
    }
    model.select(part.id,el('sgDetail').querySelector(rocket?'.sg-sample':'canvas'))
  }
  return {show}
})()
