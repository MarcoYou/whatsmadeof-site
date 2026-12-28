
const region = new Intl.DisplayNames(['ko'],{type:'region'})
const countryName = c => c ? region.of(c) : '미확인'
const stockType = {common:'보통주',preferred:'우선주',adr:'미국예탁증서',gdr:'글로벌예탁증서',registered:'등록주',ads:'미국예탁주식'}
const basis = {hq:'본사',registered:'등록지',address:'사업장',office:'사업장',filing:'출원지'}
const marketNames = {XNAS:'나스닥',XNYS:'뉴욕증권거래소',XTKS:'도쿄증권거래소',XTAI:'대만증권거래소',XHKG:'홍콩증권거래소',XSHG:'상하이증권거래소',XSHE:'선전증권거래소',XLON:'런던증권거래소',XPAR:'유로넥스트 파리',XAMS:'유로넥스트 암스테르담',XTSE:'토론토증권거래소',XSWX:'스위스증권거래소',XSTO:'나스닥 스톡홀름',XCSE:'나스닥 코펜하겐',XHEL:'나스닥 헬싱키',XWBO:'빈증권거래소',XOSL:'유로넥스트 오슬로',ROCO:'타이베이거래소',XMIL:'이탈리아증권거래소'}
const title = l => ['XNAS','XNYS'].includes(l.mic)?l.market:marketNames[l.mic]||l.market
export function marketView({markets,esc,ic}){
 const records=markets?.companies||{}
 const entries=Object.values(records)
 const priority=code=>code==='KR'?0:code==='US'?1:2
 const countries=[...new Set(entries.map(z=>z.country).filter(Boolean))].sort((a,b)=>priority(a)-priority(b)||countryName(a).localeCompare(countryName(b),'ko'))
 const exchanges=new Map(entries.flatMap(z=>z.listings.map(l=>[l.mic,title(l)])))
 const option=(value,label)=>`<option value="${esc(value)}">${esc(label)}</option>`
 const controls=filterPicker=>!entries.length?'':`<div class="market-filters">
  ${filterPicker(`<select id="firmCountry" class="kit-label" aria-label="기업 소재 국가">${option('','모든 국가')}${countries.map(c=>option(c,countryName(c))).join('')}${entries.some(z=>!z.country)?option('-','소재지 미확인'):''}</select>`)}
  ${filterPicker(`<select id="firmMarket" class="kit-label" aria-label="상장시장">${option('','모든 시장')}${[...exchanges].sort((a,b)=>a[1].localeCompare(b[1],'ko')).map(([k,n])=>option(k,n)).join('')}${entries.some(z=>!z.listings.length)?option('-','상장 미확인'):''}</select>`)}</div>`
 function filter(ids,country,market){
  return ids.filter(id=>{
   const row=records[id]
   if(country&&(row?.country||'-')!==country)return false
   if(!market)return true
   if(market==='-')return !row?.listings.length
   return row?.listings.some(l=>l.mic===market)
  })
 }
 const source=(url,content,label)=>/^https?:\/\//.test(url)?`<a class="market-evidence" href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(label)} 근거 새 탭에서 열기">${content}${ic('link')}</a>`:content
 function details(id){
  const row=records[id]
  if(!row)return ''
  const country=countryName(row.country)
  const location=basis[row.countryBasis]||'소재지'
  const items=row.listings.map(l=>{
   const market=title(l),type=stockType[l.type]||l.type
   const value=`<span class="ticker-symbol kit-label">${esc(l.symbol)}</span><span>${esc(countryName(l.marketCountry))} · ${esc(market)}<small class="kit-caption">${esc(type)} · ${esc(l.mic)}</small></span>`
   return source(l.source,value,[l.symbol,l.marketCountry,market,type].join(' '))
  }).join('')
  return `<div class="market-facts kit-label">
   <div><span class="kit-caption">${location} 국가</span>${source(row.countrySource,`<span>${esc(country)}</span>`,location+' '+country)}</div>
   <div><span class="kit-caption">상장시장</span><div class="stock-list">${items||'<span>직접 상장 미확인</span>'}</div></div>
   <p class="kit-caption">${esc(markets.asOf)} 기준 · ${row.listings.length?'확인된 종목만 표시':'미확인은 비상장을 뜻하지 않습니다'}</p>
  </div>`
 }
 const symbols=id=>[...new Set((records[id]?.listings||[]).map(l=>l.symbol))].join(' · ')
 return {controls,filter,details,symbols}
}
