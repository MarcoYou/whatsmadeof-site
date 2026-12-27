import {outlines} from './drawing.js?v=native1'
// A price belongs to a listing. A product inherits only its explicit
// catalogue links, never a return of its own or a claim about the cause.
export function matchMovers(data,products,companies){
 if(data?.sessions!==5||data.minPct!==10||!Array.isArray(data.movers))return []
 const byFirm=new Map()
 for(const m of data.movers){
  if(!Number.isFinite(m.pct)||m.pct<10)continue
  const listing=companies[m.id]?.listings.find(x=>x.mic===m.mic&&x.symbol===m.symbol)
  if(!listing)continue
  if((byFirm.get(m.id)?.pct??-Infinity)<m.pct)byFirm.set(m.id,{...m,market:listing.market})
 }
 const result=[]
 for(const [slug,[title,,parts]] of Object.entries(products)){
  const links=new Map()
  for(const [key,name,,edges] of parts)for(const [id,kind] of edges){
   if(!byFirm.has(id))continue
   if(!links.has(id))links.set(id,{...byFirm.get(id),parts:new Map()})
   const group=links.get(id).parts
   if(!group.has(key))group.set(key,{key,name,kinds:new Set()})
   group.get(key).kinds.add(kind)
  }
  if(!links.size)continue
  const quotes=[...links.values()].sort((a,b)=>b.pct-a.pct)
  result.push({slug,title,quotes})
 }
 return result.sort((a,b)=>b.quotes[0].pct-a.quotes[0].pct)
}

export function spotlight({data,products,markets,companyName,logo,href,esc,ic,thumb,star}){
 const results=matchMovers(data,products,markets?.companies||{})
 if(!data)return {results,summary:'',empty:'지금은 주가 정보를 불러올 수 없어요.'}
 const date=t=>esc(t).replaceAll('-','.')
 const movement=m=>{
  const parts=[...m.parts.values()].filter(p=>p.key!=='root')
  const root=m.parts.get('root')
  const ticks=parts.length?parts:[root]
  const quote=esc(m.quote)
  const related=p=>`<a class="trend-part kit-caption" href="${href(m.slug,'products/'+(p.key==='root'?'all':p.key))}">
   ${ic(p.key==='root'?'cube':'layers')}<span>${p.key==='root'?'제품 전체':esc(p.name)}</span>
   <small class="kit-caption">${esc([...p.kinds].join(' · '))}</small>${ic('chevron-right')}</a>`
  return `<div class="trend-stock" data-issuer="${esc(m.id)}">
   <a class="trend-issuer" href="${href(m.slug,'firms/'+m.id)}" aria-label="${esc(companyName(m.id))} 기업 정보">
   ${logo(m.id)}<span class="kit-label">${esc(companyName(m.id))}<small class="kit-caption">${esc(m.market)} · ${esc(m.symbol)}</small></span></a>
   <a class="trend-price" target="_blank" rel="noopener noreferrer" href="https://finance.yahoo.com/quote/${encodeURIComponent(quote)}/history/"
   aria-label="${esc(companyName(m.id))} 주가 5거래일간 ${m.pct.toFixed(2)}% 상승, ${date(m.from)}부터 ${date(m.asOf)}까지. 시세 출처 새 창">
    <span class="kit-label">+${m.pct.toFixed(2)}%</span><small class="kit-caption">${date(m.asOf).slice(5)} 종가${ic('arrow-right')}</small></a>
   <div class="trend-links">${ticks.slice(0,2).map(related).join('')}${ticks.length>2?`<details><summary class="kit-caption">연관 부품 ${ticks.length-2}개 더 보기</summary>${ticks.slice(2).map(related).join('')}</details>`:''}</div>
  </div>`
 }
 const art=({slug,title,quotes})=>{
  const parts=new Set(quotes.flatMap(m=>[...m.parts.keys()]).filter(k=>k!=='root'))
  return `<a class="trend-art" href="${href(slug)}" aria-label="${esc(title)} 제품 구조">
     <img loading="lazy" src="${thumb(slug)}" data-parts="${[...parts].join(' ')}" alt="">
   </a>`
 }
 const item=row=>{
  const {slug,title,quotes}=row
  const stock=m=>movement({...m,slug})
  return `<article class="trend" data-product="${slug}">
   ${art(row)}
   <div class="trend-copy"><div class="marked-name"><a class="kit-label" href="${href(slug)}">${esc(title)}</a>${star(slug,'root',title)}</div>
    ${stock(quotes[0])}
    ${quotes.length>1?`<details><summary class="kit-caption">관련 종목 ${quotes.length-1}개 더 보기</summary>${quotes.slice(1).map(stock).join('')}</details>`:''}
   </div>
  </article>`
 }
 const summary=`<div class="trend-summary">
   <span class="kit-label">관련 종목 5거래일 +10% 이상</span>
   <details><summary class="kit-caption">시장별 기준일 ${date(data.firstClose)}~${date(data.lastClose).slice(5)}</summary>
    <p class="kit-caption">Yahoo Finance에서 확인한 보통주 ${data.checked}개 중 ${data.movers.length}개가 기준을 충족했어요. 시장별로 장 마감 20분 뒤부터 종가를 확인해 5거래일 전과 비교해요. 시세가 늦어지면 해당 시장의 마지막 확인값을 표시해요. 관련 종목이 여러 개면 5거래일 상승률이 가장 높은 종목을 먼저 보여줘요.</p>
    <p class="kit-caption">그림에서 진하게 표시된 부품은 관련 종목과 연결돼요. 제품 전체에만 연결된 종목은 부품을 따로 강조하지 않아요. 예시나 공시 제품군만으로 실제 공급 여부나 주가가 오른 이유를 알 수는 없어요.</p>
   </details>
  </div>`
 return {results,summary,art,item,empty:'조건에 맞는 관련 종목이 없어요.'}
}

