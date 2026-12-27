import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import request from 'supertest'
import type { ProposalResponse } from '@scroll-up/shared'
import type { PrismaClient } from '../src/db.ts'
import { createApp } from '../src/http/app.ts'
import { createPhotoService } from '../src/photos/photos.ts'
import { createTestDatabase, TEST_BOT_TOKEN, testClock } from './helpers.ts'

let prisma: PrismaClient, cleanup: () => Promise<void>, app: ReturnType<typeof createApp>, clock: ReturnType<typeof testClock>
beforeEach(async () => {
  const database = createTestDatabase()
  prisma = database.prisma; cleanup = database.cleanup
  clock = testClock()
  app = createApp({
    prisma,
    config: { botToken: TEST_BOT_TOKEN, devAuth: true, initDataMaxAge: 0, signingSecret: 'secret-de-test', appDistDir: undefined },
    photos: createPhotoService({ telegram: undefined, storageChatId: undefined, localDir: `${database.dir}/photos` }),
    now: clock.now,
  })
  await request(app).put('/api/me/passions').set(as()).send({ passions: ['cinema'] }).expect(200)
})
afterEach(() => cleanup())
const as = (id = 42) => ({ Authorization: `dev ${id}` })
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
async function open(step: string, duration: 5 | 15 | 30) {
  return ((await request(app).post('/api/proposals').set(as()).send({ passion: 'cinema', duration, step }).expect(201)).body as ProposalResponse).proposal
}

