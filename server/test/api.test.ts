import fs from 'node:fs'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import request from 'supertest'
import { AMBIANCES, type CompleteResponse, type CompletionsPage, type MeResponse, type ProposalResponse } from '@scroll-up/shared'
import type { PrismaClient } from '../src/db.ts'
import { createApp } from '../src/http/app.ts'
import { createPhotoService } from '../src/photos/photos.ts'
import { attachBotPhoto } from '../src/services/completions.ts'
import { createTestDatabase, makeInitData, TEST_BOT_TOKEN, testClock } from './helpers.ts'

let prisma: PrismaClient
let cleanup: () => Promise<void>
let clock: ReturnType<typeof testClock>
let app: ReturnType<typeof createApp>
let photoDir: string

/** Petite image PNG (1 × 1 pixel). */
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')

beforeEach(() => {
  const database = createTestDatabase()
  prisma = database.prisma
  cleanup = database.cleanup
  clock = testClock()
  photoDir = `${database.dir}/photos`
  app = createApp({
    prisma,
    config: { botToken: TEST_BOT_TOKEN, devAuth: true, initDataMaxAge: 0, signingSecret: 'secret-de-test', appDistDir: undefined },
    photos: createPhotoService({ telegram: undefined, storageChatId: undefined, localDir: photoDir }),
    now: clock.now,
  })
})

afterEach(async () => {
  await cleanup()
})

const as = (id = 42) => ({ Authorization: `dev ${id}`, 'X-Timezone': 'Europe/Paris' })

async function onboard(passions: string[], id = 42) {
  await request(app).put('/api/me/passions').set(as(id)).send({ passions }).expect(200)
}

async function propose(body: object, id = 42) {
  const response = await request(app).post('/api/proposals').set(as(id)).send(body).expect(201)
  return (response.body as ProposalResponse).proposal
}

describe('thème', () => {
  it('garde le thème choisi, et refuse un thème inconnu', async () => {
    const saved = await request(app).put('/api/me/theme').set(as()).send({ theme: 'memphis' }).expect(200)
    expect(saved.body.user.theme).toBe('memphis')
    const me = await request(app).get('/api/me').set(as()).expect(200)
    expect((me.body as MeResponse).user.theme).toBe('memphis')
    const refused = await request(app).put('/api/me/theme').set(as()).send({ theme: 'fluo' }).expect(400)
    expect(refused.body.error.message).toBe('Thème inconnu.')
    await request(app).put('/api/me/theme').set(as()).send({}).expect(400)
  })
})

