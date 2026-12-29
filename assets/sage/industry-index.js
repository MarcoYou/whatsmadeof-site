import data from './industry-data.js?v=depth1'
import supply from './supply/index.js?v=depth1'

export const types = {sector:'분야',scene:'풍경',place:'설비',page:'구조도',part:'부품',material:'소재',company:'기업'}
export const badges = {page:'직접 근거',material:'소재 표기',typical:'대표 단면',uses:'운전 중 사용',options:'대안 소재'}
export const normalize = s => s.normalize('NFC').toLowerCase().replace(/[\s·._-]+/g,'')

// Pages are distinct drawings, even when two drawings share a catalogue card.
// Both directions of every link share the very same supporting records.
export function buildIndex({objects,views,places,viewGroups,lines,SECTORS}) {
  const nodes = new Map()
  function add(type,key,label,extra={}) {
    const id = type+'/'+key
    if(nodes.has(id))return nodes.get(id)
    const node={id,type,label,neighbors:new Map(),...extra}
    nodes.set(id,node)
    return node
  }
  function connect(from,to,record) {
    const a=nodes.get(from), b=nodes.get(to)
    if(!a||!b)throw Error('연결 대상 누락 '+from+' '+to)
    if(a===b)return
    if(!a.neighbors.has(b)){
      const records=[]
      a.neighbors.set(b,records)
      b.neighbors.set(a,records)
    }
    if(record)a.neighbors.get(b).push(record)
  }
  // The family dictionary also names entries used only by the hierarchy.
  // Only draw vertices for families referenced by this particular map.
  const mapped=new Set(Object.values(data.pages).flatMap(rows=>rows.flatMap(row=>row[2])))
  for(const [k,label] of Object.entries(data.parts))if(mapped.has('part/'+k))add('part',k,label)
  for(const [k,label] of Object.entries(data.materials))add('material',k,label)
  for(const [k,[label,ticker]] of Object.entries(data.companies))add('company',k,label,{subtitle:ticker})
  for(const sector of SECTORS){
    if(sector.slug==='export')continue // thematic list, not an industry
    const group=add('sector',sector.slug,sector.name,{url:'#'+sector.slug,action:'목록 보기'})
    for(const card of sector.items)for(const variant of card.vars||[card]){
      if(variant.soon||!variant.url)continue
      const slug=variant.url.replace(/\.html$/,'')
      if(!objects.has(slug))continue
      const label=slug==='semiconductor-hbm'?'HBM3E 8단':slug==='semiconductor-hbm4'?'HBM4':
        variant.n?card.t.split(' (')[0]+' · '+variant.n:card.t
      const page=add('page',slug,label,{url:variant.url,action:'구조도 열기',subtitle:card.group,
        art:card.svg,alias:[card.product,card.keywords,card.t].join(' ')})
      connect(group.id,page.id)
    }
  }
  for(const [key,[label,points]] of Object.entries(views)){
    const group=Object.values(viewGroups).find(([,members])=>Object.hasOwn(members,key))
    const scene=add('scene',key,group?group[0]+' · '+group[1][key]:label,{url:'#scene/'+key,action:'풍경 열기'})
    for(const [place] of points){
      const [name,,description,items]=places[place]
      const spot=add('place',place,name,{description,url:scene.url+'/'+place,action:'풍경 열기'})
      connect(scene.id,spot.id)
      for(const product of new Set(items.split(' ').filter(Boolean)))connect(spot.id,'page/'+product)
    }
  }
  for(const [id,key] of Object.entries(lines))connect('place/'+id,'scene/'+key)
  for(const [slug,rows] of Object.entries(data.pages)){
    const page='page/'+slug
    for(const [layer,name,ids,refs,opens] of rows){
      const record={page,layer,name,ids,refs}
      for(const id of ids){
        connect(page,id,id.startsWith('material/')?{...record,kind:'material'}:record)
      }
      // A linked drawing is not evidence that it contains the referring part.
      for(const to of opens)connect(page,'page/'+to,{...record,link:true})
      for(const [target,kind,where,quote] of refs){
        const proof={...record,kind,where,quote}
        connect(page,target,proof)
        for(const from of ids)connect(from,target,proof)
      }
    }
  }
  for(const [slug,roles] of Object.entries(data.roles)){
    const page='page/'+slug
    for(const [company,badge,subject,role,route] of roles){
      connect(page,'company/'+company,{page,badge,subject,role,url:slug+'.html?supply='+route})
      nodes.get(page).supply=slug+'.html?supply='+route.split('/')[0]
    }
  }
  // Product-specific evidence is scoped to the exact part and diagram.
  // The historic detailed routes keep their original company identifiers.
  const legacy={'삼성전자':'samsung','삼성전기':'samsung-sem',Amkor:'amkor',TSMC:'tsmc',
    MediaTek:'mediatek',NVIDIA:'nvidia','SK하이닉스':'sk-hynix'}
  for(const [slug,[title,,rows]] of Object.entries(supply.products)){
    if(slug==='battery-process')continue // separate five-stage process, not a drawing
    const page='page/'+slug
    nodes.get(page).chain='supply.html?product='+slug
    for(const [key,name,,edges] of rows){
      const parts=key.includes('-')?data.pages[slug].filter(item=>item[1]===name):[]
      const ids=parts.length===1?parts[0][2].filter(x=>x.startsWith('part/')):[]
      for(const [id,badge,role] of edges){
        const [label,ticker]=supply.companies[id]
        const company=add('company',legacy[label]||id.toLowerCase(),label,{subtitle:ticker})
        company.url='supply.html?maker='+id
        company.action='기업별 공급망'
        const record={page,badge,subject:key==='root'?title:title+' · '+name,name,role,
          url:slug+'.html?chain='+key+'&maker='+id}
        connect(page,company.id,record)
        if(ids.length===1)connect(ids[0],company.id,record)
      }
    }
  }
  for(const n of nodes.values()){
    const variants=n.type==='part'?[...n.neighbors.values()].flat().map(r=>r.name):[]
    if(n.type==='part' && !n.subtitle)n.subtitle=[...n.neighbors.keys()].find(k=>k.type==='page')?.label
    n.search=normalize([n.label,n.id.split('/')[1],n.alias,n.subtitle,...variants].join(' '))
  }
  return nodes
}
