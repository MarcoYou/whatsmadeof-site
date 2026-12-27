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
 const item=row=>{
  const {slug,title,quotes}=row
  const stock=m=>movement({...m,slug})
  return `<article class="trend" data-product="${slug}">
   <a class="trend-art" href="${href(slug)}" aria-label="${esc(title)} 제품 구조"><img loading="lazy" src="${thumb(slug)}" alt=""></a>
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
    <p class="kit-caption">카드의 종목명이나 표의 화살표를 누르면 관련 부품과 연결 근거를 확인할 수 있어요. 예시나 공시 제품군만으로 실제 공급 여부나 주가가 오른 이유를 알 수는 없어요.</p>
   </details>
  </div>`
 return {results,summary,item,empty:'관련 종목이 5거래일 동안 10% 이상 오른 완제품이 없어요.'}
}
