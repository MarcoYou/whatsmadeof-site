// explore.js defines the classic-script globals views and places. Keep the
// exported name out of this module's lexical scope so both stay accessible.
export { renderPlaces as places }

function element(tag, className, text) {
  const el = document.createElement(tag)
  if (className) el.className = 'sgp-' + className
  if (text != null) el.textContent = text
  return el
}

function button(className, text, action) {
  const el = element('button', className, text)
  el.type = 'button'
  el.onclick = action
  return el
}

function picker(label, entries, initial, change) {
  const select = element('select', 'select')
  select.setAttribute('aria-label', label)
  for (const [key, name] of entries) select.add(new Option(name, key))
  select.value = initial
  select.onchange = () => change(select.value)
  return select
}

function options(label, entries, initial, change) {
  const group = element('div', 'choices')
  group.setAttribute('role', 'group')
  group.setAttribute('aria-label', label)
  for (const [id, name] of entries) {
    const item = button('option', name, () => {
      for (const other of group.children) other.setAttribute('aria-pressed', other === item)
      change(id)
    })
    item.setAttribute('aria-pressed', initial === id)
    group.append(item)
  }
  return group
}

function productList(ids, { slug, choose, products, icon }) {
  const list = element('div', 'products')
  for (const id of ids) {
    const row = button('product', '', () => choose(id))
    if (id === slug) row.setAttribute('aria-current', 'true')
    const thumb = element('img', 'thumb')
    thumb.alt = ''
    thumb.loading = 'lazy'
    thumb.src = new URL('./supply/thumbs/' + id + '.webp', import.meta.url)
    row.append(thumb, element('span', '', products[id][0]))
    row.insertAdjacentHTML('beforeend', icon('chevron-right'))
    list.append(row)
  }
  return list
}

function showScenes(pane, context) {
  const { slug, products, state = {} } = context
  const ids = id => places[id][3].split(' ').filter(key => Object.hasOwn(products, key))
  const groups = Object.entries(views).map(([key, [name, points]]) => {
    const pins = points.map(([id]) => id).filter(id => ids(id).length)
    return { key, name, pins }
  }).filter(group => group.pins.length)
  const contains = id => ids(id).includes(slug)
  const initial = groups.find(group => group.key === state.scene)
    || groups.find(group => group.pins.some(contains)) || groups[0]
  const body = element('div', 'body')
  const select = picker('풍경 선택', groups.map(g => [g.key, g.name]), initial.key, draw)
  pane.append(select, body)

  function draw(key) {
    const { pins } = groups.find(g => g.key === key)
    const pin = (state.scene === key && pins.includes(state.pin)) ? state.pin : pins.find(contains) || pins[0]
    state.scene = key
    const detail = element('div', 'body')
    detail.setAttribute('aria-live', 'polite')
    body.replaceChildren()
    // Only these views have a static preview in the public scene catalogue.
    if (['campus','clinic','farm','lab','lng','ocean','orbit','port','rail','renewable','works'].includes(key)) {
      const img = element('img', 'scene')
      img.src = new URL('../scenes/' + key + '.jpg', import.meta.url)
      img.alt = ''
      body.append(img)
    }
    function showPin(id) {
      state.pin = id
      const keys = ids(id)
      detail.replaceChildren(element('p', 'note', places[id][2]),
        element('strong', 'label', '관련 제품 · ' + keys.length), productList(keys, context))
    }
    body.append(options('장소와 설비', pins.map(id => [id, places[id][0]]), pin, showPin), detail)
    showPin(pin)
  }
  draw(initial.key)
}

// The globe publishes a JSON object as a classic script. Read just its data,
// without executing it or loading the full map and its rendering libraries.
async function readAtlas() {
  const response = await fetch(new URL('../globe-data.js', import.meta.url))
  if (!response.ok) throw new Error('globe-data ' + response.status)
  const source = await response.text()
  return JSON.parse(source.replace(/^\s*const\s+atlas\s*=\s*/, '').replace(/;\s*$/, ''))
}

