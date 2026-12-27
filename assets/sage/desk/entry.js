// Keep public product permalinks and incoming part / company links usable.
;(() => {
 const page = location.pathname.split('/').pop().replace(/\.html$/, '')
 const params = new URLSearchParams(location.search)
 if (params.get('original') === '1' || location.hash === '#light') return
 const directory = page === 'supply'
 const product = directory ? params.get('product') || 'starship' : page
 if (!/^[a-z0-9-]+$/.test(product)) return
 const slug = product === 'space-starship' ? 'starship' : product
 let firm = params.get('maker') || params.get('firm')
 if (firm === 'co-05c69f261a') firm = 'co-9804940d18'
 const chain = params.get('chain') || params.get('supply')
 const part = chain || params.get('part') || location.hash.slice(1)
 const stage = slug === 'battery-process' ? ['coat','stack','seal','formation','pack'].indexOf(part) : -1
 const key = stage >= 0 ? 'L' + stage : /^L\d+(-\d+)?$/.test(part) ? part : 'root'
 const view = ['cards','map','table'].includes(params.get('view')) ? params.get('view') : 'cards'
 let route = key === 'root' ? '' : '/' + key
 if (directory && firm && !params.get('product')) route = '/firms/' + encodeURIComponent(firm)
 else if (directory || params.has('chain') || params.has('supply') || firm) {
  route = '/supply/' + key + '/' + view + (firm ? '?firm=' + encodeURIComponent(firm) : '')
 }
 location.replace('explore.html#sage/' + slug + route)
})()
