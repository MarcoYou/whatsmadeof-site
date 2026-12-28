import {segment,selectSegment} from './segments.js?v=seg1'
import {spotlight} from './spotlight.js?v=tree1'
import {types} from './structures.js?v=study1'

// A second role is searchable in the catalogue but does not promote a
// component or a facility to a finished product on the home screen.
const finished=slug=>types[slug]?.[0]==='finished'
export const homeCatalogue=products=>Object.fromEntries(Object.entries(products).filter(([s])=>finished(s)))
export const recentProducts=history=>history.filter(finished).slice(0,18)

// Keep the catalogue's mixed history and the home's product history in
// one ordered list. Looking inside a product need not evict it from home.
export const retainVisits=visits=>[...new Set([...visits.slice(0,18),...recentProducts(visits)])]

// Use the same six closes for the line and its five-session return.
function spark({series},slug){
 if(!Array.isArray(series)||series.length!==6||!series.every(Number.isFinite))return ''
 const lo=Math.min(...series),hi=Math.max(...series)
 const y=n=>+(95-90*(n-lo)/(hi-lo||1)).toFixed(2)
 const path=series.map((n,i)=>(i?'L':'M')+(20*i)+' '+y(n)).join('')
 const id='rise-'+slug
 const label='기준일 대비 등락률 '+series.map(v=>v.toFixed(2)+'%').join(', ')
 return `<span class="kit-spark" role="img" aria-label="${label}" style="--c:var(--up)">
 <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
 <defs><linearGradient id="${id}" x2="0" y2="1"><stop/><stop offset="1"/></linearGradient></defs>
 <path fill="url(#${id})" d="${path}L100 100L0 100Z"/><path data-line d="${path}"/></svg><i style="--y:${100-y(series.at(-1))}"></i></span>`
}

const move=n=>Number.isFinite(n)?`<span class="kit-move" data-tone="${n>0?'up':n<0?'down':'flat'}">${n>0?'+':''}${n.toFixed(2)}%</span>`:'—'
const bar=(n,limit)=>`<span class="kit-cellbar" style="--h:${100*n/(limit||1)}">${n}</span>`

