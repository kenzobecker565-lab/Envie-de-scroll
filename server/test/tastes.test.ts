import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import request from 'supertest'
import type { ProposalResponse } from '@scroll-up/shared'
import type { PrismaClient } from '../src/db.ts'
import { createApp } from '../src/http/app.ts'
import { createPhotoService } from '../src/photos/photos.ts'
import { createTestDatabase, TEST_BOT_TOKEN, testClock } from './helpers.ts'

let prisma: PrismaClient, cleanup: () => Promise<void>, app: ReturnType<typeof createApp>, clock: ReturnType<typeof testClock>
beforeEach(() => {
  const database = createTestDatabase()
  prisma = database.prisma; cleanup = database.cleanup
  clock = testClock()
  app = createApp({
    prisma,
    config: { botToken: TEST_BOT_TOKEN, devAuth: true, initDataMaxAge: 0, signingSecret: 'secret-de-test', appDistDir: undefined },
    photos: createPhotoService({ telegram: undefined, storageChatId: undefined, localDir: `${database.dir}/photos` }),
    now: clock.now,
  })
})
afterEach(() => cleanup())
const as = (id = 42) => ({ Authorization: `dev ${id}` })

describe('goûts', () => {
  it('garde les univers choisis et les gestes, chacun chez soi', async () => {
    expect((await request(app).get('/api/tastes').set(as()).expect(200)).body).toEqual({ picks: [], log: [] })
    await request(app).put('/api/tastes').set(as()).send({ picks: ['naruto', 'zelda', 'naruto'] }).expect(200)
    await request(app).post('/api/tastes/signals').set(as()).send({ signals: [{ item: 'naruto.kakashi', signal: 'like' }, { item: 'disney.elsa', signal: 'skip' }] }).expect(204)
    const { body } = await request(app).get('/api/tastes').set(as()).expect(200)
    expect(body.picks).toEqual(['naruto', 'zelda'])
    expect(body.log.map((entry: unknown[]) => entry.slice(0, 2))).toEqual([['naruto.kakashi', 'like'], ['disney.elsa', 'skip']])
    expect((await request(app).get('/api/tastes').set(as(43)).expect(200)).body).toEqual({ picks: [], log: [] })
  })
  it('refuse ce qui n’existe pas', async () => {
    await request(app).put('/api/tastes').set(as()).send({ picks: ['inconnu'] }).expect(400)
    await request(app).put('/api/tastes').set(as()).send({}).expect(400)
    for (const signals of [[], [{ item: 'x', signal: 'like' }], [{ item: 'naruto.kakashi', signal: 'done' }], [null], 'oups']) await request(app).post('/api/tastes/signals').set(as()).send({ signals }).expect(400)
  })
  it('lance le dessin d’un personnage, le range dans la galerie et s’en souvient', async () => {
    await request(app).put('/api/me/passions').set(as()).send({ passions: ['dessin'] }).expect(200)
    const step = 'dessin-perso-5-naruto.kakashi'
    const { proposal } = (await request(app).post('/api/proposals').set(as()).send({ passion: 'dessin', duration: 5, step }).expect(201)).body as ProposalResponse
    expect(proposal.text).toContain('Dessine Kakashi (Naruto)')
    expect(proposal.timerTracked).toBe(true)
    await request(app).post('/api/proposals').set(as()).send({ passion: 'dessin', duration: 15, step }).expect(400)
    clock.advanceMinutes(2)
    const done = await request(app).post('/api/completions').set(as()).send({ proposalId: proposal.id, external: true }).expect(201)
    expect(done.body.completion.activityId).toBe(step)
    const { body } = await request(app).get('/api/tastes').set(as()).expect(200)
    expect(body.log.map((entry: unknown[]) => entry.slice(0, 2))).toEqual([['naruto.kakashi', 'done']])
  })
})