describe('piano : niveau et contenu ciblé', () => {
  it('enregistre le niveau, et ne tire que des activités adaptées', async () => {
    await onboard(['piano'])
    await request(app).put('/api/me/skills').set(as()).send({ passion: 'dessin', level: 'debutant' }).expect(400)
    await request(app).put('/api/me/skills').set(as()).send({ passion: 'piano', level: 'expert' }).expect(400)
    const saved = await request(app).put('/api/me/skills').set(as()).send({ passion: 'piano', level: 'confirme' }).expect(200)
    expect((saved.body as { user: MeResponse['user'] }).user.skills).toEqual({ piano: 'confirme' })
    // « Trouve tous les Do » est pour les débutants : jamais proposé à quelqu'un qui joue déjà.
    for (let i = 0; i < 12; i++) {
      const proposal = await propose({ passion: 'piano', mood: 'ennui', duration: 5 })
      expect(['piano-5-1', 'piano-5-2']).not.toContain(proposal.activityId)
    }
  })

  it('ouvre directement le parcours de son niveau', async () => {
    await onboard(['piano'])
    const advanced = { passion: 'piano', mood: 'ennui', duration: 5, step: 'parcours-jouer-pour-de-vrai-1' }
    await request(app).post('/api/proposals').set(as()).send(advanced).expect(409)
    await request(app).put('/api/me/skills').set(as()).send({ passion: 'piano', level: 'confirme' }).expect(200)
    await request(app).post('/api/proposals').set(as()).send(advanced).expect(201)
  })

  it('une leçon se lance sans humeur et se valide au clavier, sans attendre', async () => {
    await onboard(['piano'])
    // Le parcours envie de scroller et les leçons se lancent sans humeur.
    const random = await propose({ passion: 'piano', duration: 5 })
    expect(random.mood).toBeNull()
    const lesson = await propose({ passion: 'piano', duration: 5, step: 'parcours-premieres-touches-1' })
    expect(lesson.mood).toBeNull()
    expect(lesson.intro.length).toBeGreaterThan(0)
    // Sans la mélodie jouée, la leçon attend comme avant.
    const early = await request(app).post('/api/completions').set(as()).send({ proposalId: lesson.id }).expect(409)
    expect(early.body.error.code).toBe('too_early')
    const done = await request(app).post('/api/completions').set(as()).send({ proposalId: lesson.id, played: true }).expect(201)
    expect(done.body.completion).toMatchObject({ mood: null, exploredTitle: 'Les trois Do du clavier' })
    // La leçon suivante s'enchaîne aussitôt.
    await propose({ passion: 'piano', duration: 5, step: 'parcours-premieres-touches-2' })
  })

  it('une séance piano exige le temps de pratique même après un passage joué', async () => {
    await onboard(['piano', 'musique'])
    const song = await propose({ passion: 'piano', mood: 'ennui', duration: 15 })
    expect(song.text).toMatch(/^Apprends /)
    await request(app).post('/api/completions').set(as()).send({ proposalId: song.id, played: true }).expect(409)
    clock.advanceMinutes(15)
    const done = await request(app).post('/api/completions').set(as()).send({ proposalId: song.id, played: true, exploredTitle: 'Extrait · Séance de pratique' }).expect(201)
    expect(done.body.completion.exploredTitle).toBeTruthy()
    const listening = await propose({ passion: 'musique', mood: 'ennui', duration: 15 })
    await request(app).post('/api/completions').set(as()).send({ proposalId: listening.id, played: true }).expect(409)
  })
})

describe('effacer ses données', () => {
  it('efface tout (photos comprises) et repart de l’inscription, sans toucher aux autres', async () => {
    await onboard(['dessin', 'ecriture'])
    await request(app).put('/api/me/theme').set(as()).send({ theme: 'bd' }).expect(200)
    await request(app).put('/api/me/settings').set(as()).send({ scrollMoment: 'nuit' }).expect(200)
    const proposal = await propose({ passion: 'dessin', mood: 'souffler', duration: 5 })
    await request(app).post('/api/completions').set(as()).field('proposalId', proposal.id).attach('photo', PNG, { filename: 'dessin.png', contentType: 'image/png' }).expect(201)
    await request(app).post('/api/projects').set(as()).send({ passion: 'ecriture', name: 'Ma nouvelle' }).expect(201)
    await request(app).post('/api/feedback').set(as()).send({ message: 'Top.' }).expect(201)
    await request(app).post('/api/events').set(as()).send({ name: 'cta' }).expect(204)
    expect(fs.readdirSync(photoDir)).toHaveLength(1)
    // Une autre personne, qui ne doit rien perdre.
    await onboard(['musique'], 7)
    await propose({ passion: 'musique', mood: 'ennui', duration: 5 }, 7)

    await request(app).delete('/api/me').set(as()).expect(204)

    for (const count of [prisma.proposal.count({ where: { userId: 42n } }), prisma.completion.count({ where: { userId: 42n } }), prisma.project.count(), prisma.feedback.count(), prisma.appEvent.count({ where: { userId: 42n } })]) {
      expect(await count).toBe(0)
    }
    expect(fs.readdirSync(photoDir)).toHaveLength(0)
    expect(await prisma.proposal.count({ where: { userId: 7n } })).toBe(1)

    // La prochaine ouverture : un compte tout neuf.
    const me = (await request(app).get('/api/me').set(as()).expect(200)).body as MeResponse
    expect(me.user).toMatchObject({ onboarded: false, passions: [], theme: 'pop', scrollMoment: null })
    expect(me.stats.totalActivities).toBe(0)
  })
})

