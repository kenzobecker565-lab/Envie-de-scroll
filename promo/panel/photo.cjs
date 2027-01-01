// NODE_PATH=$(npm root -g) node photo.cjs <sortie> <styles> <colonnes> <échelle>
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright')
const R = path.resolve(__dirname, '../..'), M = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.woff2': 'font/woff2' }
const [, , out, s = '', c = 3, k = 1] = process.argv
;(async () => {
  const sv = http.createServer((q, r) => { const f = path.join(R, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': M[path.extname(f)] || 'application/octet-stream' }); r.end(d) }) }).listen(0)
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 2340, height: 1400 }, deviceScaleFactor: +k })
  p.on('pageerror', (e) => console.log('ERR', e.message))
  await p.goto(`http://localhost:${sv.address().port}/promo/panel/index.html?s=${s}&c=${c}`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300)
  await p.locator('body').screenshot({ path: out }); await b.close(); sv.close()
})()