const related = {
  dram: ['semiconductor-ddr5-rdimm'],
  memory: ['semiconductor-hbm', 'semiconductor-hbm4'],
  battery: ['battery-ncm-pouch', 'battery-lfp-pouch', 'battery-lfp-ess', 'automotive-pack', 'battery-process'],
  phone: ['electronics-phone'],
  tire: ['automotive-platform', 'automotive-tesla-model-y'],
  silicon: ['renewable-solar', 'ai-wafer']
}

const sources = {
  kr: '한국 관세청 · 수출 FOB · HSK',
  jp: '일본 구레 세관 · 수출 개수 · 품목',
  psa: '필리핀 PSA · 가공 후 IC 수출 FOB · PSCC',
  un: 'UN Comtrade · 수입 CIF · HS'
}

function tradeRow(row, year) {
  const { start, end, code, kind, months, values, unit } = row
  const countries = { KR:'한국', PH:'필리핀', US:'미국', VN:'베트남', HK:'홍콩', TW:'대만',
    CN:'중국', SG:'싱가포르', JP:'일본', KURE:'일본 구레', PL:'폴란드', HU:'헝가리', MY:'말레이시아' }
  const route = (countries[start] || start) + ' → ' + (countries[end] || end)
  const amount = values[year] == null ? '미수록' :
    values[year].toLocaleString('ko-KR', {maximumFractionDigits: 2}) + (unit === 'NO' ? '개' : '달러')
  const basis = sources[kind] + ' ' + code + (months ? ' · 신고된 ' + months[year] + '개월 합계' : '')
  const line = element('div', 'route')
  line.append(element('span', '', route), element('strong', 'value', amount), element('small', 'meta', basis))
  return line
}

function showWorld(pane, { years, products: goods }, context) {
  const { state = {} } = context
  const keys = Object.keys(goods)
  let key = keys.includes(state.goods) ? state.goods : keys.find(k => related[k]?.includes(context.slug)) || keys[0]
  let year = years.includes(state.year) ? years.indexOf(state.year) : years.length - 1
  const controls = element('div', 'controls')
  const body = element('div', 'body')
  body.setAttribute('aria-live', 'polite')
  const choices = Object.entries(goods).map(([id, item]) => [id, item.title])
  controls.append(picker('교역 품목', choices, key, value => { key = value; draw() }),
    options('신고 연도', years.map((y, i) => [i, y]), year, value => { year = value; draw() }))
  pane.replaceChildren(controls, body)

  function draw() {
    state.goods = key
    state.year = years[year]
    const { note, rows, sites } = goods[key]
    const table = element('div', 'routes')
    table.append(...rows.map(row => tradeRow(row, year)))
    const plants = element('div', 'plants')
    for (const [name, city, , , , task] of sites) {
      const site = element('div', 'site')
      site.innerHTML = context.icon('pin')
      site.append(element('span', '', name + ' · ' + city), element('small', 'meta', task))
      plants.append(site)
    }
    body.replaceChildren(element('p', 'note', note),
      element('strong', 'label', years[year] + '년 대표 교역 경로 · ' + rows.length), table,
      element('strong', 'label', '관련 생산 거점 · ' + sites.length), plants,
      element('p', 'note', '국가별 교역 통계로 개별 공장의 거래량이나 납품처를 확인할 수 없습니다.'))
    const ids = (related[key] || []).filter(id => Object.hasOwn(context.products, id))
    if (ids.length) body.append(element('strong', 'label', '관련 제품'), productList(ids, context))
    const name = context.products[context.slug]?.[0] || '현재 제품'
    body.append(button('more', name + ' · 부품별 공급망', () => context.open('supply')))
  }
  draw()
}

async function renderPlaces(host, kind, context) {
  const pane = element('div', 'pane')
  host.replaceChildren(pane)
  if (kind === 'scenes') {
    showScenes(pane, context)
    return
  }
  pane.append(element('p', 'note', '품목별 교역 자료를 불러오는 중입니다.'))
  let atlas
  try {
    atlas = await readAtlas()
  } catch {
    pane.replaceChildren(element('p', 'note', '교역 자료를 불러오지 못했습니다.'),
      button('more', '다시 시도', () => renderPlaces(host, kind, context)))
    return
  }
  showWorld(pane, atlas, context)
}