describe('authentification', () => {
  it('refuse une requête sans initData', async () => {
    const response = await request(app).get('/api/me').expect(401)
    expect(response.body.error.code).toBe('unauthorized')
  })

  it('accepte des initData Telegram valides et crée l’utilisateur', async () => {
    const initData = makeInitData({ id: 5150, first_name: 'Sam', allows_write_to_pm: true })
    const response = await request(app).get('/api/me').set('Authorization', `tma ${initData}`).expect(200)
    const body = response.body as MeResponse
    expect(body.user).toEqual({
      atelier: {ambiance:'lavande',frames:'bois',decor:'atelier',mascot:true}, id: '5150', firstName: 'Sam', passions: [], onboarded: false, tutorialCompleted: false, completedGuides: [], theme: 'pop', remindersEnabled: true, scrollMoment: null, reminderTime: null, skills: {} })
    const user = await prisma.user.findUnique({ where: { id: 5150n } })
    expect(user?.canMessage).toBe(true)
  })

  it('refuse des initData falsifiées', async () => {
    const initData = makeInitData({ id: 5150, first_name: 'Sam' }, { token: '1:AUTRE' })
    await request(app).get('/api/me').set('Authorization', `tma ${initData}`).expect(401)
  })
})

describe('profil', () => {
  it('enregistre autant de passions qu’on veut (au moins une)', async () => {
    const response = await request(app).put('/api/me/passions').set(as()).send({ passions: ['cinema', 'dessin'] }).expect(200)
    expect(response.body.user).toMatchObject({ passions: ['dessin', 'cinema'], onboarded: true })
    await request(app).put('/api/me/passions').set(as()).send({ passions: [] }).expect(400)
    const all = await request(app).put('/api/me/passions').set(as()).send({ passions: ['piano', 'dessin', 'ecriture', 'musique', 'cinema'] }).expect(200)
    expect(all.body.user.passions).toEqual(['dessin', 'piano', 'ecriture', 'sport', 'cinema'])
  })
})

