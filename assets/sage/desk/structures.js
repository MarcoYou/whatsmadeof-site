// A drawing can explain a package without being a part or supplier of the
// source product. Keep these references outside the bill of materials.
const sources = new Map()
function add(slug, keys, product, layer, label, example, back, samples) {
  for (const key of keys) {
    const via = slug + '/' + key
    sources.set(via, { slug, key, product, layer, label, example, back, samples, via })
  }
}

// P4242 has eight board-mounted packages. SOCAMM2 illustrates LPDDR5X
// packaging only. Its die count, ball count and vendor belong to that example.
add('ai-dgx-spark', ['L5-4'], 'semiconductor-socamm', 'L7',
    'LPDDR5X 내부 보기', 'SOCAMM2 구조 예시', 'DGX 스파크 메모리로',
    ['L7-0','L7-1','L8-0','L6-1','L6-0','L4-0'])
add('semiconductor-ddr5-rdimm', ['L2-0','L2-1','L6-0','L6-1'], 'semiconductor-ddr5-rdimm', 'L5',
    'D램 내부 보기', 'RDIMM 패키지 구조', '선택한 D램으로',
    ['L5-0','L5-1','L5-2'])
add('semiconductor-cowos', ['L4-0','L4-3'], 'semiconductor-hbm', 'L4',
    'HBM3E 내부 보기', '8단 적층 구조 예시', '가속기 메모리로',
    ['L4-0','L4-1','L3','L2','L1','L0'])
for (const [slug, keys] of [
  ['ai-enterprise-ssd', ['L1-2','L2-3','L4-0','L5-1']],
  ['semiconductor-nvme-ssd', ['L2-0','L2-1']]
]) add(slug, keys, 'ai-nand', 'L1',
    '낸드 내부 보기', '적층 낸드 구조 예시', 'SSD의 낸드로', null)

export const structureFor = (slug, key) => sources.get(slug + '/' + key)
export function originFor(slug, via) {
  const link = sources.get(via)
  return link?.product === slug ? link : null
}
