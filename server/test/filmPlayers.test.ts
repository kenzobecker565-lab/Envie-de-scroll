import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import request from 'supertest'
import type { FilmEcho, FilmPostDTO } from '@scroll-up/shared'
import type { PrismaClient } from '../src/db.ts'
import { createApp } from '../src/http/app.ts'
import { createPhotoService } from '../src/photos/photos.ts'
import { moderateFilm } from '../src/services/filmPlayers.ts'
import { createTestDatabase, TEST_BOT_TOKEN, testClock } from './helpers.ts'

let prisma: PrismaClient, cleanup: () => Promise<void>, app: ReturnType<typeof createApp>, messages: string[]
beforeEach(() => {
  const database = createTestDatabase()
  prisma = database.prisma; cleanup = database.cleanup; messages = []
  app = createApp({
    prisma,
    config: { botToken: TEST_BOT_TOKEN, devAuth: true, initDataMaxAge: 0, signingSecret: 'secret-de-test', appDistDir: undefined },
    photos: createPhotoService({ telegram: undefined, storageChatId: undefined, localDir: `${database.dir}/photos` }),
    now: testClock().now, notify: async (text) => { messages.push(text) },
  })
})
afterEach(() => cleanup())
const as = (id: number) => ({ Authorization: `dev ${id}` })
async function write(user: number, film: { title?: string; answers: string[] }, { step = 'film-5-mal-raconte', shared = true, status = 201 } = {}) {
  await request(app).put('/api/me/passions').set(as(user)).send({ passions: ['cinema'] }).expect(200)
  const { body } = await request(app).post('/api/proposals').set(as(user)).send({ passion: 'cinema', duration: 5, step }).expect(201)
  return (await request(app).post('/api/completions').set(as(user)).send({ proposalId: body.proposal.id, film, shared }).expect(status)).body
}
const round = async (user: number) => (await request(app).get('/api/film-players').set(as(user)).expect(200)).body.posts as FilmPostDTO[]
const fromPlayers = async (user: number) => (await round(user)).filter((post) => !post.fromApp)
const react = (user: number, id: string, choice: string) => request(app).post(`/api/film-players/${id}/reaction`).set(as(user)).send({ choice })
const report = (user: number, id: string, block = false) => request(app).post(`/api/film-players/${id}/report`).set(as(user)).send({ block })
const echoes = async (user: number) => (await request(app).get('/api/film-players/mine').set(as(user)).expect(200)).body.items as FilmEcho[]
const RAT = { title: 'ratatouille', answers: ['Un cuisinier se laisse tirer les cheveux.'] }