describe('parcours complet', () => {
  it('enchaîne deux activités sans humeur dans la même passion et durée', async () => {
    await onboard(['ecriture', 'cinema'])
    const first = await propose({ passion: 'ecriture', duration: 5 })
    expect(first.mood).toBeNull()
    expect(first.intro).not.toContain('leçon')
    const completed = await request(app).post('/api/completions').set(as()).send({ proposalId: first.id, text: 'Une petite histoire écrite pour ce test.' }).expect(201)
    expect(completed.body.completion.mood).toBeNull()
    const next = await propose({ passion: 'ecriture', duration: 5 })
    expect(next).toMatchObject({ passion: 'ecriture', duration: 5, mood: null })
    expect(next.id).not.toBe(first.id)
    expect(next.activityId).not.toBe(first.activityId)
    expect((await prisma.proposal.findUniqueOrThrow({ where: { id: first.id } })).status).toBe('completed')
    await request(app).post('/api/proposals').set(as()).send({ passion: 'ecriture', duration: 5, mood: 'inconnu' }).expect(400)
  })

  it('propose une activité de la passion et du temps choisis, avec une intro selon le mood', async () => {
    await onboard(['dessin'])
    const proposal = await propose({ passion: 'dessin', mood: 'fatigue', duration: 15 })
    expect(proposal.activityId).toMatch(/^dessin-15-/)
    expect(proposal.text.length).toBeGreaterThan(10)
    expect(proposal.intro).toMatch(/:$/)
    expect(proposal.unlockAt).toBe('2026-09-30T08:15:00.000Z')
  })

  it('refuse une passion hors du profil', async () => {
    await onboard(['dessin'])
    await request(app).post('/api/proposals').set(as()).send({ passion: 'musique', mood: 'ennui', duration: 5 }).expect(400)
  })

  it('« Une autre idée » propose toujours une activité différente', async () => {
    await onboard(['ecriture'])
    let current = await propose({ passion: 'ecriture', mood: 'stress', duration: 5 })
    const seen = [current.activityId]
    for (let i = 0; i < 8; i++) {
      clock.advanceMinutes(0.1)
      const next = await propose({ passion: 'ecriture', mood: 'stress', duration: 5, replacing: current.id })
      expect(next.activityId).not.toBe(current.activityId)
      seen.push(next.activityId)
      current = next
    }
    // Les 3 dernières propositions sont écartées : pas de répétition sur 4 idées d'affilée.
    for (let i = 0; i + 3 < seen.length; i++) expect(new Set(seen.slice(i, i + 4)).size).toBe(4)
  })

  it('Musique : « Valider » est refusé avant la fin de la durée, accepté après', async () => {
    await onboard(['musique'])
    const proposal = await propose({ passion: 'musique', mood: 'ennui', duration: 15 })

    clock.advanceMinutes(10)
    const early = await request(app).post('/api/completions').set(as()).send({ proposalId: proposal.id }).expect(409)
    expect(early.body.error.code).toBe('too_early')

    clock.advanceMinutes(5)
    const done = await request(app)
      .post('/api/completions')
      .set(as())
      .send({ proposalId: proposal.id, exploredTitle: '  Blonde — Frank Ocean ' })
      .expect(201)
    const body = done.body as CompleteResponse
    expect(body.coinsEarned).toBe(15)
    expect(body.completion.exploredTitle).toBe('Blonde — Frank Ocean')
    expect(body.stats).toEqual({
      totalCoins: 15,
      totalMinutes: 15,
      totalActivities: 1,
      monthActivities: 1,
      monthCoins: 15,
      monthMinutes: 15,
      byPassion: [{ passion: 'musique', minutes: 15, coins: 15, activities: 1, tried: [proposal.activityId], steps: [], drawings: 0, words: 0, explored: 1 }],
      challenge: [],
    })

    // Pas deux fois.
    const again = await request(app).post('/api/completions').set(as()).send({ proposalId: proposal.id }).expect(409)
    expect(again.body.error.code).toBe('already_completed')
  })

  it('Écriture : valide tout de suite avec le texte, sinon après la durée', async () => {
    await onboard(['ecriture'])
    const first = await propose({ passion: 'ecriture', mood: 'procrastination', duration: 5 })
    const withText = await request(app).post('/api/completions').set(as()).send({ proposalId: first.id, text: 'Trois phrases.' }).expect(201)
    expect(withText.body.completion.text).toBe('Trois phrases.')

    const second = await propose({ passion: 'ecriture', mood: 'procrastination', duration: 5 })
    const without = await request(app).post('/api/completions').set(as()).send({ proposalId: second.id, text: '   ' }).expect(409)
    expect(without.body.error.code).toBe('proof_required')
    clock.advanceMinutes(5)
    await request(app).post('/api/completions').set(as()).send({ proposalId: second.id }).expect(201)
  })

  it('Dessin : enregistre la photo et la sert par une adresse signée', async () => {
    await onboard(['dessin'])
    const proposal = await propose({ passion: 'dessin', mood: 'souffler', duration: 5 })
    const done = await request(app)
      .post('/api/completions')
      .set(as())
      .field('proposalId', proposal.id)
      .attach('photo', PNG, { filename: 'dessin.png', contentType: 'image/png' })
      .expect(201)
    const completion = (done.body as CompleteResponse).completion
    expect(completion.photoPending).toBe(false)
    expect(completion.photoUrl).toMatch(/^\/api\/photos\/.+\?e=\d+&s=/)

    const photo = await request(app).get(completion.photoUrl!).expect(200)
    expect(photo.headers['content-type']).toBe('image/png')
    expect(Buffer.compare(photo.body as Buffer, PNG)).toBe(0)

    // Signature modifiée : refusé.
    await request(app).get(completion.photoUrl!.replace(/s=.+$/, 's=faux')).expect(403)
  })

  it('Dessin sans photo : une photo envoyée ensuite au bot rejoint la galerie', async () => {
    await onboard(['dessin'])
    const proposal = await propose({ passion: 'dessin', mood: 'souffler', duration: 5 })
    clock.advanceMinutes(5)
    const done = await request(app).post('/api/completions').set(as()).send({ proposalId: proposal.id }).expect(201)
    expect(done.body.completion.photoPending).toBe(true)

    const attached = await attachBotPhoto(prisma, 42n, 'tg:FILE_ID', clock.now())
    expect(attached?.id).toBe(done.body.completion.id)
    expect(attached?.photoPending).toBe(false)
    expect(await attachBotPhoto(prisma, 42n, 'tg:AUTRE', clock.now())).toBeNull()
  })

  it('reprend l’activité en cours à la réouverture, et l’abandonne au parcours suivant', async () => {
    await onboard(['cinema'])
    const proposal = await propose({ passion: 'cinema', mood: 'stress', duration: 30 })
    const me = (await request(app).get('/api/me').set(as()).expect(200)).body as MeResponse
    expect(me.openProposal?.id).toBe(proposal.id)

    const next = await propose({ passion: 'cinema', mood: 'ennui', duration: 5 })
    const after = (await request(app).get('/api/me').set(as()).expect(200)).body as MeResponse
    expect(after.openProposal?.id).toBe(next.id)
    clock.advanceMinutes(30)
    await request(app).post('/api/completions').set(as()).send({ proposalId: proposal.id }).expect(409)
  })
})

