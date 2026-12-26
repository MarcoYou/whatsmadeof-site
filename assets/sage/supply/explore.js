'use strict'
// Only products with a reviewed relationship graph get the extra entry point.
// Keep names stable in URLs. An edge is evidence for a role on one product,
// never a blanket claim that the company supplies every variant.
;(() => {
  const pages = {
    'ai-dgx-spark': ['gb10', 'DGX 스파크', 'GB10'],
    'ai-superchip': ['superchip', 'CPU·GPU 통합 모듈', 'GB200'],
    'ai-gpu': ['gpu', 'GPU 연산 다이', 'GPU'],
    'ai-substrate': ['substrate', '기판 구조도', 'FC-BGA'],
    'semiconductor-cowos': ['cowos', 'B200 패키지', 'CoWoS-L'],
    'semiconductor-hbm': ['hbm', 'HBM 구조도', 'HBM'],
    'semiconductor-hbm4': ['hbm4', 'HBM4 구조도', 'HBM4']
  }
  const page = pages[location.pathname.split('/').pop().replace(/\.html$/, '')]
  const header = document.querySelector('body > header > div')
  const api = window.wmoParts
  if (!Array.isArray(page) || !header || !api?.LAYERS?.length || document.getElementById('sgSupply')) return
  const [root, product, short] = page
  const sources = {
    whitepaper: ['NVIDIA · GB10 백서 2–4쪽, 표 1', 'https://www.nvidia.com/content/dam/en-zz/Solutions/dgx-spark/nvidia-gb10-superchip-whitepaper.pdf'],
    spark: ['NVIDIA · DGX Spark 사양', 'https://docs.nvidia.com/dgx/dgx-spark/hardware.html'],
    teardown: ['ChargerLAB · 4TB 분해 사진, 2026.04.30', 'https://www.chargerlab.com/teardown-of-nvidia-dgx-spark-4tb/'],
    lpddr: ['SK하이닉스 · GTC 전시, 2026.03.17', 'https://news.skhynix.co.kr/gtc-2026-exhibition-booth/'],
    dram: ['삼성전자 · LPDDR5X 제품', 'https://semiconductor.samsung.com/kr/dram/lpddr/lpddr5x/'],
    ssd: ['삼성전자 · PM9E1 2242 개발진 인터뷰', 'https://semiconductor.samsung.com/news-events/tech-blog/ces-innovations-awards-2026-honoree-interview-pm9e1-2242'],
    package: ['TechInsights · GB10 패키지 분석, 2025.12.05', 'https://www.techinsights.com/blog/nvidia-gb10-superchip-advanced-packaging-analysis'],
    swift: ['Amkor · S-SWIFT 기술', 'https://amkor.com/kr/technology/s-swift/'],
    cpu: ['TechInsights · CPU 다이 분석, 2026.06.18', 'https://www.techinsights.com/blog/nvidia-gb10-superchip-cpu-analysis-mediatek-dgx-spark'],
    fcbga: ['삼성전기 · FC-BGA 제품', 'https://www.samsungsem.com/kr/product/substrate/package-substrate/fcbga.do'],
    partnership: ['삼성전기 · NVIDIA 공급 계획, 2026.10.21', 'https://www.samsungsem.com/kr/newsroom/news/view.do?id=10613'],
    rubin: ['삼성전기 · Rubin 기판 샘플, 2026.12.18', 'https://www.samsungsem.com/kr/newsroom/news/view.do?id=10781'],
    gb200: ['NVIDIA · GB200 NVL72 사양', 'https://www.nvidia.com/en-us/data-center/gb200-nvl72/'],
    b200: ['TechInsights · HGX B200 분해 분석', 'https://www.techinsights.com/blog/techinsights-nvidia-hgx-b200-analysis-reveals-hbm3e-supplier-and-advanced-packaging-innovation'],
    cowos: ['3D InCites · Blackwell과 CoWoS-L', 'https://www.3dincites.com/2024/10/iftle-607-why-nvidias-blackwell-is-having-issues-with-tsmc-cowos-l-technology/'],
    hbm3sk: ['SK하이닉스 · 12단 HBM3E 양산', 'https://news.skhynix.com/en/sk-hynix-begins-volume-production-of-the-world-first-12-layer-hbm3e/'],
    hbm3se: ['삼성전자 · 12단 HBM3E 개발', 'https://news.samsung.com/global/samsung-develops-industry-first-36gb-hbm3e-12h-dram'],
    hbm4sk: ['SK하이닉스 · HBM4 개발', 'https://news.skhynix.com/sk-hynix-completes-worlds-first-hbm4-development-and-readies-mass-production/'],
    hbm4se: ['삼성전자 · HBM4 출하', 'https://news.samsung.com/global/samsung-ships-industry-first-commercial-hbm4']
  }
  const companies = {
    'samsung-sem': ['삼성전기', 'KOSPI 009150'],
    'sk-hynix': ['SK하이닉스', 'KOSPI 000660'],
    samsung: ['삼성전자', 'KOSPI 005930'],
    tsmc: ['TSMC', 'TWSE 2330'],
    mediatek: ['미디어텍', 'TWSE 2454'],
    nvidia: ['NVIDIA', 'NASDAQ NVDA'],
    amkor: ['앰코테크놀로지', 'NASDAQ AMKR']
  }
  // Each role belongs to its parent edge, so Samsung's SSD evidence cannot
  // leak into the LPDDR5X example. Art stays with the component being discussed.
  function role(id, badge, detail, summary, refs, more = []) {
    const [name, ticker] = companies[id]
    return {name, ticker, badge, detail, summary, refs, more}
  }
  const substrate = {
    name: 'FC-BGA 패키지 기판', crumb: 'FC-BGA', detail: '칩과 메인보드를 잇는 배선판',
    summary: '다이의 촘촘한 접점을 메인보드에 맞는 간격으로 넓혀 줍니다. 기판 윗면에는 칩이, 아랫면에는 납땜용 구슬이 붙습니다.',
    art: 'substrate', refs: ['fcbga'],
    children: {
      'samsung-sem': role('samsung-sem', '산업 예시', 'FC-BGA 기판 제조',
        '삼성전기는 고성능 반도체용 FC-BGA 기판을 만듭니다. 2026년 10월 NVIDIA와 차세대 기판 공급 계획을 발표했고, 12월 공개한 샘플은 Rubin용입니다.', ['fcbga', 'partnership', 'rubin'])
    },
    more: [['ai-abf', '기판 안의 절연 필름 · ABF'], ['ai-ccl', '동박적층판 · CCL'], ['ai-bump', '범프 구조']]
  }
  const gb10Substrate = {
    ...substrate, refs: ['whitepaper', 'fcbga'],
    summary: 'GB10은 31 × 50 mm 크기의 FC-BGA 패키지를 씁니다. 기판 아래 2,970개 접점이 칩과 메인보드를 연결합니다.',
    caution: 'NVIDIA 백서에는 GB10의 기판 제조사가 명시돼 있지 않습니다.',
    more: [['ai-substrate', '서버용 FC-BGA 구조 비교'], ...substrate.more],
    children: {
      'samsung-sem': {...substrate.children['samsung-sem'], caution: '삼성전기의 GB10 기판 납품 여부는 확인되지 않았습니다.'}
    }
  }
  const tsmc = role('tsmc', '백서 확인', 'S·G 다이 위탁 생산 · 3 nm',
    'NVIDIA 백서는 GB10의 두 다이 모두 TSMC 3 nm 공정을 사용한다고 설명합니다. 웨이퍼에서 회로를 만드는 공정과 두 다이를 묶는 패키징은 별개입니다.',
    ['whitepaper'], [['ai-wafer', '실리콘 웨이퍼 구조']])
  const nvidia = role('nvidia', '공동 설계', 'GB10 · Blackwell GPU',
    'NVIDIA는 미디어텍과 GB10을 공동 설계했습니다. Blackwell GPU가 AI 연산을 맡고, Arm CPU와 같은 메모리에서 데이터를 읽습니다.',
    ['whitepaper'], [['ai-gpu', 'GPU 연산 다이 구조']])
  const mediatek = role('mediatek', '공동 설계', 'GB10 · CPU 다이',
    'NVIDIA와 GB10을 공동 설계한 회사입니다. TechInsights는 분해한 GB10의 CPU 쪽 다이에서 미디어텍 식별자를 확인했습니다.',
    ['whitepaper', 'cpu'], [['ai-cpu', 'CPU 다이 구조']])
  const chipPackage = {
    name: 'GB10 패키징', crumb: '패키징', detail: '두 다이를 하나로 묶는 2.5D 구조',
    art: 'package', refs: ['whitepaper', 'package'],
    summary: '두 다이 사이의 신호는 짧은 배선을 따라 오갑니다. 그 밑의 FC-BGA 기판은 신호와 전원을 메인보드까지 전달합니다.',
    children: {
      substrate: gb10Substrate,
      amkor: role('amkor', '분해 분석', 'S-SWIFT 패키징 기술',
        'TechInsights는 GB10 분해품에서 앰코의 S-SWIFT 패키징 기술을 식별했습니다. 이 분석만으로 기판 제조사를 알 수는 없습니다.',
        ['package', 'swift']),
      tsmc
    }
  }
  const lpddr = {
    name: 'LPDDR5X 메모리', crumb: 'LPDDR5X', detail: '16 GB × 8개 · 메인보드 실장',
    summary: 'DGX 스파크 128 GB 모델은 GB10 양옆에 저전력 D램을 네 개씩 붙였습니다. CPU와 GPU가 이 메모리를 함께 씁니다.',
    art: 'lpddr5x', refs: ['spark', 'whitepaper', 'teardown'],
    children: {
      'sk-hynix': role('sk-hynix', '분해 확인', 'LPDDR5X · H58G78CK8BX185',
        'ChargerLAB이 분해한 4 TB 모델에는 SK하이닉스의 16 GB 메모리 여덟 개가 장착돼 있었습니다. SK하이닉스도 GTC에서 이 제품용 LPDDR5X를 공개했습니다.',
        ['teardown', 'lpddr']),
      samsung: {...role('samsung', '산업 예시', 'LPDDR5X 제품군',
        '삼성전자도 LPDDR5X를 생산합니다. 이 기기의 분해 사진에서 삼성전자 제품으로 확인된 부품은 SSD입니다.', ['dram', 'teardown']),
        caution: '이 제품 자료로 삼성전자의 DGX 스파크 메모리 공급을 확인할 수 없습니다.'}
    },
    more: [['semiconductor-hbm', '다른 메모리 방식 비교 · HBM']]
  }
  const ssd = {
    name: 'NVMe SSD', crumb: 'SSD', detail: 'M.2 2242 · 메인보드 뒷면',
    art: 'ssd', refs: ['teardown', 'ssd'],
    summary: '전원이 꺼져도 모델과 파일을 보관하는 저장장치입니다. 분해한 기기에는 폭 22 mm, 길이 42 mm의 작은 SSD가 장착돼 있습니다.',
    children: {
      samsung: role('samsung', '분해 확인', 'PM9E1 · 4 TB SSD',
        '분해 사진에서 삼성전자 PM9E1 4 TB를 확인할 수 있습니다. 작은 기판 양면에 낸드 플래시와 D램, 컨트롤러를 배치했습니다.',
        ['teardown', 'ssd'], [['ai-nand', '낸드 플래시 구조']])
    },
    more: [['semiconductor-nvme-ssd', '다른 M.2 SSD 구조 비교']]
  }
  const gb10 = {
    name: 'GB10 슈퍼칩', crumb: 'GB10', detail: 'DGX 스파크 · 128 GB / 4 TB',
    summary: '20코어 Arm CPU와 Blackwell GPU를 한 패키지에 담았습니다. 양옆에 보이는 검은 부품은 두 칩이 함께 쓰는 LPDDR5X 메모리입니다.',
    art: 'gb10', refs: ['whitepaper', 'teardown'],
    children: {
      package: chipPackage,
      cpu: {name: 'CPU 다이', detail: 'S 다이 · Arm 코어 20개', art: 'cpu', refs: ['whitepaper', 'cpu'],
        summary: '프로그램을 실행하고 메모리와 주변 장치를 관리합니다. GPU가 데이터를 읽을 때도 이 다이의 메모리 제어 회로를 거칩니다.',
        children: {mediatek, tsmc}, more: [['ai-cpu', 'CPU의 소자와 배선']]},
      gpu: {name: 'GPU 다이', detail: 'G 다이 · NVIDIA Blackwell', art: 'gpu', refs: ['whitepaper'],
        summary: '여러 계산을 동시에 처리하는 다이입니다. CPU 쪽 다이와 NVLink-C2C로 연결돼 보드 위의 메모리를 공유합니다.',
        children: {nvidia, tsmc}, more: [['ai-gpu', 'GPU의 소자와 배선']]},
      lpddr5x: lpddr, ssd, nvidia, mediatek
    }
  }

  function memory(gen, sk, se) {
    return {
      name: gen + ' 메모리', detail: '적층 D램 · 고대역폭 메모리', art: 'hbm', refs: [sk, se],
      summary: 'D램 칩을 수직으로 쌓고 실리콘을 관통하는 전극으로 연결합니다. 맨 아래의 베이스 다이가 GPU와 데이터를 주고받습니다.',
      children: {
        'sk-hynix': role('sk-hynix', '기업 발표', gen, 'SK하이닉스가 공개한 ' + gen + ' 기술과 제품입니다. 고객사별 공급량은 이 자료로 확인할 수 없습니다.', [sk]),
        samsung: role('samsung', '기업 발표', gen, '삼성전자가 공개한 ' + gen + ' 제품입니다. 특정 GPU 모델의 납품 관계는 별도의 근거가 필요합니다.', [se])
      },
      more: [['ai-bonder', '다이를 쌓는 본더'], ['ai-bump', '칩 사이의 범프'], ['ai-underfill', '칩 사이를 채우는 언더필']]
    }
  }
  const hbm = memory('HBM3E', 'hbm3sk', 'hbm3se')
  const hbm4 = memory('HBM4', 'hbm4sk', 'hbm4se')
  const cowos = {
    name: 'B200 · CoWoS-L', detail: '데이터센터용 GPU 패키지', art: 'cowos',
    summary: 'GPU 다이 두 개와 HBM3E 메모리를 하나의 패키지에 배치합니다. 인터포저의 배선과 실리콘 브리지가 칩 사이로 데이터를 나릅니다.',
    refs: ['b200', 'cowos'],
    children: {
      substrate,
      tsmc: role('tsmc', '기술 분석', 'CoWoS-L 패키징', 'TSMC의 CoWoS-L은 넓은 재배선층과 국소 실리콘 브리지를 사용해 GPU와 고대역폭 메모리를 연결합니다.', ['cowos', 'b200']),
      'sk-hynix': role('sk-hynix', '분해 확인', 'HBM3E 메모리', 'TechInsights는 HGX B200 분해품에서 SK하이닉스의 HBM3E를 확인했습니다.', ['b200'])
    },
    more: [['semiconductor-hbm', 'HBM3E 내부 구조'], ['ai-interposer', '재배선층과 브리지'], ['ai-gpu', 'GPU 다이 구조']]
  }
  const gpu = {
    name: 'GPU 연산 다이', detail: 'Blackwell · B200 사례', art: 'gpu', refs: ['gb200', 'b200'],
    summary: '실리콘 위에 연산 회로를 만들고 금속 배선으로 연결합니다. B200은 연산 다이 두 개와 고대역폭 메모리를 한 패키지에 넣습니다.',
    children: {
      nvidia: role('nvidia', '제품 사양', 'Blackwell 설계', 'NVIDIA의 Blackwell GPU는 GB200 모듈에서 AI 연산을 담당합니다.', ['gb200']),
      tsmc: cowos.children.tsmc, 'sk-hynix': cowos.children['sk-hynix']
    },
    more: [['semiconductor-cowos', 'B200의 CoWoS-L 패키지'], ['ai-substrate', 'FC-BGA 패키지 기판'], ['semiconductor-hbm', 'HBM3E 메모리'], ['ai-wafer', '실리콘 웨이퍼']]
  }
  const superchip = {
    name: 'GB200 슈퍼칩', detail: '데이터센터용 CPU·GPU 모듈', art: 'superchip', refs: ['gb200'],
    summary: 'Grace CPU 한 개와 Blackwell GPU 두 개를 연결한 모듈입니다. GPU 패키지 안에서 연산 다이와 HBM3E가 데이터를 주고받습니다.',
    children: {gpu, nvidia: gpu.children.nvidia},
    more: [['semiconductor-cowos', 'B200의 CoWoS-L 패키지'], ['ai-cpu', 'CPU 다이 구조']]
  }
  const graphs = {gb10, substrate, gpu, superchip, cowos, hbm, hbm4}

  // Paths are resolved only through the current page's graph. No URL value
  // or document content is interpolated into the HTML templates.
  function resolve(path) {
    const [start, ...keys] = path.split('/')
    if (start !== root) return []
    const nodes = [graphs[root]]
    for (const key of keys) {
      const children = nodes.at(-1).children
      if (!children || !Object.hasOwn(children, key)) return []
      nodes.push(children[key])
    }
    return nodes
  }
  const readPath = () => new URL(location.href).searchParams.get('supply') || ''
  function address(path) {
    const url = new URL(location.href)
    url.searchParams.delete('supply')
    if (path) url.search += (url.search ? '&' : '?') + 'supply=' + path
    return url
  }

  const trigger = document.createElement('a')
  trigger.className = 'sg-supply-open'
  trigger.setAttribute('aria-haspopup', 'dialog')
  trigger.setAttribute('aria-controls', 'sgSupply')
  trigger.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" stroke="currentColor" stroke-width="1.7" fill="none"><rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/></svg>' + short + ' 공급망'
  trigger.href = address(root)
  header.querySelector('#sw')?.before(trigger)
  const dialog = document.createElement('dialog')
  dialog.id = 'sgSupply'
  dialog.setAttribute('aria-labelledby', 'sgSupplyTitle')
  document.body.append(dialog)
  const originalTitle = document.title
  let current = ''

  // Pick source fragments in paint order. The shared diagram engine sometimes
  // splits the same part into many paths, including a second, assembled view.
  const chipParts = {
    'GB10 패키지 기판': 'substrate', '보강 틀 (스티프너)': 'package',
    'CPU 다이': 'cpu', 'GPU 다이': 'gpu', 'LPDDR5X 메모리 8개': 'lpddr5x',
    'SSD (M.2 2242)': 'ssd'
  }
  const partPath = key => key === 'substrate' ? 'package/substrate' : key
  function draw(slot, art, node) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('aria-hidden', 'true')
    const pieces = new Map()
    const groups = {
      hbm: [3, 4], cowos: [4], superchip: [1], gpu: root === 'superchip' ? [1] : [0, 1],
      substrate: root === 'substrate' ? [0, 1, 2, 3, 4, 5] : [0]
    }
    const sparkArt = {
      gb10: ['substrate', 'package', 'cpu', 'gpu', 'lpddr5x'],
      package: ['substrate', 'package', 'cpu', 'gpu']
    }
    for (const [index, layer] of api.LAYERS.entries()) {
      for (const part of layer.subs) {
        const key = chipParts[part.name]
        if (root === 'gb10') {
          if (!(sparkArt[art] || [art]).includes(key)) continue
        } else if (!groups[art]?.includes(index) || (root === 'superchip' && art === 'gpu' && part.name !== '가속기 패키지')) continue
        for (const el of part.frags || part.g?.frags || [part.g]) {
          if (el instanceof SVGElement && !el.closest('.o-asm')) pieces.set(el, key)
        }
      }
    }
    const fragments = [...pieces.keys()].sort((a, b) =>
      a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)
    for (const el of fragments) {
      const copy = el.cloneNode(true)
      for (const key of ['class','id','style','transform']) copy.removeAttribute(key)
      copy.querySelectorAll('.oa,.shell-op,.selbox').forEach(n => n.remove())
      copy.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'))
      const key = pieces.get(el)
      if (root === 'gb10') {
        const target = art === 'gb10' ? partPath(key) : key === 'substrate' ? 'substrate' : null
        if (target && node.children?.[target.split('/')[0]]) copy.dataset.next = target
        if (art === 'package') {
          const lift = key === 'package' ? -22 : key === 'substrate' ? 0 : -50
          copy.setAttribute('transform', 'translate(0 ' + lift + ')')
        }
      }
      svg.append(copy)
    }
    slot.append(svg)
    const b = svg.getBBox()
    const pad = Math.max(b.width, b.height) * .055
    svg.setAttribute('viewBox', [b.x-pad, b.y-pad, b.width+pad*2, b.height+pad*2].join(' '))
  }

  const labels = {
    gb10: 'GB10과 LPDDR5X', package: '다이 · 보강 틀 · 기판', substrate: '패키지 기판',
    cpu: 'CPU 다이', gpu: '연산 다이', lpddr5x: 'LPDDR5X × 8', ssd: 'M.2 SSD',
    hbm: '베이스 다이와 D램 적층', superchip: 'CPU와 GPU 패키지', cowos: 'GPU와 HBM3E'
  }
  const link = (path, text, kind = '') => `<a data-path="${path}" class="${kind}">${text}</a>`
  function rows(title, children, keys, first = 1) {
    if (!keys.length) return ''
    return `<section><h3>${title}</h3>${keys.map((key, i) => {
      const child = children[key]
      return link(current + '/' + key,
        `<span class="sp-mark">${child.badge || String(i + first).padStart(2, '0')}</span>
        <span><b>${child.name}</b><small>${child.detail}</small></span><span aria-hidden="true">›</span>`,
        'sp-row' + (child.badge ? ' sp-role' : '') + (child.badge === '산업 예시' ? ' sp-example' : ''))
    }).join('')}</section>`
  }
  function render() {
    const path = readPath()
    const nodes = resolve(path)
    current = nodes.length ? path : ''
    if (!current) {
      document.title = originalTitle
      if (dialog.open) dialog.close()
      dialog.replaceChildren()
      return
    }
    const node = nodes.at(-1)
    const art = (node.ticker ? nodes.at(-2) : node).art
    document.title = node.name + ' · ' + product + ' · WhatsMadeOf'
    const steps = path.split('/')
    const trail = [link('', product), ...nodes.map((item, i) => i === nodes.length - 1 ?
      `<b aria-current="page">${item.crumb || item.name}</b>` : link(steps.slice(0, i+1).join('/'), item.crumb || item.name))]
    const kids = node.children || {}
    const keys = Object.keys(kids)
    const parts = keys.filter(k => !kids[k].ticker)
    const main = parts.filter(k => k !== 'lpddr5x' && k !== 'ssd')
    const adjacent = parts.filter(k => !main.includes(k))
    const companies = keys.filter(k => kids[k].ticker)
    const actual = companies.filter(k => kids[k].badge !== '산업 예시')
    const examples = companies.filter(k => !actual.includes(k))
    const context = node.ticker ? nodes.at(-2) : node
    const example = node.badge === '산업 예시'
    const caution = node.caution || (example ? '해당 모델의 납품은 확인되지 않았습니다.' :
      node.badge === '분해 확인' ? '이 분해품에서 확인된 구성입니다. 다른 생산분의 공급사나 납품 비중은 알 수 없습니다.' : '')
    dialog.innerHTML = `
      <div class="sp-top">
        <nav aria-label="공급망 탐색 경로">${trail.join('<span aria-hidden="true">›</span>')}</nav>
        <button type="button" aria-label="공급망 닫기" data-close>×</button>
      </div>
      <div class="sp-scroll">
        <div class="sp-main">
          <div class="sp-intro">
            <div class="sp-label">${node.ticker ? node.ticker + ' · ' + node.badge : node.detail}</div>
            <h2 id="sgSupplyTitle" tabindex="-1">${node.name}</h2>
            <p>${node.summary}</p>
          </div>
          <figure>
            <div class="sp-art"></div>
            <figcaption>${labels[art]}${node === gb10 ? ' · 그림의 부품을 눌러 보세요' : ' · 구조도'}</figcaption>
          </figure>
        </div>
        <div class="sp-info">
          ${caution ? `<p class="sp-caution">${caution}</p>` : ''}
          ${rows('구성 부품과 공정', kids, main)}
          ${rows('같은 메인보드의 부품', kids, adjacent, main.length + 1)}
          ${rows('관련 기업과 역할', kids, actual)}
          ${rows('업계 제조 사례 · 납품 미확인', kids, examples)}
          ${node.ticker ? `<section><h3>${example ? '이 회사가 만드는 제품' : '이 부품에서 맡은 역할'}</h3><b>${node.detail}</b>
             ${link(steps.slice(0, -1).join('/'), '← ' + context.name + ' 보기', 'sp-back')}</section>` : ''}
          ${node.more?.length ? `<section><h3>관련 구조도</h3>${node.more.map(([file, text]) =>
            `<a class="sp-more" href="${file}.html">${text}<span aria-hidden="true">→</span></a>`).join('')}</section>` : ''}
          <section class="sp-refs"><h3>근거 자료</h3>${node.refs.map(id => {
            const [label, url] = sources[id]
            return `<a href="${url}" class="sp-source" target="_blank" rel="noopener noreferrer">${label}<span aria-hidden="true">↗</span></a>`
          }).join('')}</section>
        </div>
      </div>`
    if (node === gb10) dialog.querySelector('.sp-main').append(dialog.querySelector('.sp-refs'))
    dialog.querySelectorAll('[data-path]').forEach(a => { a.href = address(a.dataset.path) })
    if (!dialog.open) dialog.showModal()
    draw(dialog.querySelector('.sp-art'), art, node)
    dialog.querySelector('h2').focus({preventScroll: true})
  }

  let closing = false
  function visit(path) {
    if (current === path) return
    const steps = history.state?.sgSupplySteps || 0
    // Closing returns to the originating diagram, even several levels down.
    // A shared URL has no originating entry, so stay on its product page.
    if (!path && steps > 0) {
      closing = true
      return history.go(-steps)
    }
    if (!path) history.replaceState({...history.state, sgSupplySteps: 0}, '', address(''))
    else history.pushState({...history.state, sgSupplySteps: steps + 1}, '', address(path))
    render()
  }
  const plainClick = e => !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && !e.button
  trigger.addEventListener('click', e => {
    if (plainClick(e)) { e.preventDefault(); visit(root) }
  })
  dialog.addEventListener('click', e => {
    if (!plainClick(e)) return
    const a = e.target.closest('[data-path]')
    const next = e.target.closest('[data-next]')
    if (a) { e.preventDefault(); visit(a.dataset.path) }
    else if (next) visit(current + '/' + next.dataset.next)
    else if (e.target.closest('[data-close]')) visit('')
  })
  dialog.addEventListener('cancel', e => { e.preventDefault(); visit('') })
  dialog.addEventListener('keydown', e => { if (e.key === 'Escape') e.stopPropagation() })
  addEventListener('popstate', () => {
    if (closing) {
      closing = false
      if (readPath()) history.replaceState(history.state, '', address(''))
    }
    render()
  })

  // Keep the renderer in charge of normal part selection and cross-sections.
  // On Spark its SVG, thumbnail and hierarchy additionally open the same route.
  if (root === 'gb10') {
    const byId = new Map()
    for (const [i, layer] of api.LAYERS.entries()) {
      if (layer.name.includes('GB10')) byId.set('L' + i, root)
      for (const [j, part] of layer.subs.entries()) {
        const key = chipParts[part.name]
        if (!key) continue
        const target = ['cpu', 'gpu', 'package', 'substrate'].includes(key) ? root : root + '/' + key
        byId.set('L' + i + '-' + j, root + '/' + partPath(key))
        for (const el of part.frags || [part.g]) {
          el?.addEventListener('click', () => visit(target))
        }
      }
    }
    const tray = document.querySelector('#sageBoard .sg-tray')
    tray?.addEventListener('click', e => {
      const item = e.target.closest('[data-part],[data-key]')
      if (!item) return
      const path = byId.get(item.dataset.part || item.dataset.key)
      if (path) visit(path)
    })
  }
  render()
})()