describe('passion film', () => {
  it('garde le titre et les réponses, et compte les minutes passées', async () => {
    const proposal = await open('film-5-l-avocat-du-mechant', 5)
    expect(proposal.timerTracked).toBe(true)
    clock.advanceMinutes(3)
    const { body } = await request(app).post('/api/completions').set(as()).send({ proposalId: proposal.id, film: { title: 'Scar', answers: ['On a préféré son frère', '', ''] } }).expect(201)
    expect(body.coinsEarned).toBe(3)
    expect(body.completion).toMatchObject({ passion: 'cinema', exploredTitle: 'Scar', text: 'Première raison : On a préféré son frère', workshop: null, photoPending: false, film: { version: 1, title: 'Scar' } })
    const list = await request(app).get('/api/completions?passion=cinema').set(as()).expect(200)
    expect(list.body.items).toHaveLength(1)
    expect(list.body.items[0].film.answers[0]).toBe('On a préféré son frère')
    await request(app).post('/api/completions').set(as()).send({ proposalId: proposal.id, film: { answers: ['encore'] } }).expect(409)
  })
  it('ne paie jamais plus que la durée choisie, même si on revient tard', async () => {
    const proposal = await open('film-15-un-petit-film', 15)
    clock.advanceMinutes(90)
    expect((await request(app).post('/api/completions').set(as()).send({ proposalId: proposal.id, film: { title: 'Un court', answers: ['drôle'] } }).expect(201)).body.coinsEarned).toBe(15)
  })
  it('refuse une réponse vide ou mal formée, sans fermer la séance', async () => {
    const proposal = await open('film-5-mal-raconte', 5)
    for (const film of [undefined, {}, { answers: [' '] }, { answers: ['a', 'b'] }, 'oups']) await request(app).post('/api/completions').set(as()).send({ proposalId: proposal.id, film }).expect(400)
    await request(app).post('/api/completions').set(as()).send({ proposalId: proposal.id, film: { answers: ['Un rat cuisine.'] } }).expect(201)
  })
  it('joint une photo seulement aux activités qui en demandent une', async () => {
    const poster = await open('film-30-l-affiche', 30)
    const done = await request(app).post('/api/completions').set(as()).field('proposalId', poster.id).field('film', JSON.stringify({ title: 'Là-haut', answers: ['La maison'] })).attach('photo', PNG, { filename: 'a.png', contentType: 'image/png' }).expect(201)
    expect(done.body.completion.photoUrl).toBeTruthy()
    expect(done.body.completion.film.title).toBe('Là-haut')
    const words = await open('film-5-cinq-mots', 5)
    const plain = await request(app).post('/api/completions').set(as()).field('proposalId', words.id).field('film', JSON.stringify({ answers: ['mer'] })).attach('photo', PNG, { filename: 'a.png', contentType: 'image/png' }).expect(201)
    expect(plain.body.completion.photoUrl).toBeNull()
  })
  it('oublie une séance ouverte puis refermée sans rien faire', async () => {
    const proposal = await open('film-5-film-doudou', 5)
    await request(app).post(`/api/proposals/${proposal.id}/session`).set(as(43)).send({ action: 'drop' }).expect(404)
    await request(app).post(`/api/proposals/${proposal.id}/session`).set(as()).send({ action: 'drop' }).expect(200)
    expect((await request(app).get('/api/proposals/saved').set(as()).expect(200)).body.items).toEqual([])
    await request(app).post('/api/completions').set(as()).send({ proposalId: proposal.id, film: { answers: ['a'] } }).expect(409)
  })

  const openFilm = (film: unknown, duration = 60, step: string | undefined = 'film-libre') => request(app).post('/api/proposals').set(as()).send({ passion: 'cinema', duration, ...(step ? { step } : {}), film })
  it('lance un film entier en temps libre, le note et s’en souvient', async () => {
    const { body } = await openFilm({ title: 'Le Voyage de Chihiro', id: 'le-voyage-de-chihiro-2001' }).expect(201)
    expect(body.proposal).toMatchObject({ duration: 60, activityId: 'film-libre', extra: { items: ['Le Voyage de Chihiro'], ref: 'le-voyage-de-chihiro-2001' } })
    clock.advanceMinutes(125)
    await request(app).post('/api/completions').set(as()).send({ proposalId: body.proposal.id, film: { answers: ['Beau'] } }).expect(400)
    const done = await request(app).post('/api/completions').set(as()).send({ proposalId: body.proposal.id, film: { rating: 5, emotion: 'wow', answers: ['Le train sur l’eau.'] } }).expect(201)
    // Deux heures de film, mais jamais plus de 60 minutons.
    expect(done.body.coinsEarned).toBe(60)
    expect(done.body.completion).toMatchObject({ duration: 60, exploredTitle: 'Le Voyage de Chihiro', film: { rating: 5, emotion: 'wow', title: 'Le Voyage de Chihiro' } })
    expect((await request(app).get('/api/films').set(as()).expect(200)).body.shelf).toEqual([['le-voyage-de-chihiro-2001', 'love']])
  })
  it('accepte un titre hors de la base et une note sans phrase', async () => {
    const { body } = await openFilm({ title: 'Le film de mon cousin' }).expect(201)
    clock.advanceMinutes(20)
    expect((await request(app).post('/api/completions').set(as()).send({ proposalId: body.proposal.id, film: { rating: 2, answers: [] } }).expect(201)).body.coinsEarned).toBe(20)
    expect((await request(app).get('/api/films').set(as())).body.shelf).toEqual([])
  })
  it('refuse le temps libre sans film, un mauvais titre ou une mauvaise note', async () => {
    for (const film of [undefined, {}, { title: '  ' }, { title: 'a'.repeat(81) }, { title: 'Coco', id: '../x' }, 'Coco', null]) await openFilm(film).expect(400)
    await openFilm({ title: 'Coco' }, 60, '').expect(400)
    await openFilm({ title: 'Coco' }, 30).expect(400)
    const { body } = await openFilm({ title: 'Coco' }).expect(201)
    for (const film of [{ rating: 6, answers: [] }, { rating: 3, emotion: 'constructor', answers: [] }, { rating: '4', answers: [] }]) await request(app).post('/api/completions').set(as()).send({ proposalId: body.proposal.id, film }).expect(400)
  })
  it('range les films par personne, sans toucher aux goûts de dessin', async () => {
    const send = (marks: unknown, id = 42) => request(app).post('/api/films').set(as(id)).send({ marks })
    await request(app).post('/api/tastes/signals').set(as()).send({ signals: [{ item: 'naruto', signal: 'like' }] })
    const before = (await request(app).get('/api/tastes').set(as()).expect(200)).body
    await send([{ film: 'coco-2017', mark: 'love' }, { film: 'shrek-2001', mark: 'want' }]).expect(200)
    expect((await send([{ film: 'coco-2017', mark: 'meh' }, { film: 'shrek-2001', mark: null }]).expect(200)).body.shelf).toEqual([['coco-2017', 'meh']])
    expect((await request(app).get('/api/tastes').set(as())).body).toEqual(before)
    expect((await request(app).get('/api/films').set(as(43))).body.shelf).toEqual([])
    for (const marks of [undefined, [], [{ film: 'Coco !', mark: 'love' }], [{ film: 'coco-2017', mark: 'adore' }], [null]]) await send(marks).expect(400)
  })
  it('cite les films dont on a parlé, sauf ceux qu’on critique', async () => {
    for (const [step, title] of [['film-5-film-doudou', 'Paddington'], ['film-5-avis-qui-fache', 'Titanic']] as const) {
      const proposal = await open(step, 5)
      await request(app).post('/api/completions').set(as()).send({ proposalId: proposal.id, film: { title, answers: ['Voilà.'] } }).expect(201)
    }
    expect((await request(app).get('/api/films').set(as())).body.titles).toEqual(['Paddington'])
  })
})
