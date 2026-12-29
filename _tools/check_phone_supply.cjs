/** Compare the deployed evidence to the reviewed seed and check model-aware navigation. */
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const { records, sources } = require('./evidence/phone-supply.json')
const url = new URL('explore.html', process.argv[2] || 'http://127.0.0.1:8317/')
const supply = '#sage/electronics-phone/supply/'

async function run() {
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 },
      isMobile: true, hasTouch: true, reducedMotion: 'reduce', locale: 'ko-KR' })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    const q = selector => page.locator(selector)
    for (const variant of new Set(records.map(r => r.variant))) {
      const expected = records.filter(r => r.variant === variant)
      await page.goto(url + supply + 'root/map?model=' + variant)
      await q('#scopes').waitFor()
      await page.waitForFunction(count => document.querySelectorAll('.source-item').length === count, expected.length)
      const actual = await q('.source-item').evaluateAll(nodes => nodes.map(el => ({
        role: el.querySelector('p.kit-label').textContent, links: [...el.querySelectorAll('a[href]')].map(a => a.getAttribute('href'))
      })))
      for (const row of expected) {
        const i = actual.findIndex(item => item.role.endsWith([row.part, row.code].filter(Boolean).join(' · ')) &&
          row.sources.every(id => item.links.includes(sources[id].url)))
        assert.notEqual(i, -1, variant + ' ' + row.ref)
        actual.splice(i, 1)
      }
      await q('#scopes').selectOption('L1-2')
      const packs = expected.filter(r => r.key === 'L1-2')
      if (!packs.length) {
        await q('.no-evidence').waitFor()
        assert.equal(await q('#supplyFirm option').count(), 1)
      } else {
        await q('.map-company summary').first().tap()
        await q('.map-company[open] .supplier-name').first().tap()
        await q('[data-action=return-supply]').first().tap()
        await q('#scopes').waitFor()
        assert.equal(await q('#scopes').inputValue(), 'L1-2')
        assert.equal(await q('.source-item').count(), packs.length)
      }
      assert.equal(new URLSearchParams(page.url().split('?')[1]).get('model'), variant)
      console.log(variant, expected.length, 'records,', packs.length, 'battery records')
    }
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}
run().catch(e => { console.error(e); process.exitCode = 1 })