export function homePanels(host,opts){
 const {recent,companyName,thumb,href,esc,ic,star,stored,save,actions,attachLinks}=opts
 const products=homeCatalogue(opts.products)
 const highlights=data=>spotlight({...opts,products,data})
 let trends=highlights(opts.data)
 const viewed=recentProducts(recent).map((slug,order)=>{
  const [title,sector,parts]=products[slug]
  const firms=new Set(parts.flatMap(row=>row[3].map(([id])=>id))).size
  return {slug,title,sector,count:parts.filter(([k])=>k!=='root').length,firms,order}
 })
 const movers=()=>trends.results.map(row=>{
  const top=row.quotes[0]
  return {...row,company:companyName(top.id),pct:top.pct,day:top.dayPct}
 })
 const maxFirms=Math.max(1,...viewed.map(r=>r.firms))
 const stopRecent=panel('recent','최근 본 제품',viewed,actions,'제품 탐색에서 완제품을 열면 여기에 표시돼요.')
 const renderMarket=()=>panel('trends','최근 주목받는 제품',movers(),trends.summary,trends.empty)
 let stopTrends=renderMarket()
 const stop=()=>{stopRecent();stopTrends()}
 const el=host.querySelector('.home-trends')
 const control=id=>Array.from(el.querySelectorAll('[data-home]')).find(b=>b.dataset.home===id)
 stop.snapshot=()=>({
  open:el.querySelector('[aria-expanded=true]')?.dataset.home,
  details:[...el.querySelectorAll('.quote-detail details')].map(d=>d.open),
  info:el.querySelector('.trend-summary details')?.open
 })
 function restore({open,details,info}){
  const summary=el.querySelector('.trend-summary details')
  if(info&&summary)summary.open=true
  if(open)control(open)?.click()
  el.querySelectorAll('.quote-detail details').forEach((d,i)=>{d.open=!!details[i]})
 }
 if(opts.expanded)restore(opts.expanded)
 stop.refresh=data=>{
  const top=el.scrollTop,sy=window.scrollY
  const expanded=stop.snapshot()
  const active=el.contains(document.activeElement)?document.activeElement:null
  const anchor=active?.closest('a')?.getAttribute('href')
  const focus=active?.dataset.home
  const detailFocus=[...el.querySelectorAll('.quote-detail summary')].indexOf(active)
  stopTrends()
  trends=highlights(data)
  stopTrends=renderMarket()
  restore(expanded)
  if(active){
   const target=focus?control(focus):anchor?[...el.querySelectorAll('a')].find(a=>a.getAttribute('href')===anchor):
     el.querySelectorAll('.quote-detail summary')[detailFocus]
   const fallback=el.querySelector('.trend-summary summary')||el.querySelector('.home-switch button')
   const next=target&&!target.disabled?target:fallback
   next?.focus({preventScroll:true})
  }
  el.scrollTop=top
  window.scrollTo(0,sy)
 }
 return stop

 function panel(key,title,items,info,empty){
  const market=key==='trends',storageKey='wmo-home-'+key
  const section=host.querySelector('.home-'+key)
  const pref=stored(storageKey,{})
  let size=pref?.size===4?4:9
  let table=typeof pref?.table==='boolean'?pref.table:market
  const cols=market?[['title','제품'],['company','관련 종목'],['day','전일 대비'],['pct','5거래일']]:
   [['title','제품'],['sector','분야'],['count','구성 항목'],['firms','관련 기업']]
  const defaultSort=market?'pct':'order',defaultDir=market?-1:1
  const previous=history.state?.home?.[key]
  let page=Number.isInteger(previous?.page)?previous.page:0
  let sort=cols.some(([k])=>k===previous?.sort)?previous.sort:defaultSort
  let dir=sort===previous?.sort&&previous?.dir===1?1:sort==='order'?1:-1
  let clearDetail
  const button=(id,label,body,attrs='')=>`<button type="button" data-home="${id}" aria-label="${label}" title="${label}" ${attrs}>${body}</button>`
  // Keep the track and both focusable buttons mounted while rows change.
  // The kit's shared thumb can then slide or reverse during a rapid click.
  section.innerHTML=`<div class="home-head"><h2 class="kit-heading">${title} <small class="kit-caption">${items.length}</small></h2>
   ${segment({className:'home-switch',label:title+' 보기 방식',name:'home',repeat:true,iconOnly:true,
    selected:table?'table':'cards',options:[
     {value:'table',label:'표 보기',icon:'table'},
     {value:'cards',label:'카드 보기',icon:'grid'}
    ]})}</div>`
  const heading=section.firstElementChild
  const track=heading.querySelector('.home-switch')
  const gridButton=heading.querySelector('[data-home=cards]')
  function card(row){
   const {slug,title:name,sector,company,pct}=row
   const photo=`<a class="catalog-tile" href="${href(slug)}" aria-label="${esc(name)} 제품 구조"><img loading="lazy" src="${thumb(slug)}" alt=""></a>`
   const caption=market?button('show-'+slug,esc(name)+' 관련 종목과 부품 보기',`<span>${esc(company)}</span>${move(pct)}${ic('chevron-down')}`,`class="quote-caption kit-caption" aria-expanded="false"`):`<span class="kit-caption">${esc(sector)}</span>`
   return `<article class="product-card" data-product="${slug}">${photo}
    <div class="marked-name"><a class="kit-label" href="${href(slug)}">${esc(name)}</a>${star(slug,'root',name)}</div>
    ${caption}</article>`
  }
  function line(row){
   const {slug,title:name,sector,count,firms,company,day,pct,quotes}=row
   const label=`<a href="${href(slug)}" class="home-name">${market?'':`<img loading="lazy" src="${thumb(slug)}" alt="">`}<span>${esc(name)}<small>${esc(market?company:sector)}</small></span></a>`
   if(!market)return `<tr><th scope="row"><div class="row-label">${label}${star(slug,'root',name)}</div></th>
    <td class="col-sector">${esc(sector)}</td><td data-num>${count}</td>
    <td data-num><a class="count-link" href="${href(slug,'supply/root/cards')}" aria-label="${esc(name)} 관련 기업 ${firms}곳">${bar(firms,maxFirms)}</a></td></tr>`
   const m=quotes[0]
   const expand=button('show-'+slug,esc(name)+' 관련 종목과 부품 보기',ic('chevron-right'),`class="expand-quote" aria-expanded="false"`)
   return `<tr data-product="${slug}"><th scope="row"><div class="row-label">${expand}${label}</div></th>
    <td class="col-company"><a class="home-company" href="${href(slug,'firms/'+m.id)}">${esc(company)}<small>${esc(m.symbol)}${quotes.length>1?' 외 '+(quotes.length-1)+'개':''}</small></a></td>
    <td data-num class="col-day">${move(day)}</td>
    <td data-num><div class="period">${spark(m,slug)}${move(pct)}</div></td></tr>`
  }
  function sheet(rows){
   const heads=cols.map(([k,name],i)=>`<th scope="col" class="col-${k}" ${i>1?'data-num':''} ${sort===k?'aria-sort="'+(dir>0?'ascending':'descending')+'"':''}>
    ${button('sort-'+k,name+' '+(sort===k&&dir>0?'내림차순':sort===k?'오름차순':i<2?'오름차순':'내림차순')+' 정렬',name+'<i aria-hidden="true"></i>')}</th>`).join('')
   return `<div class="kit-data home-data"><table class="kit-table" aria-label="${title}"><thead><tr>${heads}</tr></thead><tbody>${rows.map(line).join('')}</tbody></table></div>`
  }
  function paint(focus){
   const limit=table?9:size,pages=Math.ceil(items.length/limit)
   page=Math.max(0,Math.min(page,pages-1))
   const sorted=[...items].sort((a,b)=>dir*(typeof a[sort]==='string'?a[sort].localeCompare(b[sort],'ko'):a[sort]-b[sort]))
   const rows=sorted.slice(page*limit,(page+1)*limit)
   selectSegment(track,table?'table':'cards')
   gridButton.title=table?'카드 '+size+'개 보기':`현재 카드 ${size}개 · ${13-size}개로 변경`
   gridButton.setAttribute('aria-label',gridButton.title)
   gridButton.firstElementChild.dataset.icon=size===9?'grid-nine':'grid'
   const pager=pages>1?`<div class="home-pager">
    ${button('prev','이전 페이지',ic('chevron-left'),page===0?'disabled':'')}
    <span class="kit-caption" aria-live="polite">${page+1} / ${pages}</span>
    ${button('next','다음 페이지',ic('chevron-right'),page===pages-1?'disabled':'')}</div>`:''
   const sortedBy=cols.find(([k])=>k===sort)?.[1]
   const reset=sortedBy&&(sort!==defaultSort||dir!==defaultDir)
    ?button('reset',market?'5거래일 상승률순으로 복귀':'최근 본 순서로 복귀',
     `${esc(sortedBy)} ${dir>0?'↑':'↓'} ${ic('reset')} ${market?'상승률순':'최근순'}`,'class="home-reset kit-caption"'):''
   const body=!rows.length?`<p class="kit-body">${empty}</p>`:table?sheet(rows):`<div class="product-grid">${rows.map(card).join('')}</div>`
   clearDetail?.()
   section.dataset.view=table?'table':size
   while(heading.nextElementSibling)heading.nextElementSibling.remove()
   heading.insertAdjacentHTML('afterend',`<div class="home-tools">${info}${reset}${pager}</div>${body}`)
   attachLinks(section)
   section.scrollTop=0
   if(focus){
    let target=section.querySelector(`[data-home="${focus}"]`)
    if(target?.disabled)target=section.querySelector('.home-pager button:enabled')
    target?.focus({preventScroll:true})
    if(section.getBoundingClientRect().top<0)section.scrollIntoView({block:'start'})
   }
  }
  function expand(control,slug){
   const row=items.find(x=>x.slug===slug)
   const wasOpen=control.getAttribute('aria-expanded')==='true'
   clearDetail?.()
   section.querySelector('.quote-detail')?.remove()
   for(const b of section.querySelectorAll('[aria-expanded=true]')){
    b.setAttribute('aria-expanded','false')
    b.removeAttribute('aria-controls')
   }
   if(!wasOpen){
    const tile=control.closest('[data-product]')
    const detail=document.createElement(table?'tr':'div')
    detail.className='quote-detail'
    detail.id='info-'+slug
    detail.innerHTML=table?`<td colspan="4">${trends.item(row)}</td>`:trends.item(row)
    // Spanning hidden columns creates phantom cells in a fixed table.
    // Keep the detail on its product row even after a breakpoint change.
    const place=()=>{
     if(table){
      const n=[...section.querySelectorAll('thead th')].filter(th=>th.offsetWidth).length
      if(n&&detail.cells[0].colSpan!==n)detail.cells[0].colSpan=n
      if(!detail.isConnected)tile.after(detail)
     }else{
      const grid=tile.parentElement
      const cols=getComputedStyle(grid).gridTemplateColumns.split(' ').length
      const tiles=[...grid.querySelectorAll('.product-card')]
      const last=tiles[Math.min(tiles.length,cols*(1+Math.floor(tiles.indexOf(tile)/cols)))-1]
      if(last.nextElementSibling!==detail)last.after(detail)
     }
    }
    place()
    const resize=new ResizeObserver(place)
    resize.observe(section)
    control.setAttribute('aria-expanded','true')
    control.setAttribute('aria-controls',detail.id)
    clearDetail=()=>resize.disconnect()
    detail.scrollIntoView({block:'nearest'})
   }
  }
  function click(e){
   const b=e.target.closest('[data-home]')
   if(!b)return
   const op=b.dataset.home
   if(op.startsWith('show-'))return expand(b,op.slice(5))
   if(op==='table'&&table)return
   if(op==='prev'||op==='next')page+=op==='next'?1:-1
   else if(op==='reset'){sort=defaultSort;dir=defaultDir;page=0}
   else if(op.startsWith('sort-')){
    const col=op.slice(5)
    dir=sort===col?-dir:typeof items[0][col]==='string'?1:-1
    sort=col;page=0
   }else{
    const offset=page*(table?9:size)
    if(op==='cards'&&!table)size=size===4?9:4
    table=op==='table'
    page=Math.floor(offset/(table?9:size))
    save(storageKey,{size,table})
   }
   paint(op==='reset'?(table?'table':'cards'):op)
   history.replaceState({...history.state,home:{...history.state?.home,[key]:{page,sort,dir}}},'')
  }
  paint()
  section.addEventListener('click',click)
  return ()=>{clearDetail?.();section.removeEventListener('click',click)}
 }
}
