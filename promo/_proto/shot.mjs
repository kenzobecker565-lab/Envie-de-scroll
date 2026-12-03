import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] })
const p = await b.newPage({ viewport: { width: 3040, height: 1800 }, deviceScaleFactor: 1 })
p.on('pageerror', (e) => console.log('PAGEERR', e.message))
await p.goto('file:///home/user/Envie-de-scroll/promo/_proto/planche.html')
await p.waitForTimeout(1200)
await p.screenshot({ path: 'planche.png' })
await b.close()
