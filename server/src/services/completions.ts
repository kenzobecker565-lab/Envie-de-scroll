import {drawingActivity} from '@scroll-up/shared'
import { validateSport } from '@scroll-up/shared'
import {
  isPianoPracticeActivity,
  coinsFor,
  isWorkshop,
  isBaseActivity,
  isFixedActivityId,
  validateWorkshop,
  filmTask,
  FREE_FILM_ID,
  sharingProblem,
  markFromRating,
  validateFreeFilm,
  type SessionDuration,
  filmText,
  validateFilm,
  workshopCoins,
  workshopSolved,
  getActivity,
  getPassion,
  isActivityRating,
  isMoodId,
  keyboardMelody,
  MAX_TEXT_LENGTH,
  MAX_TITLE_LENGTH,
  UNLOCK_TOLERANCE_MS,
  unlockTime,
  type CompletionDTO,
  type PassionId,
} from '@scroll-up/shared'
import type { Completion, PrismaClient, User } from '../db.ts'
import { ApiError, badRequest } from '../http/errors.ts'
import { localDate } from '../lib/time.ts'
import type { IncomingPhoto, PhotoService } from '../photos/photos.ts'
import { markOneFilm } from './films.ts'
import { projectForPassion } from './projects.ts'
import { activeSessionSeconds, parseExtra } from './proposals.ts'

export interface CompleteInput {
  external?: boolean
  sport?: unknown
  workshop?: unknown
  film?: unknown
  /** Film : montrer la réponse aux autres joueurs, sans nom. */
  shared?: boolean
  proposalId: string
  text?: string
  exploredTitle?: string
  photo?: IncomingPhoto
  /** Leçon de piano : la mélodie jouée jusqu'au bout sur le clavier de l'appli. */
  played?: boolean
  /** Ranger tout de suite la création dans ce projet. */
  projectId?: string
}

function clean(value: string | undefined, max: number): string | null {
  const trimmed = value?.trim()
  if (!trimmed) return null
  if (trimmed.length > max) throw badRequest(`Texte trop long (${max} caractères au maximum)`)
  return trimmed
}

/**
 * Valide une activité proposée et crédite les minutons (1 minute = 1 minuton).
 *
 * - Dessin : avec une photo, ou sans photo une fois la durée écoulée.
 * - Écriture : avec le texte produit, ou sans texte une fois la durée écoulée.
 * - Film : avec au moins une réponse ; les minutes réellement passées comptent.
 * - Musique, Piano : une fois la durée écoulée (garde-fou temporel léger),
 *   avec, si on veut, le titre exploré.
 * - Leçon de piano (mode progression) : dès que la mélodie de la leçon a été
 *   jouée sur le clavier de l'appli, sans attendre ; son titre est gardé.
 * - Énigmes, Français : dès qu'on veut, même sans tout résoudre. La durée
 *   entière en minutons seulement si tout est juste sans avoir vu de solution ;
 *   sinon, les minutes réellement passées depuis l'ouverture.
 */
