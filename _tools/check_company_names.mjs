import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const root = process.argv[2] ? pathToFileURL(resolve(process.argv[2]) + '/') : new URL('../', import.meta.url)
const url = path => new URL('assets/sage/' + path, root)
const {companyDirectory} = await import(url('desk/company-names.js'))
const {default: {companies}} = await import(url('supply/index.js'))
const json = file => JSON.parse(readFileSync(url('desk/' + file), 'utf8'))
const names = json('company-names.ko.json'), markets = json('company-markets.json')
const {find,labels} = companyDirectory(companies, names, markets)
const ids = Object.keys(companies)
let count = 0
for (const id of ids) {
  const {ko, original, stockCode, hangul, aliases} = names[id]
  assert.equal(labels[id][0], ko)
  const symbols = markets.companies[id].listings.flatMap(s => [s.symbol, s.mic + ' ' + s.symbol])
  for (const q of [ko, original, stockCode, hangul, ...aliases, ...symbols].filter(Boolean)) {
    assert.ok(find(ids, q).includes(id), id + ' ' + q)
    count++
  }
}
assert.deepEqual(companyDirectory(companies).labels,companies)
console.log('Company search',count,'matches checked')
