'use strict'
// One public page graph per diagram. A maker's role and evidence belong
// to a specific part. The company directory is a separate view.
;(() => {
  const data = window.WMChain
  if (!data?.page?.nodes?.root || document.getElementById('sgChain')) return
  const {page, titles, companies, slug} = data
  const {nodes} = page
  const stages = slug === 'battery-process'
  const layers = window.wmoParts?.LAYERS
  const tiles = [...document.querySelectorAll('#lane button')]
  const legacy = document.getElementById('sgSupply')
  const precision = document.querySelector('.sg-supply-open')
  let originalTitle = document.title
  const byKey = k => Object.hasOwn(nodes, k) && nodes[k]
  const edges = k => (nodes[k].edges || []).filter(e => Object.hasOwn(companies, e.id))
  const name = k => k === 'root' ? page.title : nodes[k].name.replace(/^[①-⑳]\s*/, '')
  const parent = k => k.includes('-') ? k.split('-')[0] : 'root'
  const children = k => Object.keys(nodes).filter(id => id !== 'root' && parent(id) === k)
  function makers(k) {
    return new Set([k, ...children(k)].flatMap(id => edges(id).map(e => e.id)))
  }
  const el = (tag, cls, text) => {
    const node = document.createElement(tag)
    if (cls) node.className = cls
    if (text) node.textContent = text
    return node
  }
  function anchor(href, label, cls) {
    const a = el('a', cls, label)
    a.href = href
    return a
  }
  function route(k, id) {
    const url = new URL(location.href)
    for (const p of ['chain', 'maker', 'supply']) url.searchParams.delete(p)
    if (k) url.searchParams.set('chain', k)
    if (id) url.searchParams.set('maker', id)
    return url
  }
  function link(k, label, cls, id) {
    const a = anchor(route(k, id), label, cls)
    a.dataset.chain = k
    if (id) a.dataset.maker = id
    return a
  }
  function source(section, label, url) {
    if (!/^https?:\/\//i.test(url) && !/^[a-z0-9-]+\.html(?:#[a-z0-9_-]+)?$/i.test(url)) return
    let target
    try { target = new URL(url, location.href) } catch { return }
    const a = anchor(target.href, label || target.hostname, 'sc-text sc-source')
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
    a.setAttribute('aria-label', a.textContent + ' (새 창)')
    section.append(a)
  }

  const trigger = link('root', stages ? '공정별 공급망' : '부품별 공급망', 'sg-chain-open')
  trigger.setAttribute('aria-haspopup', 'dialog')
  trigger.setAttribute('aria-controls', 'sgChain')
  if (stages) document.querySelector('header nav').prepend(trigger)
  else (precision || document.getElementById('sw')).before(trigger)
  const dialog = el('dialog')
  dialog.id = 'sgChain'
  dialog.setAttribute('aria-labelledby', 'sgChainTitle')
  document.body.append(dialog)
  function section(label) {
    const s = el('section')
    s.append(el('h3', '', label))
    return s
  }

  // Keep all fragments of one physical part together for hover and drill-in,
  // but paint them in the same order as the original diagram.
  function draw(figure, k, canOpen) {
    const art = el('div', 'sc-art')
    const caption = el('figcaption')
    figure.append(art, caption)
    if (stages) {
      for (const [i, tile] of tiles.entries()) {
        const id = 'L' + i
        if (k !== 'root' && k !== id) continue
        const img = tile.querySelector('img').cloneNode()
        if (canOpen) {
          const a = link(id)
          a.setAttribute('aria-label', name(id))
          a.append(img)
          art.append(a)
        } else art.append(img)
      }
    } else if (layers) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
      svg.setAttribute('aria-hidden', 'true')
      const pieces = []
      for (const [i, layer] of layers.entries()) {
        const group = 'L' + i
        for (const [j, part] of layer.subs.entries()) {
          const id = group + '-' + j
          if (k !== 'root' && k !== group && k !== id) continue
          for (const g of part.frags || part.g?.frags || [part.g]) {
            if (!(g instanceof SVGElement) || g.closest('.o-asm')) continue
            pieces.push({g, target:k === 'root' ? group : id})
          }
        }
      }
      pieces.sort((a,b) => a.g.compareDocumentPosition(b.g) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)
      for (const {g, target} of pieces) {
        const copy = g.cloneNode(true)
        for (const attr of ['class', 'id', 'style']) copy.removeAttribute(attr)
        if (k === 'root') copy.style.transform = g.style.transform
        copy.querySelectorAll('.oa,.shell-op,.selbox').forEach(n => n.remove())
        copy.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'))
        if (canOpen && byKey(target)) copy.dataset.piece = target
        svg.append(copy)
      }
      art.append(svg)
      const b = svg.getBBox()
      if (!b.width || !b.height) { figure.remove(); return }
      const pad = Math.max(b.width, b.height) * .055 + 1
      svg.setAttribute('viewBox', [b.x-pad,b.y-pad,b.width+pad*2,b.height+pad*2].join(' '))
    }
    const hint = canOpen ? (stages ? '그림에서 공정을 선택하세요' : '그림에서 부품을 선택하세요') : name(k)
    caption.textContent = hint
    if (!canOpen) return
    const rows = dialog.querySelectorAll('.sc-part')
    const fragments = art.querySelectorAll('[data-piece], a[data-chain]')
    let active
    function highlight(id) {
      if (active === id) return
      active = id
      caption.textContent = id ? name(id) : hint
      for (const p of fragments) p.classList.toggle('sc-dim', !!id && (p.dataset.piece || p.dataset.chain) !== id)
      for (const a of rows) a.classList.toggle('sc-active', a.dataset.chain === id)
    }
    art.onpointermove = e => {
      const d = e.target.closest('[data-piece],[data-chain]')?.dataset
      highlight(d?.piece || d?.chain)
    }
    art.onpointerleave = () => highlight()
    for (const a of rows) {
      a.onpointermove = a.onfocus = () => highlight(a.dataset.chain)
      a.onpointerleave = a.onblur = () => highlight()
    }
  }

  function breadcrumb(k, maker) {
    const top = el('div', 'sc-top')
    const nav = el('nav')
    nav.setAttribute('aria-label', '공급망 탐색 경로')
    const trail = ['root']
    if (k.includes('-')) trail.push(parent(k))
    if (k !== 'root') trail.push(k)
    for (const id of trail) {
      const current = id === k && !maker
      nav.append(current ? el('b', '', name(id)) : link(id, name(id)))
    }
    if (maker) nav.append(el('b', '', maker.name))
    nav.lastChild.setAttribute('aria-current', 'page')
    const close = el('button', 'sc-close', '×')
    close.type = 'button'
    close.setAttribute('aria-label', '공급망 닫기')
    close.onclick = dismiss
    top.append(nav, close)
    return top
  }

  function parts(keys) {
    const group = section(stages ? '제조 순서' : '구성 부품')
    keys.forEach((key, i) => {
      const a = link(key, '', 'sc-row sc-part')
      const count = makers(key).size
      const sub = children(key).length
      const info = el('span')
      info.append(el('b', '', name(key)))
      const meta = []
      if (sub) meta.push('하위 부품 ' + sub + '개')
      if (count) meta.push('관련 기업 ' + count + '곳')
      if (!sub && nodes[key].links?.length) meta.push('관련 구조도 ' + nodes[key].links.length + '건')
      else if (!sub && nodes[key].materials?.length) meta.push('주요 소재 ' + nodes[key].materials.length + '개')
      if (meta.length) info.append(el('small', '', meta.join(' · ')))
      a.append(el('span', 'sc-index', String(i + 1).padStart(2,'0')), info)
      group.append(a)
    })
    return group
  }
  const verified = kind => ['분해 확인','공식 확인','계약 확인'].includes(kind)
  const badge = kind => el('span', 'sc-badge' + (verified(kind) ? '' : ' sc-example'), kind)
  function roles(k, id) {
    const all = edges(k)
    const group = section(id ? (stages ? '이 공정과의 관계' : k === 'root' ? '이 제품과의 관계' : '이 부품과의 관계') : '관련 기업과 역할')
    if (!all.length) {
      const empty = stages ? '이 공정에 참여하는 기업은 별도 확인이 필요합니다.' :
        k === 'root' ? '제품 제조사는 별도 확인이 필요합니다.' : '이 부품의 제조사는 별도 확인이 필요합니다.'
      group.append(el('p', 'sc-muted', empty))
      // Parent relationships are navigation, never inherited evidence.
      if (k !== 'root') {
        const context = edges(parent(k)).length ? parent(k) : 'root'
        const ids = [...new Set(edges(context).map(e => e.id))].slice(0,3)
        if (ids.length) {
          const links = section('상위 ' + (stages ? '공정' : context === 'root' ? '제품' : '부품') + '의 관련 기업')
          links.className = 'sc-context'
          for (const id of ids) links.append(link(context, name(context) + ' · ' + companies[id].name, 'sc-text', id))
          group.append(links)
        }
      }
      return group
    }
    const scoped = id ? all.filter(e => e.id === id) : all
    if (scoped.some(e => /예시|제품군|관련/.test(e.kind)) && !(id && scoped.some(e => verified(e.kind)))) {
      group.append(el('p', 'sc-note', '제품군·예시·관련 공정 표시는 이 모델에 대한 납품을 뜻하지 않습니다.'))
    }
    // Keep separate claims. A matching product filing must not hide an
    // explicit qualification about the supplier of the selected model.
    const grouped = new Map()
    for (const edge of all) {
      if (!grouped.has(edge.id)) grouped.set(edge.id, [])
      const claims = grouped.get(edge.id)
      if (edge.kind.includes('미확인')) claims.unshift(edge)
      else claims.push(edge)
    }
    if (id) {
      const company = companies[id]
      for (const edge of grouped.get(id)) {
        const item = el('div', 'sc-evidence')
        item.append(badge(edge.kind), el('b', '', edge.role))
        if (edge.note) item.append(el('p', '', edge.note))
        if (edge.kind === '도감 예시') source(item, '사이트 제품 자료', edge.url || slug + '.html')
        else {
          const url = edge.url || company.url
          source(item, /^https?:\/\/dart\.fss\.or\.kr\//i.test(url) ? 'DART 공시 원문 보기' : '근거 원문 보기', url)
        }
        group.append(item)
      }
      group.append(anchor('supply.html?maker=' + encodeURIComponent(id), '공급망 지도에서 ' + company.name + ' 보기', 'sc-text sc-map'))
      group.append(link(k, '← ' + name(k) + ' 보기', 'sc-back'))
    } else {
      for (const claims of grouped.values()) {
        const edge = claims[0]
        const a = link(k, '', 'sc-row sc-company', edge.id)
        const info = el('span')
        const more = claims.length - 1
        info.append(el('b', '', companies[edge.id].name), el('small', '', edge.role + (more ? ' 외 ' + more + '건' : '')))
        a.append(badge(edge.kind), info)
        group.append(a)
      }
    }
    return group
  }
  function related(k) {
    const group = section('관련 구조도')
    for (const other of nodes[k].links || []) {
      if (other !== slug && /^[a-z0-9-]+$/.test(other) && Object.hasOwn(titles, other))
        group.append(anchor(other + '.html?chain=root', titles[other], 'sc-text'))
    }
    return group
  }
  function peers(k) {
    const group = section('같은 종류의 부품을 쓰는 구조도')
    for (const peer of nodes[k].peers || []) {
      if (peer.slug === slug || !/^[a-z0-9-]+$/.test(peer.slug) || !/^L\d+(?:-\d+)?$/.test(peer.key)) continue
      group.append(anchor(peer.slug + '.html?chain=' + peer.key, peer.title, 'sc-text'))
    }
    return group
  }
  function materials(k) {
    const group = section('주요 소재')
    const basis = {typical:'일반적인 예', diagram:'구조도 기준', page:'제품 자료 기준'}
    for (const m of nodes[k].materials || []) {
      const row = el('div', 'sc-material')
      row.append(el('b', '', m.name), ' · ' + (basis[m.basis] || '참고'))
      if (m.quote) row.append(el('span', 'sc-muted', m.quote))
      group.append(row)
    }
    return group
  }

  function render() {
    const params = new URL(location.href).searchParams
    const k = params.get('chain')
    if (!byKey(k) || legacy?.open) {
      if (dialog.open) {
        dialog.close()
        dialog.replaceChildren()
        if (!legacy?.open) {
          document.title = originalTitle
          if (document.activeElement === document.body) trigger.focus({preventScroll:true})
        }
      }
      return
    }
    const requestedMaker = params.get('maker')
    const id = edges(k).find(e => e.id === (requestedMaker==='co-05c69f261a'?'co-9804940d18':requestedMaker))?.id
    const maker = id && companies[id]
    const keys = children(k)
    const body = el('div', 'sc-body')
    const main = el('div', 'sc-main')
    const info = el('div', 'sc-info')
    const label = maker ? [maker.code, name(k)].filter(Boolean).join(' · ') : k === 'root' ? trigger.textContent : name(parent(k))
    const lead = el('div', 'sc-label')
    lead.append(el('span', '', label))
    const companiesBlock = roles(k, id)
    if (!maker && keys.length && edges(k).length) {
      const count = new Set(edges(k).map(e => e.id)).size
      const jump = el('button', 'sc-jump', '관련 기업 ' + count + '곳 ↓')
      const heading = companiesBlock.firstChild
      heading.tabIndex = -1
      heading.id = 'sgChainCompanies'
      jump.type = 'button'
      jump.setAttribute('aria-controls', heading.id)
      jump.onclick = () => {
        heading.focus({preventScroll:true})
        heading.scrollIntoView({block:'start'})
      }
      lead.append(jump)
    }
    const title = el('h2', '', maker?.name || name(k))
    title.id = 'sgChainTitle'
    title.tabIndex = -1
    if (!dialog.open) originalTitle = document.title
    document.title = title.textContent + ' · 공급망 · WhatsMadeOf'
    const figure = el('figure')
    main.append(lead, title)
    if (k === 'root' && !maker && page.model) main.append(el('p', 'sc-muted sc-model', '도면 기준 모델 · ' + page.model))
    // A company profile can describe an unrelated product on another page.
    // Keep this screen scoped to the selected drawing and its own evidence.
    if (nodes[k].spec) main.append(el('p', 'sc-summary', (maker ? '도면 설명 · ' : '') + nodes[k].spec))
    main.append(figure)
    if (precision) {
      const url = route()
      url.searchParams.set('supply', new URL(precision.href).searchParams.get('supply'))
      main.append(anchor(url, precision.textContent.replace('공급망', '정밀 보기'), 'sc-text sc-precision'))
    }
    if (!maker && keys.length) info.append(parts(keys))
    info.append(companiesBlock)
    if (!maker) {
      for (const group of [related(k), materials(k), peers(k)]) if (group.childElementCount > 1) info.append(group)
      const refs = el('details')
      refs.append(el('summary'))
      for (const [title, url] of page.refs || []) source(refs, title, url)
      refs.firstChild.textContent = '제품 자료 ' + (refs.childElementCount - 1) + '건'
      if (refs.childElementCount > 1) info.append(refs)
    }
    if (!maker) info.append(anchor('supply.html', '공급망 지도에서 찾기', 'sc-text sc-map'))
    const board = slug === 'space-starship' ? 'starship' : slug
    const path = board + '/' + (k === 'root' ? 'L0' : k) + (k.includes('-') ? '?view=tree' : '')
    info.append(anchor('explore.html#sage/' + path, stages ? '공정 순서 보기' : '구조도에서 보기', 'sc-text'))
    body.append(main, info)
    dialog.replaceChildren(breadcrumb(k, maker), body)
    if (!dialog.open) dialog.showModal()
    draw(figure, k, !maker && keys.length)
    title.focus({preventScroll:true})
  }

  let closing = false
  function visit(k, id) {
    if (!byKey(k) || legacy?.open || closing) return
    const next = route(k, id)
    if (location.href === next.href) return
    const steps = (history.state?.chainSteps || 0) + 1
    history.pushState({...history.state, chainSteps: steps}, '', next)
    render()
  }
  function dismiss() {
    if (closing) return
    const steps = history.state?.chainSteps
    if (steps > 0) {
      closing = true
      history.go(-steps)
    } else {
      history.replaceState(history.state, '', route())
      render()
    }
  }
  addEventListener('popstate', () => {
    if (closing) {
      closing = false
      if (new URL(location.href).searchParams.has('chain')) history.replaceState(history.state,'',route())
    }
    render()
  })
  const plain = e => !e.defaultPrevented && !e.button && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey
  function follow(e) {
    if (!plain(e)) return
    const a = e.target.closest('[data-chain],[data-piece]')
    if (!a) return
    e.preventDefault()
    visit(a.dataset.chain || a.dataset.piece, a.dataset.maker)
  }
  trigger.addEventListener('click', follow)
  dialog.addEventListener('click', follow)
  dialog.addEventListener('cancel', e => { e.preventDefault(); dismiss() })
  dialog.addEventListener('keydown', e => { if (e.key === 'Escape') e.stopPropagation() })

  // Run after the renderer and the seven curated paths. Opening a part still
  // selects it on the original diagram, ready when the dialog is dismissed.
  if (legacy) {
    function addOverview() {
      const links = legacy.querySelector('.sp-info')
      if (links && !links.querySelector('.sc-overview'))
        links.prepend(anchor(route('root'), '제품 전체 공급망 →', 'sc-overview'))
    }
    new MutationObserver(addOverview).observe(legacy, {childList:true})
    addOverview()
  }
  if (stages) {
    tiles.forEach((tile, i) => {
      tile.setAttribute('aria-haspopup', 'dialog')
      tile.addEventListener('click', e => { if (plain(e)) visit('L' + i) })
    })
  } else {
    const tray = document.querySelector('#sageBoard .sg-tray')
    for (const row of tray?.querySelectorAll('[data-part],[data-key]') || []) {
      row.setAttribute('aria-haspopup', 'dialog')
      if (row.dataset.part) row.dataset.why = '그림에서 이 부품을 선택하고 공급망을 엽니다.'
    }
    tray?.addEventListener('click', e => {
      const row = e.target.closest('[data-part],[data-key]')
      if (row && plain(e)) visit(row.dataset.part || row.dataset.key)
    })
    for (const [i, layer] of layers.entries()) {
      for (const [j, part] of layer.subs.entries()) {
        for (const g of part.frags || part.g?.frags || [part.g]) {
          g?.addEventListener('click', e => { if (plain(e)) visit('L' + i + '-' + j) })
        }
      }
    }
    document.querySelector('.side.right')?.addEventListener('click', e => {
      const item = e.target.closest('.fill[data-s], summary[data-s]')
      if (!item || !plain(e) || item.closest('details[open]')) return
      const index = item.closest('.panel')?.dataset.p || window.wmoParts.state.sel
      visit('L' + (index - 1) + '-' + item.dataset.s)
    })
    // Only successful search choices call preventDefault and update state.
    // Let the existing search handle matching, IME, and arrow navigation.
    function openSelection() {
      const {sel,sub} = window.wmoParts.state
      if (sel) visit('L' + (sel - 1) + (sub >= 0 ? '-' + sub : ''))
    }
    document.getElementById('sq')?.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.defaultPrevented && !e.isComposing) openSelection()
    })
    document.getElementById('sr')?.addEventListener('mousedown', e => {
      if (!e.button && e.target.closest('[data-i]') && e.defaultPrevented) openSelection()
    })
  }
  render()
})()
