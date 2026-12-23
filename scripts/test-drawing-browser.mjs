// Parcours réel sur mobile : « Je me lance » → durée → trois idées → séance → galerie.
// Le serveur (3000) et l'app (5173) doivent tourner. CHROMIUM permet d'indiquer un navigateur déjà installé.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const USER = process.env.DRAWING_TEST_USER ?? '4242'
const API = 'http://127.0.0.1:3000/api'
const RESULTS = 'drawing-browser-results'
const headers = { Authorization: `dev ${USER}`, 'Content-Type': 'application/json' }
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function waitFor(url) {
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(url)).ok) return } catch { /* pas encore prêt */ }
    await pause(500)
  }
  throw new Error(`${url} ne répond pas`)
}
async function call(method, path, body) {
  const response = await fetch(`${API}${path}`, { method, headers, body: body && JSON.stringify(body) })
  assert(response.ok, `${method} ${path} : ${response.status}`)
  return response.json()
}

await Promise.all([waitFor(`${API}/health`), waitFor('http://127.0.0.1:5173/')])
await call('PUT', '/me/passions', { passions: ['dessin'] })
await call('PUT', '/me/settings', { tutorialCompleted: true })
const before = (await call('GET', '/completions')).items.length

fs.mkdirSync(RESULTS, { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined })
const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
page.setDefaultTimeout(12_000)
const errors = []
page.on('pageerror', (error) => errors.push(error.message))
const shot = (name) => page.screenshot({ path: `${RESULTS}/${name}.png` })
const button = (name, exact = true) => page.getByRole('button', { name, exact })
/** Les guides de découverte s'ouvrent à la première visite d'un écran. */
async function closeGuide() {
  const skip = button('Passer')
  try { await skip.waitFor({ timeout: 2_500 }); await skip.click() } catch { /* déjà vu */ }
}
async function checkWidths(where) {
  for (const width of [320, 390, 430]) {
    await page.setViewportSize({ width, height: 844 })
    // On laisse finir l'animation d'entrée : seul un débordement qui reste est un défaut.
    await page.waitForFunction(() => document.documentElement.scrollWidth <= innerWidth + 1, undefined, { timeout: 3_000 })
      .catch(() => assert.fail(`${where} déborde à ${width} px`))
  }
  await page.setViewportSize({ width: 390, height: 844 })
}

try {
  await page.goto(`http://127.0.0.1:5173/?dev_user=${USER}`)
  await button('Je me lance').click()

  // Durée, puis trois idées
  await page.getByText('15 min', { exact: true }).waitFor()
  await checkWidths('Le choix de la durée')
  await button(/Découvrir mes 3 idées/, false).click()
  await button('Trois autres idées').waitFor()
  const ideas = page.getByRole('button').filter({ hasText: /^Dessin/ })
  assert.equal(await ideas.count(), 3, 'trois idées attendues')
  const first = await ideas.allInnerTexts()
  await checkWidths('Les trois idées')
  await shot('01-choix')
  // Cinq activités par durée : avec une seule passion, un tirage apporte au moins deux nouvelles idées.
  await button('Trois autres idées').click()
  await page.waitForFunction((old) => {
    const now = [...document.querySelectorAll('button')].map((b) => b.innerText).filter((t) => t.startsWith('Dessin'))
    return now.length === 3 && now.filter((t) => !old.includes(t)).length >= 2
  }, first)

  // Fiche de l'activité, puis séance dans l'app
  await ideas.first().click()
  await button('Dans l’app').click()
  await checkWidths('La fiche')
  await button('Commencer mon activité').click()
  const canvas = page.locator('canvas').first()
  await canvas.waitFor()

  // Le chrono s'arrête vraiment
  const clock = page.getByText(/^\d{2}:\d{2}$/).first()
  await button(/pause/i, false).first().click()
  await pause(300)
  const stopped = await clock.innerText()
  await pause(1_300)
  assert.equal(await clock.innerText(), stopped, 'le chrono doit rester en pause')
  await button(/reprendre/i, false).first().click()

  // Un vrai trait, puis la fin
  const box = await canvas.boundingBox()
  await page.mouse.move(box.x + 30, box.y + 30)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width - 30, box.y + box.height - 30, { steps: 20 })
  await page.mouse.up()
  await shot('02-seance')
  await checkWidths('La séance')
  await button('J’ai terminé').click()
  await page.getByText('Ajouté à ta galerie').waitFor()
  await shot('03-termine')

  const completions = (await call('GET', '/completions')).items
  assert.equal(completions.length, before + 1, 'la séance doit être enregistrée une seule fois')
  assert.equal(completions[0].passion, 'dessin')
  assert(completions[0].photoUrl, 'le dessin doit être gardé')

  await button('Voir dans ma galerie').click()
  await closeGuide()
  await page.waitForLoadState('networkidle')
  await checkWidths('La galerie')
  await shot('04-galerie')
  assert.deepEqual(errors, [])
  console.log('Parcours dessin réussi : trois idées, renouvellement, 320 à 430 px, chrono, dessin au doigt, galerie.')
} catch (error) {
  await shot('echec').catch(() => {})
  throw error
} finally {
  await browser.close()
}