describe('galerie', () => {
  it('liste les activités de la plus récente à la plus ancienne, page par page, et compte le mois', async () => {
    await onboard(['musique'])
    for (let i = 0; i < 3; i++) {
      const proposal = await propose({ passion: 'musique', mood: 'ennui', duration: 5 })
      clock.advanceMinutes(6)
      await request(app).post('/api/completions').set(as()).send({ proposalId: proposal.id, exploredTitle: `Titre ${i}` }).expect(201)
    }
    const first = (await request(app).get('/api/completions?limit=2').set(as()).expect(200)).body as CompletionsPage
    expect(first.items.map((item) => item.exploredTitle)).toEqual(['Titre 2', 'Titre 1'])
    expect(first.nextCursor).not.toBeNull()
    const second = (await request(app).get(`/api/completions?limit=2&cursor=${first.nextCursor}`).set(as()).expect(200)).body as CompletionsPage
    expect(second.items.map((item) => item.exploredTitle)).toEqual(['Titre 0'])
    expect(second.nextCursor).toBeNull()

    // Le mois suivant (heure de Paris), le compteur du mois repart de zéro, pas le total.
    clock.set('2026-10-01T00:30:00+02:00')
    const me = (await request(app).get('/api/me').set(as()).expect(200)).body as MeResponse
    expect(me.stats).toMatchObject({ totalCoins: 15, totalActivities: 3, monthActivities: 0, monthCoins: 0 })
    // La progression de la passion : 15 minutons, 3 activités différentes dans la collection.
    expect(me.stats.byPassion).toHaveLength(1)
    expect(me.stats.byPassion[0]).toMatchObject({ passion: 'musique', minutes: 15, activities: 3 })
    expect(new Set(me.stats.byPassion[0]?.tried).size).toBe(3)
  })

  it('filtre une passion avant la pagination, même entre des activités d’autres passions', async () => {
    await onboard(['musique', 'cinema'])
    for (const passion of ['musique', 'cinema', 'musique', 'cinema']) {
      const proposal = await propose({ passion, duration: 5 })
      clock.advanceMinutes(6)
      await request(app).post('/api/completions').set(as()).send({ proposalId: proposal.id, exploredTitle: passion, film: { answers: ['Un film'] } }).expect(201)
    }
    const first = (await request(app).get('/api/completions?limit=1&passion=musique').set(as()).expect(200)).body as CompletionsPage
    expect(first.items.map((item) => item.passion)).toEqual(['musique'])
    expect(first.nextCursor).not.toBeNull()
    const second = (await request(app).get(`/api/completions?limit=1&passion=musique&cursor=${first.nextCursor}`).set(as()).expect(200)).body as CompletionsPage
    expect(second.items.map((item) => item.passion)).toEqual(['musique'])
    expect(second.items[0]?.id).not.toBe(first.items[0]?.id)
    expect(second.nextCursor).toBeNull()
    const other = (await request(app).get('/api/completions?passion=musique').set(as(2)).expect(200)).body as CompletionsPage
    expect(other.items).toEqual([])
  })

  it('ne montre jamais la galerie d’un autre utilisateur', async () => {
    await onboard(['musique'], 1)
    const proposal = await propose({ passion: 'musique', mood: 'ennui', duration: 5 }, 1)
    clock.advanceMinutes(5)
    await request(app).post('/api/completions').set(as(1)).send({ proposalId: proposal.id }).expect(201)
    const other = (await request(app).get('/api/completions').set(as(2)).expect(200)).body as CompletionsPage
    expect(other.items).toEqual([])
    await onboard(['musique'], 2)
    await request(app).post('/api/proposals').set(as(2)).send({ passion: 'musique', mood: 'ennui', duration: 5, replacing: proposal.id }).expect(404)
  })
})

