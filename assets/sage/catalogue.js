'use strict'
// The catalogue uses the very same layered projections and keys as the full diagrams.
const sageCatalogue=(()=>{
  const base='assets/sage/', ns='http://www.w3.org/2000/svg'
  const memoryArt=new Set([
    'ai-dgx-spark','semiconductor-socamm','semiconductor-ddr5-rdimm','ai-enterprise-ssd',
    'semiconductor-nvme-ssd','semiconductor-cowos','semiconductor-hbm','semiconductor-hbm4',
    'semiconductor-npu-card','ai-nand','ai-socket','ai-pcb'
  ])
  const revised=new Set(['automotive-tesla-model-y','automotive-tesla-model-s','lng-invar','lng-sus304l','ai-dgx-spark','ai-bonder','ai-switchgear','ai-ccl','ai-cdu','ai-bbu','ai-enterprise-ssd','ai-server','ai-storage','ai-switch','ai-psu','renewable-inverter','automotive-pack','port-container'])
  const vessels=new Set(['lng-carrier','lng-membrane','port-ship'])
  const updated=new Map([['space-starlink','study1'],['space-starship','depth2'],['ai-mac-studio','m5'],
    ['ai-dgx-spark','depth1'],['automotive-tesla-model-y','depth2'],['automotive-hyundai-ioniq5','car1'],['lng-samsung-174k','ship1'],['automotive-tesla-model-s','depth2'],
    ['battery-ncm-pouch','closed1'],['battery-lfp-pouch','closed1'],['ai-mlcc','closed1']])
  const artVersion=slug=>updated.get(slug)??(vessels.has(slug)?'study1':revised.has(slug)?'layers3':memoryArt.has(slug)?'chips1':'native1')
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
  const group=id=>id.split('-')[0]
  const includes=(id,key)=>key===id||group(key)===id
  const unique=arr=>[...new Set(arr)]
  const clamp=(v,a,b)=>Math.min(Math.max(v,a),b)
  const shortened=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s
  const aliases={'lng-carrier':'lng-samsung-174k','lng-membrane':'lng-samsung-174k',starlink:'space-starlink',models:'automotive-tesla-model-y','model-s':'automotive-tesla-model-y','tesla-model-s':'automotive-tesla-model-y','automotive-tesla-model-s':'automotive-tesla-model-y','tesla':'automotive-tesla-model-y','model-y':'automotive-tesla-model-y','tesla-model-y':'automotive-tesla-model-y','modely':'automotive-tesla-model-y','dgx-spark':'ai-dgx-spark','hbm4':'semiconductor-hbm4','space-starship':'starship'}
  const key=k=>Object.hasOwn(aliases,k)?aliases[k]:k
  const process='battery-process'
  const headlines={
    'lng-samsung-174k':['삼성중공업','LNG 운반선','Samsung Heavy Industries','LEKHRAIB'],
    'automotive-hyundai-ioniq5':['현대','아이오닉 5','Hyundai IONIQ 5'],
    'automotive-tesla-model-s':['Tesla','S','테슬라 모델 S'],
    'automotive-tesla-model-y':['Tesla','Y','테슬라 모델 Y'],
    'ai-mac-studio':['Mac Studio','애플','Apple','M5 Max','Mac17,14'],
    'ai-dgx-spark':['DGX','Spark','엔비디아 GB10'],
    'semiconductor-hbm4':['HBM4','12단','고대역폭 메모리'],
    'semiconductor-hbm':['HBM3E','8단','고대역폭 메모리 · 전체 패키지'],
    'semiconductor-cowos':['B200','GPU','AI 가속기 패키지'],
    'semiconductor-npu-card':['RNGD','NPU','퓨리오사AI 가속기 카드'],
    'battery-process':['Cell','Pack','배터리 제조 공정'],
    'battery-lfp-ess':['LFP','ESS','컨테이너형 저장장치']
  }
  const spec={
    'automotive-tesla-model-s':[
      ['layers','구동 바퀴','4','개','앞뒤 차축에 모터가 연결된 사륜구동입니다.'],
      ['bolt','구동 모터','2','개','2024년형 모델 S 듀얼 모터 사륜구동을 기준으로 합니다. 플래드의 모터 구성은 다릅니다.']
    ],
    'space-starship':[['layers','전체 높이',124,'m','부스터와 우주선을 발사 상태로 쌓은 높이입니다.'],['bolt','랩터 3 엔진',39,'기','부스터 33기와 우주선 6기의 합계입니다.']],
    'automotive-tesla-model-y':[
      ['layers','배터리 셀','4,416','개','모델 Y 프리미엄 롱레인지 사륜구동 도면 기준입니다. 생산 공장과 트림에 따라 팩 구성이 달라집니다.'],
      ['bolt','구동 모터','2','개','앞바퀴와 뒷바퀴에 각각 하나의 구동 장치가 있습니다. 후륜구동 트림과 구분합니다.']
    ],
    'semiconductor-hbm4':[['layers','D램 적층',12,'단','베이스 다이를 제외한 코어 다이 수입니다.'],['flow','데이터 폭','2,048','bit','HBM4의 입출력 통로 수입니다.']],
    'semiconductor-hbm':[['layers','D램 적층',8,'단','도면에서 베이스 다이 위에 쌓는 D램 칩 수입니다.'],['flow','데이터 폭','1,024','bit','HBM3E의 입출력 통로 수입니다.']],
    'ai-dgx-spark':[['chip','통합 메모리','128','GB','도면의 128GB 모델에서 CPU와 GPU가 함께 사용합니다.'],['layers','방열 핀',68,'장','분해도에 묘사한 방열판의 핀 수입니다.']],
    'semiconductor-cowos':[['chip','GPU 다이',2,'개','연산을 담당하는 두 다이를 연결합니다.'],['layers','HBM3E',8,'개','도면에서 GPU 양쪽에 각각 4개가 놓입니다.']],
    'semiconductor-npu-card':[['bolt','카드 전력',180,'W','RNGD 카드의 설계 기준입니다.'],['layers','HBM3',2,'개','RNGD 계산 칩 양옆의 메모리입니다.']]
  }
  async function loadJson(path,signal){
    const r=await fetch(path,{signal})
    if(!r.ok)throw Error('자료를 불러오지 못했습니다.')
    if(path.endsWith('.js')){
      const data=await r.text()
      return JSON.parse(data.replace(/^window\.WMChain=/,'').trim().replace(/;$/,''))
    }
    const data=await r.json()
    if(!data.gzip)return data
    const stream=new Blob([Uint8Array.from(atob(data.gzip),c=>c.charCodeAt(0))]).stream()
    return new Response(stream.pipeThrough(new DecompressionStream('gzip'))).json()
  }
  const cache=new Map()
  async function page(slug,signal){
    if(!/^[a-z0-9-]+$/.test(slug))throw Error('구조도 주소를 확인하세요.')
    if(cache.has(slug))return cache.get(slug)
    const data=await loadJson(base+'supply/pages/'+slug+'.js',signal)
    if(cache.size>=8)cache.delete(cache.keys().next().value)
    cache.set(slug,data)
    return data
  }
  async function load(slug,signal,customArt){
    if(!/^[a-z0-9-]+$/.test(slug))throw Error('제품 주소를 확인하세요.')
    const stages=slug===process, starship=slug==="space-starship"
    const [data,art]=await Promise.all([
      page(slug,signal),
      stages||starship?null:customArt||loadJson(base+'models/'+slug+'.json?v='+artVersion(slug)+'&plate=1',signal)
    ])
    const {page:info,companies}=data
    const {nodes,title,sector}=info
    const keys=Object.keys(nodes).filter(k=>k!=='root')
    const name=k=>esc(nodes[k].name)
    const family=k=>[k,...keys.filter(id=>id!==k&&group(id)===k)]
    const firms=k=>unique((k==='root'?['root',...keys]:family(k)).flatMap(id=>nodes[id].edges.map(e=>e.id)))
    const materials=k=>unique(family(k).flatMap(id=>nodes[id].materials.map(x=>x.name.replace(/ ?\(.+\)$/,''))))
    function part(id,j){
      const kids=keys.filter(k=>k!==id&&group(k)===id),n=nodes[id]
      const firmsHere=firms(id),mats=materials(id)
      const note=n.spec||n.name
      const eng=stages?'공정 '+(j+1):kids.length?'세부 부품 '+kids.length+'개':nodes[group(id)].name
      return {id,name:name(id),stage:stages?'제조 순서':esc(title),note:esc(note),eng:esc(eng),
        role:firmsHere.length?'관련 기업 '+firmsHere.length+'곳':'기업 미확인',
        material:esc(shortened(mats.slice(0,2).join(' · ')||(kids.length?nodes[kids[0]].name:'소재 미기재'),17)),
        mats:mats.map(esc),children:kids.map(part)}
    }
    const parts=keys.filter(k=>!k.includes('-')).map(part)
    const all=keys.filter(k=>stages||k.includes('-')),known=all.filter(k=>nodes[k].edges.length)
    const counts=[['layers',stages?'공정별 근거':'조립 단위',stages?known.length:parts.length,stages?'단계':'개',stages?'기업 정보가 연결된 제조 단계의 수입니다.':'오른쪽 목록과 분해도에 표시한 상위 묶음의 개수입니다.'],
      stages?['cube','연관 품목',unique(all.flatMap(k=>nodes[k].links)).length,'종','각 제조 단계에서 연결되는 장비와 제품을 중복 없이 셉니다.']:
      ['cube','소재 종류',unique(all.flatMap(materials)).length,'종','도면과 대표 단면 자료에서 집계한 서로 다른 소재 명칭 수입니다. 실제 등급은 모델마다 다릅니다.']]
    const facts=[...(info.facts||spec[slug]||counts),['flow',stages?'제조 순서':'세부 부품',all.length,stages?'단계':'개',all.length+'개 중 '+known.length+'개에 기업·소재·공정 정보가 있습니다. 도면의 위치를 기준으로 셉니다.'],
      ['factory','관련 기업',firms('root').length,'곳','제품·부품에 연결한 기업과 기관의 수입니다. 일반적인 소재와 공정 예시도 포함합니다.']]
    const totals=['제품·부품','소재','공정'].map((label,i)=>{
      const valid=Object.values(nodes).flatMap(n=>n.edges).filter(e=>(e.kind.includes('소재')?1:e.kind.includes('공정')?2:0)===i)
      return [label,'',unique(valid.map(e=>e.id)).length]
    })
    const [a,b,h]=headlines[slug]||[info.brand||sector.split(' · ')[0],'',title]
    const head='<span>'+esc(a)+'</span>'+(b?'<i></i>'+esc(b):'')+'<strong>'+esc(h)+'</strong>'
    const chart='역할별 기업'
    function detail(p){
      const names=firms(p.id),entities=names.slice(0,3).map(i=>companies[i].name)
      return '<div class="sg-name"><b>'+p.name+'</b></div><div class="sg-sample"></div>'+
        '<p>'+p.note+'</p><dl><dt>주요 소재</dt><dd>'+esc(shortened(materials(p.id).slice(0,3).join(' · ')||'미기재',26))+'</dd>'+
        '<dt>관련 기업</dt><dd>'+esc(shortened(entities.join(' · ')||'개별 근거 미확인',28))+'</dd></dl>'
    }
    function bottom(icon,heading,arrow){
      const firmsHere=firms('root').slice(0,3)
      return '<section class="sg-panel sg-company-map"><button class="sg-line" data-show="supply">'+heading('flow','제품 전체 기업')+arrow+'</button>'+
        '<div class="sg-vendors">'+firmsHere.map((id,i)=>'<button data-show="evidence" data-target="'+id+'" data-partkey="root">'+icon(i?'cube':'factory')+'<b>'+esc(companies[id].name)+'</b>'+icon('chevron-right')+'</button>').join('')+'</div></section>'
    }
    return {slug,data,art,title:esc(title),parts,stages,head,facts,chart,bars:totals,detail,bottom,
      create:(...args)=>stages?processArt(...args):create(art,...args)}
  }
  function processArt(host,slots,detail,pick){
    const names=['전극 코팅','전극 적층','주액·밀봉','활성화','팩 조립']
    const ids=['battery-coater','battery-stacker','battery-ncm-pouch','battery-formation','automotive-pack']
    const image=i=>'<img alt="" src="'+base+'models/'+ids[i]+'.svg?v=native1">'
    host.classList.add('sg-process')
    host.removeAttribute('tabindex')
    host.setAttribute('aria-label','배터리 제조 순서')
    host.innerHTML='<div>'+names.map((n,i)=>'<button data-step="'+i+'">'+image(i)+'<span>0'+(i+1)+' · '+n+'</span></button>').join('')+'</div>'
    slots.forEach((n,i)=>n.innerHTML=image(i))
    host.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>pick('L'+i))
    let scale=1
    const zoom=k=>{scale=clamp(scale*k,.65,1.65);host.firstChild.style.transform='scale('+scale+')'}
    return {select(id){const i=Number(id.slice(1));host.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));detail.querySelector('.sg-sample').innerHTML=image(i)},zoom,reset:()=>zoom(1/scale),separate:on=>host.classList.toggle('sg-one-step',!on)}
  }
  function create(data,host,slots,detail,pick){
    const {frames,shapes,defs}=data
    const symbol='sgShape'
    const scope=t=>t.replace(/id="([^"]+)"/g,'id="sgModel-$1"').replaceAll('url(#','url(#sgModel-').replaceAll('href="#','href="#sgModel-')
    const svgNode=tag=>document.createElementNS(ns,tag)
    const master=svgNode('svg'),library=svgNode('defs')
    master.setAttribute('aria-hidden','true')
    master.append(library)
    library.innerHTML=scope(defs)+shapes.map((s,i)=>'<g id="'+symbol+i+'">'+scope(s)+'</g>').join('')
    // The source drawings style silhouette polygons with .sil. Packed SVG omits the class.
    for(const edge of library.querySelectorAll('polygon:not([fill]):not([stroke])')){
      edge.setAttribute('fill','none')
      edge.setAttribute('stroke','#23262b')
      edge.setAttribute('stroke-opacity','.62')
      edge.setAttribute('stroke-width','.7')
      edge.setAttribute('stroke-linejoin','round')
    }
    host.append(master)
    const notice=document.createElement('button')
    notice.className='sg-occluded'
    notice.textContent='조립 시 가려지는 부품입니다 · 다음 단계'
    notice.onclick=()=>document.getElementById('sgSplit').click()
    host.append(notice)
    const main=svgNode('g');master.append(main)
    let scale=1,dx=0,dy=0,drag,active,expanded=true,box
    const groupItems=id=>frames[0].filter(([k])=>includes(id,k))
    function bounds(items,whole){
      let x=Infinity,y=Infinity,u=-Infinity,v=-Infinity
      for(const [,idx,tx,ty,l,t,w,h] of items){
        const a=l+(whole?tx:0),b=t+(whole?ty:0)
        x=Math.min(x,a);y=Math.min(y,b);u=Math.max(u,a+w);v=Math.max(v,b+h)
      }
      const pad=Math.max(u-x,v-y)*(whole?.025:.05)+.25
      return [x-pad,y-pad,u-x+2*pad,v-y+2*pad]
    }
    function place(parent,items,full=false){
      parent.innerHTML=items.map(([id,i,x,y])=>'<use href="#'+symbol+i+'"'+(full?' data-piece="'+id+'" transform="translate('+x+' '+y+')"':'')+'/>').join('')
    }
    function sample(node,id){
      const svg=svgNode('svg'),items=groupItems(id)
      svg.setAttribute('aria-hidden','true')
      svg.setAttribute('viewBox',bounds(items,false).join(' '))
      place(svg,items)
      node.replaceChildren(svg)
    }
    function view(){
      const [x,y,w,h]=box
      dx=clamp(dx,-w*.6,w*.6);dy=clamp(dy,-h*.6,h*.6)
      master.setAttribute('viewBox',[x+w*(1-1/scale)/2-dx,y+h*(1-1/scale)/2-dy,w/scale,h/scale].join(' '))
    }
    function mark(){
      for(const piece of main.children)piece.classList.toggle('sg-focus-part',includes(active,piece.dataset.piece))
      notice.hidden=expanded||!active||!!main.querySelector('.sg-focus-part')
    }
    function separate(on){
      expanded=Number(on)===1
      const items=expanded?frames[0]:!on?(data.exterior||frames[1]):
        data.partial||(data.exterior?frames[1]:frames[0].map(([id,i,x,y,...rect])=>[id,i,x/2,y/2,...rect]))
      box=bounds(items,true)
      place(main,items,true);mark();reset()
    }
    function select(id){active=id;mark();sample(detail.querySelector('.sg-sample'),id)}
    function zoom(k){scale=clamp(scale*k,.6,6);view()}
    function reset(){dx=dy=0;scale=1;view()}
    slots.forEach((n,i)=>sample(n,'L'+i))
    separate(true)
    host.dataset.ready='true'
    host.onpointerdown=e=>{
      if(e.button!==0||e.target===notice)return
      const part=e.target.closest('[data-piece]')?.dataset.piece
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx,dy,part}
      host.setPointerCapture(e.pointerId)
    }
    host.onpointermove=e=>{
      if(!drag||drag.id!==e.pointerId)return
      const factor=1/master.getScreenCTM().a
      dx=drag.dx+(e.clientX-drag.x)*factor;dy=drag.dy+(e.clientY-drag.y)*factor;view()
    }
    host.onpointerup=e=>{
      if(!drag||drag.id!==e.pointerId)return
      const {x,y,part}=drag;drag=null
      if(part&&Math.hypot(e.clientX-x,e.clientY-y)<5)pick(group(part)===group(active)?part:group(part))
    }
    host.onlostpointercapture=host.onpointercancel=()=>drag=null
    host.onkeydown=e=>{
      if(e.key==='+'||e.key==='=')zoom(1.18)
      else if(e.key==='-')zoom(1/1.18)
      else if(e.key==='Home'||e.key==='0')reset()
      else if(e.key.startsWith('Arrow')){
        const w=box[2]/(9*scale),h=box[3]/(9*scale)
        dx+=e.key==='ArrowRight'?w:e.key==='ArrowLeft'?-w:0
        dy+=e.key==='ArrowDown'?h:e.key==='ArrowUp'?-h:0;view()
      }else return
      e.preventDefault()
    }
    return {select,zoom,reset,separate}
  }
  const solid=(slug,signal)=>loadJson(base+'solids/'+slug+'.json?v='+(updated.get(slug)??(revised.has(slug)?'layers3':'orbit1'))+'&plate=1',signal)
  return {load,key,page,artVersion,solid}
})()
