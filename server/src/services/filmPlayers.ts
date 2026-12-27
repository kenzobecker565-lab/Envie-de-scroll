/**
 * Les réponses film montrées aux autres joueurs, et leurs réactions.
 * Personne ne voit qui a écrit, ni qui a réagi.
 */
import {
  APP_FILM_POSTS, FILM_ROUND, filmLines, filmOptions, filmPostLines, filmSocial, normalizeTitle, sharingProblem,
  type FilmEcho, type FilmPostDTO, type FilmPostOption, type FilmPostResult, type FilmResult,
} from '@scroll-up/shared'
import { FILMS } from '@scroll-up/shared/filmCatalogue'
import type { Completion, PrismaClient, User } from '../db.ts'
import { ApiError, badRequest, notFound } from '../http/errors.ts'
import type { Notify } from './feedback.ts'

/** Retirée d'office au deuxième signalement, en attendant qu'un admin la relise. */
const REPORTS_TO_HIDE = 2
const POOL = 80
const MAX_PER_AUTHOR = 2

interface Post { id: string; activityId: string; result: FilmResult; authorId: bigint | null }
const BY_TITLE = new Map([...FILMS].reverse().map((film) => [normalizeTitle(film.title), film]))
const appPost = (id: string): Post | undefined => { const found = APP_FILM_POSTS.find((item) => item.id === id); return found && { ...found, authorId: null } }

function toPost(row: Pick<Completion, 'id' | 'activityId' | 'workshopData' | 'userId'>): Post | undefined {
  try { return filmSocial(row.activityId) && row.workshopData ? { id: row.id, activityId: row.activityId, result: JSON.parse(row.workshopData) as FilmResult, authorId: row.userId } : undefined } catch { return undefined }
}

function shuffle<T>(list: readonly T[], random: () => number): T[] {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [out[i], out[j]] = [out[j]!, out[i]!] }
  return out
}
/** Un tirage qui dépend seulement de la réponse : les choix ne bougent pas d'une fois à l'autre. */
function seeded(id: string): () => number {
  let state = [...id].reduce((sum, letter) => (Math.imul(sum, 31) + letter.charCodeAt(0)) >>> 0, 7) % 2147483646 + 1
  return () => { state = (state * 16807) % 2147483647; return (state - 1) / 2147483646 }
}

/** Quatre films connus : le bon, et trois du même genre si on peut. */
function guessOptions(post: Post): FilmPostOption[] {
  const typed = post.result.title ?? '', film = BY_TITLE.get(normalizeTitle(typed)), random = seeded(post.id), title = film?.title ?? typed
  const known = FILMS.filter((item) => item.fame >= 4 && item.age !== 16 && !item.after && normalizeTitle(item.title) !== normalizeTitle(title))
  const near = film ? known.filter((item) => item.genres[0] === film.genres[0]) : [], pool = near.length >= 12 ? near : known.filter((item) => item.fame === 5)
  const others = new Map<string, string>()
  for (const item of shuffle(pool, random)) { if (others.size === 3) break; others.set(normalizeTitle(item.title), item.title) }
  return shuffle([title, ...others.values()], random).map((label) => ({ id: normalizeTitle(label), label }))
}
const optionsOf = (post: Post) => (filmSocial(post.activityId)!.kind === 'guess' ? guessOptions(post) : filmOptions(post.activityId, post.result))
const answerOf = (post: Post) => (filmSocial(post.activityId)!.kind === 'guess' ? normalizeTitle(BY_TITLE.get(normalizeTitle(post.result.title ?? ''))?.title ?? post.result.title ?? '') : undefined)

function toDTO(post: Post): FilmPostDTO {
  const social = filmSocial(post.activityId)!
  // Bandes-annonces : le film choisi est dans la réponse, pas dans le titre.
  const wanted = post.activityId === 'film-15-trois-bandes-annonces' ? post.result.answers[0] : post.result.title
  const film = social.kind === 'keep' && wanted ? BY_TITLE.get(normalizeTitle(wanted)) : undefined
  return {
    id: post.id, activityId: post.activityId, fromApp: post.authorId === null, kind: social.kind, intro: social.intro, question: social.question,
    title: social.kind === 'guess' ? null : post.result.title, lines: filmPostLines(post.activityId, post.result), options: optionsOf(post),
    ...(film && film.age !== 16 ? { film: film.id } : {}),
  }
}