describe('fichiers servis avec l’app', () => {
  it('a le morceau de chaque ambiance sonore', () => {
    for (const ambiance of AMBIANCES) {
      const file = path.resolve(import.meta.dirname, '../../app/public', ambiance.src.slice(1))
      expect(fs.existsSync(file), ambiance.src).toBe(true)
    }
  })
})

describe('nouveau parcours de pratique',()=>{
 it('conserve le décor sur le compte et refuse les valeurs inconnues',async()=>{
  await onboard(['dessin'])
  const appearance={ambiance:'sauge',frames:'papier',decor:'epure',mascot:false}
  const saved=await request(app).put('/api/me/atelier').set(as()).send(appearance).expect(200)
  expect(saved.body.user.atelier).toEqual(appearance)
  const reloaded=await request(app).get('/api/me').set(as()).expect(200)
  expect(reloaded.body.user.atelier).toEqual(appearance)
  await request(app).put('/api/me/atelier').set(as()).send({...appearance,ambiance:'javascript:bad'}).expect(400)
  const other=await request(app).get('/api/me').set(as(43)).expect(200)
  expect(other.body.user.atelier.ambiance).toBe('lavande')
 })
 it('valide une activité hors de l’app sans photo, crédite le temps réel et empêche le double crédit',async()=>{
  await onboard(['dessin'])
  const started=await request(app).post('/api/proposals').set(as()).send({passion:'dessin',duration:5,step:'dessin-5-1',external:true}).expect(201)
  expect(started.body.proposal.external).toBe(true)
  clock.advanceMinutes(2)
  const saved=await request(app).post('/api/completions').set(as()).send({proposalId:started.body.proposal.id,external:true}).expect(201)
  expect(saved.body.coinsEarned).toBe(2);expect(saved.body.stats.totalMinutes).toBe(2);expect(saved.body.stats.byPassion[0].tried).toContain('dessin-5-1')
  await request(app).post('/api/completions').set(as()).send({proposalId:started.body.proposal.id,external:true}).expect(409)
 })
 it('une répétition ajoute du temps mais pas une nouvelle découverte ; le crédit est plafonné',async()=>{
  await onboard(['dessin'])
  for(let i=0;i<2;i++){
   const start=await request(app).post('/api/proposals').set(as()).send({passion:'dessin',duration:5,step:'dessin-5-1'}).expect(201)
   clock.advanceMinutes(8)
   await request(app).post('/api/completions').set(as()).send({proposalId:start.body.proposal.id,external:true}).expect(201)
  }
  const {body}=await request(app).get('/api/me').set(as()).expect(200)
  expect(body.stats.byPassion[0].tried).toEqual(['dessin-5-1']);expect(body.stats.totalCoins).toBe(10);expect(body.stats.totalMinutes).toBe(10)
 })
 it('accepte une séance de français sur papier sans fabriquer de correction numérique',async()=>{
  await onboard(['francais'])
  const start=await request(app).post('/api/proposals').set(as()).send({passion:'francais',duration:5,step:'francais-5-1',external:true}).expect(201)
  clock.advanceMinutes(3)
  const {body}=await request(app).post('/api/completions').set(as()).send({proposalId:start.body.proposal.id,external:true,exploredTitle:'Travail sur papier'}).expect(201)
  expect(body.completion.workshop).toBeNull();expect(body.coinsEarned).toBe(3);expect(body.completion.exploredTitle).toBe('Travail sur papier')
 })
})

