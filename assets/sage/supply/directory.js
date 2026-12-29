import WMDirectory from './index.js?v=depth1'
'use strict'
;(()=>{
 const {products:P,companies:C,book:B,base='',thumbs}=WMDirectory
 const $=s=>document.getElementById(s)
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
 const flat=s=>s.toLowerCase().replace(/[^가-힣a-z0-9]/g,'')
 const uniq=a=>[...new Set(a)]
 const sort=(a,b)=>a.localeCompare(b,'ko')
 const keyOf=(s,k)=>s+'|'+k
 const route=(s,k='root',i)=>esc(base+s+'.html?chain='+encodeURIComponent(k)+(i?'&maker='+encodeURIComponent(i):''))
 const img=s=>thumbs?.[s]||'assets/sage/supply/thumbs/'+s+'.webp'
 const link=(s,k,i,text,cls)=>'<a class="'+cls+'" href="'+route(s,k,i)+'">'+text+'</a>'
 const label=x=>'<span class="tag '+(/분해 확인|공식 확인|계약 확인/.test(x)?'hot':/소재|관련 공정|미확인|도감/.test(x)?'dim':/공시/.test(x)?'blue':'')+'">'+esc(x)+'</span>'
 const sections=Object.entries(P), companies=Object.keys(C), products=Object.keys(P)
 const nodes={},byCompany={},byProduct={},names={},sectors=uniq(sections.map(([,p])=>p[1])).sort(sort)
 const phrases={},hits={},status={}
 const tabs={...(B?{stock:'공시'}:{}),product:'제품',maker:'기업'}
 const aliases={'ai-dgx-spark':'DGX Spark GB10 엔비디아','space-starship':'스타쉽 starship 스페이스X','automotive-tesla-model-y':'Tesla Model Y 모델Y','semiconductor-cowos':'엔비디아 B200 CoWoS','semiconductor-npu-card':'퓨리오사 RNGD'}
 const alt={NVIDIA:'엔비디아',Tesla:'테슬라',SpaceX:'스페이스X',TSMC:'티에스엠씨',MediaTek:'미디어텍',Intel:'인텔','SK하이닉스':'SK hynix','삼성전자':'Samsung Electronics','삼성전기':'Samsung Electro-Mechanics','LG에너지솔루션':'LG Energy Solution'}
 for(const i of companies) {byCompany[i]=[];names[i]=flat(C[i].join(' ')+(alt[C[i][0]]||''))}
 const layer=k=>k.split('-')[0]
 const leaf=(s,k)=>k.includes('-')||s==='battery-process'&&k!=='root'
 for(const [s,[title,sector,rows]] of sections){
  byProduct[s]=[]
  phrases[s]=flat(s+title+sector+(aliases[s]||''))
  for(const [k,n,materials,edges] of rows){
   const id=keyOf(s,k)
   nodes[id]=n
   hits[id]=flat([n,...materials,...edges.map(([i,kind,r])=>names[i]+kind+r)].join(' '))
   for(const [i,kind,r] of edges){
    const rel={s,k,i,kind,r}
    byCompany[i].push(rel)
    byProduct[s].push(rel)
   }
  }
 }
 const attached=i=>B[i][2].filter(x=>x[3].length)
 if(B)for(const i of Object.keys(B)){
  const all=attached(i).flatMap(x=>x[3])
  status[i]=all.some(x=>x[2]==='공시 제품군')?'제품군':all.some(x=>x[2]==='소재 예시')?'소재':all.length?'공정':'미연결'
 }
 const total=sections.reduce((a,[s,p])=>a+p[2].filter(([k])=>k.includes('-')).length,0)
 const lists={product:products,maker:companies.sort((a,b)=>sort(C[a][0],C[b][0]))}
 if(B)lists.stock=Object.keys(B).sort((a,b)=>Number(b==='000660')-Number(a==='000660')||sort(B[a][0],B[b][0]))
 const count=(arr,test)=>arr.filter(test).length
 $('stats').textContent=B?Object.keys(B).length+'개사 대조  ·  '+Object.values(B).flatMap(r=>r[2]).length+'개 공시 품목  ·  '+count(Object.values(status),x=>x!=='미연결')+'개사 연결  ·  '+count(Object.values(status),x=>x==='미연결')+'개사 미연결':sectors.length+'개 분야  ·  '+products.length+'개 제품·공정  ·  '+total.toLocaleString('ko-KR')+'개 세부 부품'
 const valid=(obj,key)=>Object.hasOwn(obj,key)
 const industry=s=>s==='battery-process'?'':'<a class="jump" href="'+base+'explore.html#industry/page/'+s+'">산업 연결 지도 ↗</a>'
 let mode,active='',filter='',query='',section=''
 function init(){
  const u=new URL(location.href).searchParams
  if(u.get('maker')==='co-05c69f261a')u.set('maker','co-9804940d18')
  mode=Object.keys(tabs).find(key=>u.has(key)&&lists[key].includes(u.get(key)))||Object.keys(tabs)[0]
  active=u.get(mode)||'';filter=u.get('filter')||'';query=u.get('q')||'';section=u.get('group')||''
  $('q').value=query
  reset();draw(true)
 }
 function save(push=false){
  const u=new URL(location.href);u.search=''
  if(active)u.searchParams.set(mode,active)
  if(query)u.searchParams.set('q',query)
  if(filter)u.searchParams.set('filter',filter)
  if(section)u.searchParams.set('group',section)
  try{history[push?'pushState':'replaceState'](null,'',u)}catch(e){}
 }
 function reset(){
  $('tabs').innerHTML=Object.entries(tabs).map(([id,t])=>'<button data-type="'+id+'" aria-pressed="'+(mode===id)+'">'+t+'<em>'+lists[id].length+'</em></button>').join('')
  const opts=mode==='stock'?['연결','제품군','소재','공정','미연결']:sectors
  if(!opts.includes(filter))filter=''
  $('filter').innerHTML='<option value="">'+(mode==='stock'?'전체 판정':'전체 분야')+'</option>'+opts.map(t=>'<option value="'+esc(t)+'">'+esc(t+(mode==='stock'&&t!=='연결'?' · '+count(Object.values(status),v=>v===t):''))+'</option>').join('')
  $('filter').value=filter
 }
 const sectorOk=s=>!filter||P[s][1]===filter
 function rank(i,q){
  if(mode==='product'){
   if(!sectorOk(i))return 0
   if(!q||phrases[i].includes(q))return 3
   if(P[i][2].some(([k])=>hits[keyOf(i,k)].includes(q)))return 1
   return 0
  }
  if(mode==='stock'){
   if(filter&&!(filter==='연결'?status[i]!=='미연결':status[i]===filter))return 0
   if(!q||flat(B[i][0]+i).includes(q))return 3
   return B[i][2].some(([product,,,list])=>flat(product).includes(q)||list.some(([s,k,,r])=>flat(P[s][0]+nodes[keyOf(s,k)]+r).includes(q)))?1:0
  }
  const rel=byCompany[i].filter(x=>sectorOk(x.s))
  if(!rel.length)return 0
  if(!q||names[i].includes(q))return 3
  return rel.some(({s,k,r})=>flat(P[s][0]+nodes[keyOf(s,k)]+r).includes(q))?1:0
 }
 function draw(reveal=false){
  const q=flat(query)
  const results=lists[mode].map(i=>[i,rank(i,q)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])
  if(!results.includes(active)){active=results[0]||'';section=''}
  $('count').textContent=results.length+'건'
  $('results').innerHTML=results.map(i=>{
   const row=mode==='product'?P[i]:mode==='stock'?B[i]:C[i]
   const text=mode==='product'?row[1]+' · '+uniq(byProduct[i].map(e=>e.i)).length+'곳':mode==='stock'?i+' · '+status[i]+' · '+row[2].length+'개 품목':(row[1]?row[1]+' · ':'')+uniq(byCompany[i].map(e=>e.s)).length+'개 도면'
   const icon=mode==='product'?'<img loading="lazy" src="'+img(i)+'" alt="">':'<span class="symbol">'+esc(row[0].slice(0,2))+'</span>'
   return '<button class="row" data-id="'+i+'" '+(active===i?'aria-current="true"':'')+'>'+icon+'<span><strong>'+esc(row[0])+'</strong><small>'+esc(text)+'</small></span><span class="chev">›</span></button>'
  }).join('')||'<p class="empty">일치하는 항목이 없습니다.</p>'
  render()
  const selected=$('results').querySelector('[aria-current]')
  if(reveal&&selected){
   const p=$('results'),r=selected.getBoundingClientRect(),b=p.getBoundingClientRect()
   if(r.bottom>b.bottom||r.top<b.top)p.scrollTop+=r.top-b.top-4
   if(r.right>b.right||r.left<b.left)p.scrollLeft+=r.left-b.left-2
  }
 }
 const stat=(n,t)=>'<small><b>'+n+'</b>'+t+'</small>'
 const jump=(mode,i,text)=>'<button class="jump" data-go="'+mode+'" data-key="'+i+'">'+esc(text)+' →</button>'
 const display=(s,k)=>k==='root'?'제품 전체':nodes[keyOf(s,k)]
 const warning='공시와 제조·소재 예시는 사업 범위를 보여 줍니다. 특정 모델의 납품은 별도 근거가 있을 때만 표시합니다.'
 function render(){
  const q=flat(query)
  let html=''
  if(!active){$('view').innerHTML='<div class="panel empty">검색어나 필터를 바꿔 보세요.</div>';return}
  if(mode==='stock'){
   const [name,code,rows]=B[active],linked=attached(active),all=linked.flatMap(x=>x[3])
   html='<section class="panel"><div class="eyebrow">공시 대조 · '+code+'</div><div class="line"><h2>'+esc(name)+'</h2>'+label(status[active])+'</div><div class="summary">'+stat(rows.length,'공시 품목')+stat(linked.length,'연결 품목')+stat(uniq(all.map(x=>x[0])).length,'관련 도면')+stat(all.length,'연결')+'</div>'
   const related=WMDirectory.examples?.[code]||[]
   if(related.length){
    html+='<h3>다른 사업 및 관계사 사례</h3><p class="info">공시 품목 연결 수에 포함되지 않습니다. 업체명과 사업 범위를 원문에서 확인하세요.</p>'
    html+=related.map(([s,k,i,kind,r])=>link(s,k,i,'<b>'+esc(C[i][0])+'</b><span>'+esc(P[s][0])+' · '+esc(display(s,k))+'<small>'+esc(r)+'</small></span>'+label(kind)+'<span class="chev">›</span>','entry')).join('')
   }
   if(valid(C,code))html+=jump('maker',code,linked.length?'도감과 분해 자료도 보기':'다른 제품군의 도감 기록 보기')
   html+='</section><section class="panel"><div class="title"><h3>품목별 대조 결과</h3></div><p class="info">'+(linked.length?warning:'검토한 공시 품목과 일치하는 근거를 찾지 못했습니다. 각 품목에서 사유를 확인할 수 있습니다.')+'</p>'
   html+=rows.slice().sort((a,b)=>Number(flat(b[0]).includes(q))-Number(flat(a[0]).includes(q))||Number(!!b[3].length)-Number(!!a[3].length)).map(([product,url,reason,matches,receipt],ix)=>{
    let block='<details '+(!ix||!matches.length?'open':'')+'><summary>'+esc(product)+'<small>'+(matches.length?matches.length+'건 연결':'미연결')+'</small></summary><div class="evidence"><a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">공시 원문 ↗</a><small>'+esc(receipt)+'</small></div>'
    if(reason)block+='<p>'+esc(reason)+'</p>'
    return block+matches.map(([s,k,kind,role])=>link(s,k,code,'<b>'+esc(P[s][0])+'</b><span>'+esc(display(s,k))+'<small>'+esc(role)+'</small></span>'+label(kind)+'<span class="chev">›</span>','entry')).join('')+'</details>'
   }).join('')+'</section>'
  }else{
   const byP=mode==='product'
   let rel=byP?byProduct[active]:byCompany[active].filter(x=>sectorOk(x.s))
   const opts=byP?P[active][2].filter(([k])=>!k.includes('-')).map(([k,n])=>[k,k==='root'?'제품 전체':n]):uniq(rel.map(x=>x.s)).map(s=>[s,P[s][0]])
   const num=uniq(rel.map(x=>byP?x.i:x.s)).length
   const nParts=uniq(rel.filter(x=>leaf(x.s,x.k)).map(x=>keyOf(x.s,x.k))).length
   const rankEvidence=kind=>/분해 확인|계약 확인|공식 확인/.test(kind)?0:/보도/.test(kind)?1:/공시/.test(kind)?2:/소재|일반/.test(kind)?4:3
   const match=x=>q&&(byP?hits[keyOf(x.s,x.k)].includes(q):flat(P[x.s][0]+display(x.s,x.k)+x.r).includes(q))?1:0
   const best=x=>match(x)*10-rankEvidence(x.kind)
   rel=rel.slice().sort((x,y)=>best(y)-best(x))
   if(byP){
    const [t,sector,rows]=P[active],parts=rows.filter(([k])=>leaf(active,k)),stage=active==='battery-process'
    const selected=parts.find(([k,n,m])=>q&&flat(n+m.join('')).includes(q))
    html='<section class="panel intro"><img class="heroimg" alt="" src="'+img(active)+'"><div class="hero"><div class="eyebrow">'+esc(sector)+'</div><h2>'+esc(t)+'</h2><div class="summary">'+stat(num,'관련 기업')+stat(nParts+' / '+parts.length,stage?'공정 연결':'부품 연결')+'</div><p>제품과 소재를 구분해 연결했습니다. 부품별 기업 근거가 없는 항목도 도면에서 확인할 수 있습니다.</p>'+'<div class="tags">'+link(active,selected?.[0]||'root',null,(selected?'해당 부품 보기':stage?'공정별 공급망':'부품별 공급망')+' <span>↗</span>','primary')+industry(active)+'<a class="jump" href="'+base+'explore.html#sage/'+(active==='space-starship'?'starship':active)+'/'+(selected?.[0]&&selected[0]!=='root'?selected[0]:'L0')+'">구조 탐색 ↗</a></div></div></section>'
   }else{
    const [t,code]=C[active]
    html='<section class="panel"><div class="eyebrow">기업별 공급망'+(code?' · '+code:'')+'</div><h2>'+esc(t)+'</h2><div class="summary">'+stat(num,'관련 도면')+stat(nParts,'부품·공정')+stat(rel.length,'연결 근거')+'</div>'
    if(B&&valid(B,active))html+=jump('stock',active,'공시 대조 보기')
    html+='</section>'
   }
   if(!opts.some(([key])=>key===section))section=''
   if(section)rel=rel.filter(x=>(byP?layer(x.k):x.s)===section)
   html+='<section class="panel"><div class="title"><h3>'+(byP?'부품과 관련 기업':'제품과 부품')+' <small>'+rel.length+'건</small></h3><select id="group" aria-label="상세 범위"><option value="">'+(byP?'모든 단계':'모든 제품')+'</option>'+opts.map(([id,n])=>'<option '+(section===id?'selected':'')+' value="'+id+'">'+esc(n)+'</option>').join('')+'</select></div><p class="info">'+warning+'</p>'
   html+=rel.map(({s,k,i,kind,r})=>{
    const parent=k.includes('-')?nodes[keyOf(s,layer(k))]:P[s][1]
    const relation='<span><b>'+esc(display(s,k))+'</b><small>'+esc(parent)+'</small></span>'
    const extra=byP?['maker',i,C[i][0]]:['product',s,P[s][0]]
    return '<div class="entry">'+link(s,k,null,relation,'action')+'<button class="jump" data-go="'+extra[0]+'" data-key="'+extra[1]+'">'+esc(extra[2])+'</button>'+link(s,k,i,label(kind)+'<small>'+esc(r)+'</small>','eRole')+link(s,k,i,'<span aria-label="근거 보기">›</span>','chev')+'</div>'
   }).join('')||'<p class="empty">이 단계의 기업 근거는 확인 중입니다.</p>'
   html+='</section>'
   if(byP){
    const other=P[active][2].filter(([k,,,e])=>leaf(active,k)&&!e.length&&(!section||layer(k)===section))
    if(other.length)html+='<section class="panel"><details><summary>개별 기업 근거가 없는 부품 · '+other.length+'건</summary>'+other.map(([k,n,m])=>link(active,k,null,'<b>'+esc(n)+'</b><span>'+esc(nodes[keyOf(active,layer(k))])+'</span><small>'+esc(m.join(' · '))+'</small> ›','entry')).join('')+'</details></section>'
   }
  }
  $('view').innerHTML=html
 }
 function choose(m,i){
  mode=m;query='';$('q').value='';active=i;filter='';section='';reset();draw(true);save(true)
  window.scrollTo(0,0)
 }
 $('view').onclick=e=>{const b=e.target.closest('[data-go]');if(b)choose(b.dataset.go,b.dataset.key)}
 $('tabs').onclick=e=>{const t=e.target.closest('[data-type]');if(!t||t.dataset.type===mode)return
  mode=t.dataset.type;active='';section='';filter='';reset();draw(true);save(true)}
 $('results').onclick=e=>{const b=e.target.closest('[data-id]');if(!b)return
  active=b.dataset.id;section='';draw(true);save(true);$('results').querySelector('[aria-current]')?.focus({preventScroll:true});window.scrollTo(0,0)}
 $('filter').onchange=e=>{filter=e.target.value;active='';section='';draw(true);save(true)}
 $('view').onchange=e=>{if(e.target.id==='group'){section=e.target.value;render();save(true);$('group')?.focus({preventScroll:true})}}
 $('q').oninput=e=>{query=e.target.value;active='';section='';draw(true);save()}
 $('q').onkeydown=e=>{if(e.key==='Enter')$('view').focus()}
 $('theme').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('pxTheme',t)}catch(e){}}
 window.addEventListener('keydown',e=>{if(e.key==='/'&&e.target!==$('q')){e.preventDefault();$('q').focus()}})
 window.addEventListener('popstate',init)
 init()
})()