export async function completeProposal(
  prisma: PrismaClient,
  photos: PhotoService,
  user: User,
  input: CompleteInput,
  now = new Date(),
): Promise<Completion> {
  const proposal = await prisma.proposal.findFirst({ where: { id: input.proposalId, userId: user.id } })
  if (!proposal) throw new ApiError(404, 'not_found', 'Proposition introuvable')
  if (proposal.status === 'completed') throw new ApiError(409, 'already_completed', 'Cette activité est déjà enregistrée')
  if (proposal.status !== 'open') throw new ApiError(409, 'invalid_request', 'Cette activité n’est plus en cours\u00A0: relance « J’ai envie de scroller ».')

  const passion = getPassion(proposal.passion as PassionId)
  const external = input.external === true
  if (external && (!isBaseActivity(proposal.activityId) || isFixedActivityId(proposal.activityId))) throw badRequest('Les leçons se valident dans leur parcours.')
  let workshop: ReturnType<typeof validateWorkshop> | undefined
  if (isWorkshop(passion.id) && !external) {
    try { workshop = validateWorkshop(proposal.activityId, input.workshop) }
    catch (error) { throw badRequest(error instanceof Error ? error.message : "Atelier invalide.") }
  }
  let sport: ReturnType<typeof validateSport> | undefined
  if (passion.id==='sport' && !external) {
    try { sport=validateSport(proposal.activityId,input.sport) }
    catch(error){throw badRequest(error instanceof Error ? error.message : 'Séance invalide.')}
  }
  const filmActivity = filmTask(proposal.activityId)
  let film: ReturnType<typeof validateFilm> | undefined
  const freeFilm = proposal.activityId === FREE_FILM_ID ? parseExtra(proposal.extra) : null
  if (filmActivity || freeFilm) {
    try { film = freeFilm ? validateFreeFilm(freeFilm.items[0] ?? 'Mon film', input.film) : validateFilm(proposal.activityId, input.film) }
    catch (error) { throw badRequest(error instanceof Error ? error.message : 'Réponse invalide.') }
  }
  if (input.shared) {
    if (user.id <= 0n) throw badRequest('Ouvre l’app depuis Telegram pour montrer ta réponse.')
    const problem = film ? sharingProblem(proposal.activityId, film) : 'Cette activité reste dans ton carnet.'
    if (problem) throw badRequest(problem)
  }
  const drawing=drawingActivity(proposal.activityId)
  const duration = proposal.duration as SessionDuration
  const text = film ? filmText(proposal.activityId, film) || null : passion.proof === 'texte'||drawing ? clean(input.text, MAX_TEXT_LENGTH) : null
  const melody = input.played ? keyboardMelody(proposal.activityId) : undefined
  const exploredTitle = film ? film.title : passion.proof === 'titre'||drawing||external ? (sport?.summary ?? workshop?.summary ?? clean(input.exploredTitle, MAX_TITLE_LENGTH) ?? melody?.title ?? null) : null
  const photo = passion.proof === 'photo' || filmActivity?.photo ? input.photo : undefined

  const project = input.projectId ? await projectForPassion(prisma, user, input.projectId, proposal.passion) : null

  const activeSeconds=activeSessionSeconds(proposal,now)
  const hasProof = Boolean(film || text || photo || melody || workshop)
  const unlocked = proposal.timerTracked ? activeSeconds*1000>=duration*60000-UNLOCK_TOLERANCE_MS : now.getTime() >= unlockTime(proposal.createdAt, duration).getTime() - UNLOCK_TOLERANCE_MS
  if (!external && isPianoPracticeActivity(proposal.activityId) && !unlocked) throw new ApiError(409, 'too_early', 'Continue à pratiquer jusqu’à la fin de la séance.')
  if (!external && !drawing && !hasProof && !unlocked) {
    throw passion.timeGuard
      ? new ApiError(409, 'too_early', `Encore un peu de patience\u00A0: l’activité dure ${duration} minutes.`)
      : new ApiError(409, 'proof_required', passion.proof === 'photo' ? 'Ajoute la photo de ton dessin.' : 'Ajoute le texte que tu as écrit.')
  }

  if((external||drawing)&&!text&&!photo&&activeSeconds<60)throw new ApiError(409,'too_early','Prends au moins une minute pour cette activité, ou garde-la pour plus tard.')
  const sawSolution = (input.workshop as { sawSolution?: unknown } | undefined)?.sawSolution === true
  const coins = external || drawing || film ? Math.min(duration, Math.floor(activeSeconds/60)) : workshop
    ? workshopCoins(duration, { solved: !sawSolution && workshopSolved(workshop), elapsedMs: activeSeconds*1000 })
    : coinsFor(duration)

  let photoRef: string | null = null
  if (photo) {
    try {
      photoRef = await photos.save(photo, `${passion.label} · utilisateur ${user.id} · ${proposal.activityId}`)
    } catch (error) {
      console.error('[photos] Échec de l’enregistrement', error)
      throw new ApiError(502, 'photo_failed', 'La photo n’a pas pu être enregistrée. Réessaie dans un instant.')
    }
  }

  try {
    const [completion] = await prisma.$transaction([
      prisma.completion.create({
        data: {
          userId: user.id,
          proposalId: proposal.id,
          activityId: proposal.activityId,
          passion: proposal.passion,
          mood: proposal.mood,
          duration,
          activityText: getActivity(proposal.activityId)?.text ?? '',
          extra: proposal.extra,
          coins,
          text,
          exploredTitle,
          workshopData: film ? JSON.stringify(film) : sport ? JSON.stringify(sport) : workshop ? JSON.stringify(workshop) : null,
          photoRef,
          photoPending: passion.proof === 'photo' && !photoRef,
          localDate: localDate(now, user.timezone),
          projectId: project?.id ?? null,
          sharedAt: input.shared ? now : null,
          createdAt: now,
        },
      }),
      prisma.proposal.update({ where: { id: proposal.id }, data: { status: 'completed', activeSeconds:Math.floor(activeSeconds), activeSince:null } }),
    ])
    if (freeFilm?.ref && film?.rating) await markOneFilm(prisma, user, freeFilm.ref, markFromRating(film.rating))
    return completion
  } catch (error) {
    // Double appui sur « Enregistrer » : la contrainte d'unicité protège.
    if ((error as { code?: string }).code === 'P2002') throw new ApiError(409, 'already_completed', 'Cette activité est déjà enregistrée')
    throw error
  }
}