describe('galerie et souvenirs personnels',()=>{
 async function drawing(id=42){await onboard(['dessin'],id);const p=await propose({passion:'dessin',duration:5,step:'dessin-5-1',external:true},id);clock.advanceMinutes(2);return (await request(app).post('/api/completions').set(as(id)).send({proposalId:p.id,external:true}).expect(201)).body.completion}
 it('ajoute un souvenir sans crédit supplémentaire et protège les créations existantes',async()=>{
  const item=await drawing()
  const before=(await request(app).get('/api/me').set(as())).body.stats
  const added=await request(app).patch(`/api/completions/${item.id}/creation`).set(as()).field('text','Mon souvenir').attach('photo',PNG,{filename:'souvenir.png',contentType:'image/png'}).expect(200)
  expect(added.body.completion.text).toBe('Mon souvenir');expect(added.body.completion.photoPending).toBe(false);expect(added.body.completion.photoUrl).toBeTruthy()
  await request(app).get(added.body.completion.photoUrl).expect(200)
  await request(app).patch(`/api/completions/${item.id}/creation`).set(as()).send({text:'Écraser le texte'}).expect(400)
  await request(app).patch(`/api/completions/${item.id}/creation`).set(as(43)).send({text:'Autre compte'}).expect(404)
  const after=(await request(app).get('/api/me').set(as())).body.stats
  expect(after.totalActivities).toBe(before.totalActivities);expect(after.totalCoins).toBe(before.totalCoins);expect(after.totalMinutes).toBe(before.totalMinutes)
 })
 it('conserve le carnet et les œuvres exposées sur le compte sans effacer les préférences précédentes',async()=>{
  const item=await drawing(),appearance={ambiance:'sauge',frames:'papier',decor:'epure',mascot:false},notebook={title:'Mes mots',color:'lavande',motif:'etoile'}
  await request(app).put('/api/me/atelier').set(as()).send({...appearance,notebook,exposed:[item.id]}).expect(200)
  const saved=await request(app).put('/api/me/atelier').set(as()).send({...appearance,frames:'bois'}).expect(200)
  expect(saved.body.user.atelier.notebook).toEqual(notebook);expect(saved.body.user.atelier.exposed).toEqual([item.id])
  const other=await drawing(43)
  await request(app).put('/api/me/atelier').set(as()).send({...appearance,exposed:[other.id]}).expect(400)
  await request(app).put('/api/me/atelier').set(as()).send({...appearance,notebook:{...notebook,title:''}}).expect(400)
  await request(app).put('/api/me/atelier').set(as()).send({...appearance,exposed:Array(13).fill(item.id)}).expect(400)
  const reloaded=await request(app).get('/api/me').set(as()).expect(200)
  expect(reloaded.body.user.atelier.exposed).toEqual([item.id]);expect(reloaded.body.user.atelier.notebook).toEqual(notebook)
 })
 it('refuse les souvenirs vides ou trop longs',async()=>{
  const item=await drawing()
  for(const body of [{},{text:''},{text:'a'.repeat(6001)},{text:42}])await request(app).patch(`/api/completions/${item.id}/creation`).set(as()).send(body).expect(400)
 })
})