async function countChoices(prisma: PrismaClient, postId: string): Promise<{ counts: Record<string, number>; total: number }> {
  const rows = await prisma.filmReaction.groupBy({ by: ['choice'], where: { postId }, _count: true })
  const counts = Object.fromEntries(rows.map((row) => [row.choice, row._count as number]))
  return { counts, total: Object.values(counts).reduce((sum, count) => sum + count, 0) }
}

/** Cinq réponses au hasard parmi les récentes : jamais les siennes, ni deux fois la même. */
export async function filmRound(prisma: PrismaClient, user: User, random: () => number): Promise<FilmPostDTO[]> {
  const [reactions, reports] = await Promise.all([
    prisma.filmReaction.findMany({ where: { userId: user.id }, select: { postId: true } }),
    prisma.filmReport.findMany({ where: { userId: user.id }, select: { postId: true, block: true } }),
  ])
  const done = new Set([...reactions, ...reports].map((row) => row.postId)), blockedPosts = reports.filter((row) => row.block).map((row) => row.postId)
  const blocked = blockedPosts.length ? (await prisma.completion.findMany({ where: { id: { in: blockedPosts } }, select: { userId: true } })).map((row) => row.userId) : []
  const posts: Post[] = []
  for (let skip = 0; posts.length < POOL; skip += POOL) {
    const rows = await prisma.completion.findMany({ where: { sharedAt: { not: null }, hiddenAt: null, userId: { notIn: [user.id, ...blocked] } }, orderBy: [{ sharedAt: 'desc' }, { id: 'desc' }], skip, take: POOL, select: { id: true, activityId: true, workshopData: true, userId: true } })
    posts.push(...rows.filter((row) => !done.has(row.id)).flatMap((row) => toPost(row) ?? []))
    if (rows.length < POOL || skip >= POOL * 10) break
  }
  const perAuthor = new Map<bigint, number>(), picked: Post[] = []
  for (const post of shuffle(posts, random)) {
    const count = perAuthor.get(post.authorId!) ?? 0
    if (count >= MAX_PER_AUTHOR) continue
    perAuthor.set(post.authorId!, count + 1); picked.push(post)
    if (picked.length === FILM_ROUND) break
  }
  const spare = shuffle(APP_FILM_POSTS.filter((item) => !done.has(item.id)), random).map((item): Post => ({ ...item, authorId: null }))
  return shuffle([...picked, ...spare.slice(0, FILM_ROUND - picked.length)], random).map(toDTO)
}

async function visiblePost(prisma: PrismaClient, user: User, id: string): Promise<Post> {
  const written = appPost(id)
  if (written) return written
  const row = await prisma.completion.findFirst({ where: { id, sharedAt: { not: null }, hiddenAt: null, userId: { not: user.id } } })
  const post = row ? toPost(row) : undefined
  if (!post) throw notFound('Cette réponse n’est plus là. Passe à la suivante.')
  return post
}

export async function reactToFilm(prisma: PrismaClient, user: User, id: string, choice: unknown): Promise<FilmPostResult> {
  const post = await visiblePost(prisma, user, id)
  if (typeof choice !== 'string' || !optionsOf(post).some((option) => option.id === choice)) throw badRequest('Choix inconnu.')
  // La première réaction compte : on ne change pas d'avis après avoir vu les résultats.
  try { await prisma.filmReaction.create({ data: { userId: user.id, postId: id, choice } }) } catch (error) { if ((error as { code?: string }).code !== 'P2002') throw error }
  const answer = answerOf(post)
  return { ...(await countChoices(prisma, id)), ...(answer !== undefined ? { answer } : {}) }
}