export async function listCompletions(
  prisma: PrismaClient,
  user: User,
  { cursor, limit, passion }: { cursor?: string; limit: number; passion?: PassionId },
): Promise<{ items: Completion[]; nextCursor: string | null }> {
  const rows = await prisma.completion.findMany({
    where: { userId: user.id, ...(passion ? { passion } : {}) },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  })
  const items = rows.slice(0, limit)
  return { items, nextCursor: rows.length > limit ? (items.at(-1)?.id ?? null) : null }
}

export function toCompletionDTO(completion: Completion, photoUrl: (completion: Completion) => string): CompletionDTO {
  return {
    sport: completion.passion==='sport' && completion.workshopData ? JSON.parse(completion.workshopData) : null,
    film: completion.passion==='cinema' && completion.workshopData ? JSON.parse(completion.workshopData) : null,
    workshop: completion.passion!=='sport' && completion.passion!=='cinema' && completion.workshopData ? JSON.parse(completion.workshopData) : null,
    shared: Boolean(completion.sharedAt),
    id: completion.id,
    activityId: completion.activityId,
    passion: completion.passion as PassionId,
    mood: isMoodId(completion.mood) ? completion.mood : null,
    duration: completion.duration as SessionDuration,
    activityText: completion.activityText,
    extra: parseExtra(completion.extra),
    coins: completion.coins,
    text: completion.text,
    exploredTitle: completion.exploredTitle,
    photoUrl: completion.photoRef ? photoUrl(completion) : null,
    photoPending: completion.photoPending,
    rating: isActivityRating(completion.rating) ? completion.rating : null,
    projectId: completion.projectId,
    createdAt: completion.createdAt.toISOString(),
  }
}

/** Délai pendant lequel une photo envoyée au bot peut rejoindre un dessin. */
const BOT_PHOTO_WINDOW_MS = 7 * 24 * 3600_000

/**
 * Une photo envoyée directement au bot rejoint le dernier dessin enregistré
 * sans photo (sur les 7 derniers jours). Renvoie ce dessin, ou `null`.
 */
export async function attachBotPhoto(prisma: PrismaClient, userId: bigint, photoRef: string, now = new Date()): Promise<Completion | null> {
  const pending = await prisma.completion.findFirst({
    where: { userId, passion: 'dessin', photoPending: true, createdAt: { gte: new Date(now.getTime() - BOT_PHOTO_WINDOW_MS) } },
    orderBy: { createdAt: 'desc' },
  })
  if (!pending) return null
  return prisma.completion.update({ where: { id: pending.id }, data: { photoRef, photoPending: false } })
}
