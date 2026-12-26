// IDs remain the only join key. Keep the source name for evidence and matching.
export const term = s => String(s??'').toLowerCase().normalize('NFKD')
  .replace(/\p{M}/gu,'').normalize('NFC').replace(/[^\p{L}\p{N}]/gu,'')

export function companyDirectory(originals, names, markets) {
  const labels = {}, tokens = {}
  for (const [id,[original,code]] of Object.entries(originals)) {
    const row = names?.[id]
    const valid = row?.original === original && row.stockCode === code
    const ko = valid && row.ko || original
    labels[id] = [ko,code]
    const listings = markets?.companies[id]?.listings || []
    const terms = listings.flatMap(l=>[l.symbol,l.mic,l.market,l.issuer,l.mic+' '+l.symbol,l.market+' '+l.symbol])
    tokens[id] = [...new Set([original,ko,code,...terms,...(valid?[row.hangul,...row.aliases]:[])]
      .filter(Boolean).map(term).filter(Boolean))]
  }
  function find(ids, text) {
    const search = term(text)
    if (!search) return text.trim()?[]:ids
    const exact = [], starts = [], rest = []
    for (const id of ids) {
      const a = tokens[id]
      if (a.includes(search)) exact.push(id)
      else if (a.some(s=>s.startsWith(search))) starts.push(id)
      else if (a.some(s=>s.includes(search))) rest.push(id)
    }
    return [...exact,...starts,...rest]
  }
  return {labels,find}
}
