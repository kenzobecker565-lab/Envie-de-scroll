/**
 * Essaie un style de personnages dans l'épisode « Incendie », sans y toucher.
 *   node essai.mjs planche <dossier> A,B,C,D
 *   node essai.mjs clip <dossier> A 0-4.4,19.5-23.9
 */
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '../../..')
const [mode, out, list, a] = process.argv.slice(2)
const T = { js: 'text/javascript', html: 'text/html', css: 'text/css', json: 'application/json', woff2: 'font/woff2' }
const srv = http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x')
  const f = path.join(root, decodeURIComponent(u.pathname))
  if (!f.startsWith(root) || !fs.existsSync(f)) return r.writeHead(404).end()
  r.writeHead(200, { 'content-type': T[f.split('.').pop()] ?? 'application/octet-stream', 'cache-control': 'no-store' })
  r.end(fs.readFileSync(f))
})
await new Promise((k) => srv.listen(0, k))
const base = `http://127.0.0.1:${srv.address().port}/promo/`
async function open(style) {
  const br = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium' })
  const p = await br.newPage({ viewport: { width: 1080, height: 1920 } })
  p.on('pageerror', (e) => console.log(style, 'erreur', e.message))
  const js = (body) => ({ contentType: 'text/javascript', body })
  await p.route('**/incendie/personnage.js', (r) => r.fulfill(js(`export { makePerson } from './${style[0] === 'G' ? 'costume' : 'proto'}.js?style=${style[0]}&n=${style[1] ?? 1}'; export { makeBaby } from './avant.js'`)))
  await p.route('**/incendie/proto.js*', (r) => r.fulfill(js(fs.readFileSync(path.join(here, 'perso.js'), 'utf8'))))
  await p.route('**/incendie/costume.js*', (r) => r.fulfill(js(fs.readFileSync(path.join(here, 'costume.js'), 'utf8'))))
  await p.route('**/incendie/coiffures.js', (r) => r.fulfill(js(fs.readFileSync(path.join(here, 'coiffures.js'), 'utf8'))))
  await p.route('**/incendie/avant.js', (r) => r.fulfill(js(fs.readFileSync(path.join(here, '../../incendie/personnage.js'), 'utf8'))))
  await p.goto(`${base}incendie/index.html?render`)
  await p.waitForFunction(() => window.__promo, null, { timeout: 30000 })
  await p.evaluate(() => window.__promo.ready)
  const cdp = await p.context().newCDPSession(p)
  const shot = async (t, file) => {
    await p.evaluate((x) => { window.__promo.seek(x); return new Promise((k) => requestAnimationFrame(() => requestAnimationFrame(k))) }, t)
    fs.writeFileSync(file, Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true })).data, 'base64'))
  }
  return { p, br, shot }
}
/** Retire la fenêtre illustrée du tribunal, qui cache le haut des têtes. */
const nu = (p) => p.evaluate(() => [...document.querySelectorAll('#stage > svg > g')[3].children].slice(3).forEach((e) => (e.style.visibility = 'hidden')))
if (mode === 'duo') {
  await Promise.all(list.split(',').map(async (s) => {
    const { p, br, shot } = await open(s)
    await p.addStyleTag({ content: '#ui{display:none!important}' })
    await nu(p)
    let i = 0
    for (const t of [22.7, 20.4, 32.35, 30.1, 47.5, 51.7]) await shot(t, `${out}/${s}-${i++}.png`)
    await br.close()
  }))
} else if (mode === 'planche') {
  await Promise.all(list.split(',').map(async (s) => {
    const { p, br, shot } = await open(s)
    await p.addStyleTag({ content: '#ui{display:none!important}' })
    await shot(22.7, `${out}/${s}-0.png`)
    // L'avocat, sans la fenêtre illustrée.
    await p.evaluate(() => { const g = document.querySelectorAll('#stage > svg > g')[3]; [...g.children].slice(3).forEach((e) => (e.style.visibility = 'hidden')) })
    await shot(20.4, `${out}/${s}-1.png`)
    await shot(3.95, `${out}/${s}-2.png`)
    await shot(2.0, `${out}/${s}-3.png`)
    await br.close()
  }))
} else {
  // Plusieurs extraits à la suite : 0-4.4,19.5-23.9
  const T0 = a.split(',').flatMap((x) => {
    const [u, v] = x.split('-').map(Number)
    return Array.from({ length: Math.round((v - u) * 30) }, (_, i) => u + i / 30)
  })
  let k = 0
  fs.mkdirSync(`${out}/clip-${list}`, { recursive: true })
  await Promise.all([0, 1].map(async () => {
    const { p, br, shot } = await open(list)
    if (list[1]) { await nu(p); await p.addStyleTag({ content: '.tag:not(.who){display:none!important}' }) }
    while (k < T0.length) { const i = k++; await shot(T0[i], `${out}/clip-${list}/${String(i).padStart(4, '0')}.png`) }
    await br.close()
  }))
}
srv.close()