export async function reportFilm(prisma: PrismaClient, user: User, id: string, block: boolean, notify: Notify | undefined, now: Date): Promise<void> {
  const post = await visiblePost(prisma, user, id)
  if (post.authorId === null) throw badRequest('Cette réponse est écrite par l’app. Dis-nous ce qui ne va pas dans « Donner mon avis ».')
  const known = await prisma.filmReport.findUnique({ where: { userId_postId: { userId: user.id, postId: id } } })
  if (known && (known.block || !block)) return
  await prisma.filmReport.upsert({ where: { userId_postId: { userId: user.id, postId: id } }, create: { userId: user.id, postId: id, block }, update: { block } })
  if (block) return
  const count = await prisma.filmReport.count({ where: { postId: id, block: false, resolved: false } })
  const hide = count >= REPORTS_TO_HIDE
  if (hide) await prisma.completion.updateMany({ where: { id, hiddenAt: null }, data: { hiddenAt: now } })
  const text = [post.result.title, ...filmLines(post.activityId, post.result).map((line) => line.text)].filter(Boolean).join('\n')
  await notify?.(`Une réponse film a été signalée (${count} fois).${hide ? ' Elle est cachée en attendant ton avis.' : ''}\n\n« ${text} »\n\nLa cacher : /retirer ${id}\nLa laisser : /remettre ${id}`).catch((error) => console.error('[film] Signalement non transmis', error))
}

/** Un admin retire une réponse, ou la remet et classe les signalements. */
export async function moderateFilm(prisma: PrismaClient, id: string, hidden: boolean): Promise<boolean> {
  const { count } = await prisma.completion.updateMany({ where: { id, sharedAt: { not: null } }, data: { hiddenAt: hidden ? new Date() : null } })
  if (count && !hidden) await prisma.filmReport.updateMany({ where: { postId: id, block: false }, data: { resolved: true } })
  return count > 0
}

/** Montrer une réponse après coup, ou la reprendre : elle disparaît aussitôt chez les autres. */
export async function shareFilm(prisma: PrismaClient, user: User, id: string, shared: unknown, now: Date): Promise<Completion> {
  if (typeof shared !== 'boolean') throw badRequest('Choix invalide.')
  const row = await prisma.completion.findFirst({ where: { id, userId: user.id, passion: 'cinema' } }), post = row ? toPost(row) : undefined
  if (!row || !post) throw notFound('Cette réponse ne peut pas être montrée.')
  if (shared) {
    if (user.id <= 0n) throw badRequest('Ouvre l’app depuis Telegram pour montrer ta réponse.')
    if (row.hiddenAt) throw new ApiError(409, 'invalid_request', 'Cette réponse a été retirée après un signalement. Elle reste dans ton carnet.')
    const problem = sharingProblem(row.activityId, post.result)
    if (problem) throw badRequest(problem)
  }
  return prisma.completion.update({ where: { id }, data: { sharedAt: shared ? (row.sharedAt ?? now) : null } })
}

/** Ce que les autres ont répondu à mes réponses, de la plus récente à la plus ancienne. */
export async function filmEchoes(prisma: PrismaClient, user: User): Promise<FilmEcho[]> {
  const rows = await prisma.completion.findMany({ where: { userId: user.id, sharedAt: { not: null } }, orderBy: { sharedAt: 'desc' }, take: 100 })
  if (!rows.length) return []
  const groups = await prisma.filmReaction.groupBy({ by: ['postId', 'choice'], where: { postId: { in: rows.map((row) => row.id) } }, _count: true })
  return rows.flatMap((row) => {
    const post = toPost(row)
    if (!post) return []
    const answer = answerOf(post), mine = groups.filter((group) => group.postId === row.id), options = optionsOf(post).map((option) => ({ ...option, count: (mine.find((group) => group.choice === option.id)?._count as number | undefined) ?? 0 }))
    return [{ completionId: row.id, hidden: Boolean(row.hiddenAt), total: options.reduce((sum, option) => sum + option.count, 0), ...(answer !== undefined ? { answer } : {}), options }]
  })
}
