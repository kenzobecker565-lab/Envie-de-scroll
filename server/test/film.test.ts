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
})