// Draw just the cards that approach the viewport. Group the muted paths
// before changing opacity so overlapping surfaces stay translucent.
function projection(art,keys){
 const rows=art.frames[0], shapes=outlines(art.shapes)
 const groups=[[],[]]
 let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
 for(const [k,i,x,y,l,t,w,h] of rows){
  const selected=keys.has(k)||keys.has(k.split('-')[0])
  groups[+selected].push(`<g transform="translate(${x} ${y})">${shapes[i]}</g>`)
  left=Math.min(left,x+l);top=Math.min(top,y+t)
  right=Math.max(right,x+l+w);bottom=Math.max(bottom,y+t+h)
 }
 if(!groups[1].length)return
 const pad=.035*Math.max(right-left,bottom-top)
 const box=[left-pad,top-pad,right-left+2*pad,bottom-top+2*pad]
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${box.join(' ')}"><defs>${art.defs}</defs><g opacity=".28">${groups[0].join('')}</g>${groups[1].join('')}</svg>`
 return new Blob([svg],{type:'image/svg+xml'})
}

export function observeTrends(root){
 const life=new AbortController()
 const urls=new Set()
 async function show(img){
  try{
   const {art}=await sageCatalogue.load(img.closest('[data-product]').dataset.product,life.signal)
   if(!art||life.signal.aborted)return
   const svg=projection(art,new Set(img.dataset.parts.split(' ')))
   if(!svg)return
   const url=URL.createObjectURL(svg)
   urls.add(url)
   const ready=new Image()
   ready.src=url
   await ready.decode()
   if(!life.signal.aborted){img.src=url;img.dataset.highlighted='true'}
  }catch{ /* Keep the full product preview if the projection is unavailable. */ }
 }
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
   observer.unobserve(entry.target)
   show(entry.target)
  }
 },{rootMargin:'120px'})
 for(const img of root.querySelectorAll('.trend-art img[data-parts]:not([data-parts=""])'))if(!img.dataset.highlighted)observer.observe(img)
 return ()=>{
  observer.disconnect()
  life.abort()
  for(const url of urls)URL.revokeObjectURL(url)
 }
}