describe('réactions entre joueurs', () => {
  it('garde tout privé par défaut, et ne dit jamais qui a écrit', async () => {
    await write(1, RAT, { shared: false })
    expect(await fromPlayers(2)).toEqual([])
    const { completion } = await write(1, RAT)
    expect(completion.shared).toBe(true)
    expect(await fromPlayers(1)).toEqual([])
    const [post] = await fromPlayers(2)
    expect(post).toMatchObject({ id: completion.id, kind: 'guess', title: null, fromApp: false })
    expect(Object.keys(post!).sort()).toEqual(['activityId', 'fromApp', 'id', 'intro', 'kind', 'lines', 'options', 'question', 'title'])
    expect(await round(2)).toHaveLength(5)
  })
  it('propose quatre films stables, puis donne la réponse et les comptes', async () => {
    const { completion } = await write(1, RAT)
    const options = (await fromPlayers(2))[0]!.options
    expect(options).toHaveLength(4)
    expect(options.map((option) => option.label)).toContain('Ratatouille')
    expect((await fromPlayers(3))[0]!.options).toEqual(options)
    const wrong = options.find((option) => option.id !== 'ratatouille')!.id
    expect((await react(2, completion.id, 'ratatouille').expect(200)).body).toEqual({ counts: { ratatouille: 1 }, total: 1, answer: 'ratatouille' })
    // On ne change pas d'avis après avoir vu la réponse.
    expect((await react(2, completion.id, wrong).expect(200)).body.counts).toEqual({ ratatouille: 1 })
    expect((await react(3, completion.id, wrong).expect(200)).body.total).toBe(2)
    await react(3, completion.id, 'autre').expect(400)
    await react(1, completion.id, 'ratatouille').expect(404)
    expect(await fromPlayers(2)).toEqual([])
    const [echo] = await echoes(1)
    expect(echo).toMatchObject({ completionId: completion.id, total: 2, hidden: false })
    expect(echo!.options.find((option) => option.id === 'ratatouille')!.count).toBe(1)
    expect(await echoes(2)).toEqual([])
  })
  it('refuse de montrer un texte à problème, sans perdre la séance', async () => {
    expect((await write(1, { title: 'Shrek', answers: ['Écris-moi sur truc.com'] }, { status: 400 })).error.message).toMatch('lien')
    expect(await prisma.completion.count()).toBe(0)
    expect((await prisma.proposal.findFirst())!.status).toBe('open')
    await write(1, { answers: ['a', 'b', 'c'] }, { step: 'film-5-une-scene-en-anglais', status: 400 })
  })
  it('laisse montrer ou reprendre une réponse à tout moment', async () => {
    const { completion } = await write(1, RAT, { shared: false }), put = (user: number, shared: unknown) => request(app).put(`/api/film-players/mine/${completion.id}`).set(as(user)).send({ shared })
    await put(2, true).expect(404); await put(1, 'oui').expect(400)
    expect((await put(1, true).expect(200)).body.completion.shared).toBe(true)
    expect(await fromPlayers(2)).toHaveLength(1)
    await put(1, false).expect(200)
    expect(await fromPlayers(2)).toEqual([])
    await react(2, completion.id, 'ratatouille').expect(404)
  })
  it('cache au premier signalement pour soi, au deuxième pour tous, et prévient l’admin', async () => {
    const { completion } = await write(1, RAT)
    await report(2, completion.id).expect(204); await report(2, completion.id).expect(204)
    expect(messages).toHaveLength(1); expect(messages[0]).toContain(`/retirer ${completion.id}`)
    expect(await fromPlayers(2)).toEqual([]); expect(await fromPlayers(3)).toHaveLength(1)
    await report(3, completion.id).expect(204)
    expect(await fromPlayers(4)).toEqual([]); expect((await echoes(1))[0]!.hidden).toBe(true)
    // Retirer puis remontrer ne contourne pas la décision.
    const put = (shared: boolean) => request(app).put(`/api/film-players/mine/${completion.id}`).set(as(1)).send({ shared })
    await put(false).expect(200); await put(true).expect(409)
  })
  it('laisse un admin trancher', async () => {
    const { completion } = await write(1, RAT)
    await report(2, completion.id); await report(3, completion.id)
    expect(await moderateFilm(prisma, completion.id, false)).toBe(true)
    expect(await fromPlayers(4)).toHaveLength(1); expect(await fromPlayers(2)).toEqual([])
    await report(4, completion.id).expect(204)
    expect(await fromPlayers(5)).toHaveLength(1)
    expect(await moderateFilm(prisma, completion.id, true)).toBe(true); expect(await fromPlayers(5)).toEqual([])
    expect(await moderateFilm(prisma, 'inconnu', true)).toBe(false)
  })
  it('masque tout un joueur, sans le signaler', async () => {
    const { completion } = await write(1, RAT); await write(1, { title: 'Shrek', answers: ['Un voisin râle.'] }); await write(5, { title: 'Coco', answers: ['Une guitare et des squelettes.'] })
    await report(2, completion.id, true).expect(204)
    expect(messages).toEqual([]); expect(await fromPlayers(2)).toHaveLength(1); expect(await fromPlayers(3)).toHaveLength(3)
  })
  it('joue avec les réponses de Minuton quand il n’y a personne', async () => {
    const posts = await round(2)
    expect(posts).toHaveLength(5); expect(posts.every((post) => post.fromApp)).toBe(true)
    await react(2, posts[0]!.id, posts[0]!.options[0]!.id).expect(200)
    await report(2, posts[1]!.id).expect(400)
    for (let i = 0; i < 6; i++) for (const post of await round(2)) await react(2, post.id, post.options[0]!.id).expect(200)
    expect(await round(2)).toEqual([])
  })
  it('range un film conseillé, et efface tout avec le compte', async () => {
    const { completion } = await write(1, { title: 'Paddington', answers: ['Il me calme.'] }, { step: 'film-5-film-doudou' })
    expect((await fromPlayers(2))[0]).toMatchObject({ kind: 'keep', title: 'Paddington', film: 'paddington-2014' })
    await react(2, completion.id, 'oui').expect(200); await report(3, completion.id)
    await request(app).delete('/api/me').set(as(1)).expect((res) => expect(res.status).toBeLessThan(300))
    expect([await prisma.filmReaction.count(), await prisma.filmReport.count()]).toEqual([0, 0])
    expect(await fromPlayers(2)).toEqual([])
  })
})
