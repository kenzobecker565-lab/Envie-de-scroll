import {
  isFixedActivityId,
  activePassions,
  activitiesFor,
  canPlayChallenge,
  canPlayStep,
  drawExtra,
  getActivity,
  getChallengeActivity,
  getMood,
  getPassion,
  getPathStep,
  isActivityRating,
  isBaseActivity,
  isChallengeId,
  isMoodId,
  isPathStepId,
  passionLevel,
  pickActivity,
  parseSkills,
  pickIntro,
  pickLessonIntro,
  quietActivitiesFor,
  skillActivitiesFor,
  unlockTime,
  type Activity,
  type ActivityExtra,
  type ActivityRating,
  type CreateProposalRequest,
  type Duration,
  type SessionDuration,
  FREE_FILM_ID,
  MAX_FILM_TITLE,
  isFilmId,
  isFreeDuration,
  type PassionId,
  type ProposalDTO,
} from '@scroll-up/shared'
import type { PrismaClient, Proposal, User } from '../db.ts'
import { ApiError, badRequest } from '../http/errors.ts'
import { localDate, localHour } from '../lib/time.ts'
import { parsePassions } from './users.ts'

/** Une activité proposée reste « à reprendre » pendant 12 h. */
const OPEN_PROPOSAL_TTL_MS = 12 * 3600_000

export function parseExtra(value: string | null): ActivityExtra | null {
  if (!value) return null
  try {
    return JSON.parse(value) as ActivityExtra
  } catch {
    return null
  }
}

export function toProposalDTO(proposal: Proposal): ProposalDTO {
  const activity = getActivity(proposal.activityId)
  const duration = proposal.duration as SessionDuration
  return {
    timerTracked: proposal.timerTracked,
    activeSeconds: proposal.activeSeconds,
    activeSince: proposal.activeSince?.toISOString() ?? null,
    id: proposal.id,
    external: proposal.external,
    activityId: proposal.activityId,
    passion: proposal.passion as PassionId,
    mood: isMoodId(proposal.mood) ? proposal.mood : null,
    duration,
    text: activity?.text ?? '',
    intro: proposal.intro,
    extra: parseExtra(proposal.extra),
    createdAt: proposal.createdAt.toISOString(),
    unlockAt: unlockTime(proposal.createdAt, duration).toISOString(),
  }
}

/**
 * Tire une activité pour la passion, le mood et le temps choisis.
 * - Nouveau parcours : les propositions encore ouvertes sont abandonnées.
 * - « Une autre idée » (`replacing`) : la proposition affichée est remplacée,
 *   et son activité écartée du tirage.
 * - Étape de parcours (`step`) : pas de tirage, l'étape elle-même, si elle est
 *   débloquée (étape précédente réussie, parcours ouvert ou ouvert d'emblée
 *   par le niveau déclaré).
 * - Passion avec niveau (Piano) : seules les activités adaptées au niveau.
 * - Sans humeur : tirage sans préférence d’énergie, avec une introduction neutre.
 */
export async function createProposal(
  prisma: PrismaClient,
  user: User,
  request: CreateProposalRequest,
  { random = Math.random, now = new Date() }: { random?: () => number; now?: Date } = {},
): Promise<Proposal> {
  const { passion, mood } = request, duration = request.duration as Duration
  if (![...parsePassions(user), ...activePassions(parsePassions(user))].includes(passion)) throw badRequest('Cette passion ne fait pas partie de ton profil')

  let currentId: string | undefined
  let currentProposal: Proposal | undefined
  if (request.replacing) {
    const current = await prisma.proposal.findFirst({ where: { id: request.replacing, userId: user.id } })
    if (!current) throw new ApiError(404, 'not_found', 'Proposition introuvable')
    if (current.status === 'completed') throw new ApiError(409, 'already_completed', 'Cette activité est déjà enregistrée')
    currentId = current.activityId
    currentProposal = current
  }

  let activity: Activity
  if (request.step !== undefined && isChallengeId(request.step)) {
    // Le mot du jour : celui d'aujourd'hui, ou un mot passé du mois (on rattrape quand on veut).
    const challenge = getChallengeActivity(request.step)
    if (!challenge || challenge.passion !== passion || challenge.duration !== duration) throw badRequest('Mot du jour invalide.')
    if (request.replacing) throw badRequest('Le mot du jour ne se remplace pas.')
    if (!canPlayChallenge(challenge.id, localDate(now, user.timezone))) throw new ApiError(409, 'locked', 'Ce mot n’est pas encore là\u00A0: reviens le jour venu.')
    activity = challenge
  } else if (request.step !== undefined && isBaseActivity(request.step)) {
    const selected = getActivity(request.step)!
    if (selected.passion !== passion || selected.duration !== duration) throw badRequest('Activité de l’atelier invalide.')
    if (request.replacing) {
      if (passion !== 'sport' || currentProposal?.passion !== 'sport' || currentProposal.duration !== duration) {
        throw badRequest('Une activité choisie dans l’atelier ne se remplace pas.')
      }
      if (currentProposal.status !== 'open') throw new ApiError(409, 'invalid_request', 'Cette séance n’est plus en cours.')
      if (selected.id === currentId || selected.id.includes('-lesson-')) throw badRequest('Choisis une autre séance.')
    }
    activity = selected
  } else if (request.step !== undefined) {
    const step = getPathStep(request.step)
    if (!step || step.passion !== passion || step.duration !== duration) throw badRequest('Étape de parcours invalide.')
    if (request.replacing) throw badRequest('Une étape de parcours ne se remplace pas.')
    const done = await prisma.completion.findMany({ where: { userId: user.id, passion }, select: { activityId: true, coins: true } })
    const level = passionLevel(passion, done.reduce((sum, row) => sum + row.coins, 0)).level
    const steps = done.map((row) => row.activityId).filter(isPathStepId)
    if (!canPlayStep(step, steps, level, parseSkills(user.skills)[passion])) throw new ApiError(409, 'locked', 'Cette étape n’est pas encore débloquée\u00A0: réussis d’abord la précédente.')
    activity = step
  } else if (isFreeDuration(duration)) {
    throw badRequest('Choisis ce que tu veux faire de ton temps libre.')
  } else {
    // Dernières activités proposées pour cette passion et ce temps.
    const recent = await prisma.proposal.findMany({
      where: { userId: user.id, passion, duration },
      orderBy: { createdAt: 'desc' },
      take: 12,
      select: { activityId: true },
    })
    // Les notes données (la plus récente par activité) font pencher le tirage, comme l'humeur.
    const rated = await prisma.completion.findMany({
      where: { userId: user.id, passion, duration },
      orderBy: { createdAt: 'asc' },
      select: { activityId: true, rating: true },
    })
    const ratings = Object.fromEntries(rated.filter((row) => isActivityRating(row.rating)).map((row) => [row.activityId, row.rating as ActivityRating]))
    // « Pas de son autour de toi » : seulement des activités qui se font sans écouter.
    const quietIds = request.quiet ? quietActivitiesFor(passion, duration).map((quiet) => quiet.id) : undefined
    // Passion avec niveau (Piano) : les activités adaptées au niveau déclaré. Le niveau resserre le tirage, sans jamais le vider.
    const skill = parseSkills(user.skills)[passion]
    const suited = skill ? skillActivitiesFor(passion, duration, skill).map((activity) => activity.id) : []
    const narrowed = quietIds ? quietIds.filter((id) => suited.includes(id)) : suited
    const unseen = passion === 'logique' || passion === 'francais' ? activitiesFor(passion, duration).filter(a => a.id !== currentId && !rated.some(row => row.activityId === a.id)).map(a => a.id) : []
    const allowedIds = unseen.length ? unseen : narrowed.length ? narrowed : quietIds
    if (allowedIds?.length === 0) {
      throw new ApiError(409, 'no_quiet', `Toutes les activités ${getPassion(passion).label} de ${duration}\u00A0min s’écoutent. Essaie un autre temps, ou une autre passion.`)
    }
    activity = pickActivity({ passion, duration, recentIds: recent.map((row) => row.activityId), currentId: currentId ?? recent[0]?.activityId, ratings, energy: mood ? getMood(mood).energy : undefined, allowedIds, random })
  }
  let extra: ActivityExtra | null = activity.extra ? drawExtra(activity.extra, random) : null
  if (activity.id === FREE_FILM_ID) {
    const title = typeof request.film?.title === 'string' ? request.film.title.trim() : ''
    if (!title || title.length > MAX_FILM_TITLE || (request.film?.id !== undefined && !isFilmId(request.film.id))) throw badRequest('Choisis un film.')
    extra = { kind: 'film', label: 'Le film choisi', items: [title], ...(request.film?.id ? { ref: request.film.id } : {}) }
  }

  const proposal = await prisma.$transaction(async tx => {
    await preserveOpenSessions(tx, user.id, now, request.replacing)
    return tx.proposal.create({
      data: {
        userId: user.id,
        timerTracked: isBaseActivity(activity.id) && !isFixedActivityId(activity.id) && (request.external === true || ['dessin','ecriture','piano','logique','francais','cinema'].includes(passion)),
        activeSince: now,
        external: request.external ?? false,
        activityId: activity.id,
        passion,
        mood: mood ?? null,
        duration,
        intro: mood ? pickIntro(mood, random, localHour(now, user.timezone)) : isPathStepId(activity.id) ? pickLessonIntro(random) : 'Un moment pour ta passion. Voici ton activité :',
        extra: extra ? JSON.stringify(extra) : null,
        createdAt: now,
      },
    })
  })
  return proposal
}

/** La dernière activité proposée et pas encore validée (moins de 12 h). */
export async function findOpenProposal(prisma: PrismaClient, user: User, now = new Date()): Promise<Proposal | null> {
  return prisma.proposal.findFirst({
    where: { userId: user.id, status: 'open', createdAt: { gte: new Date(now.getTime() - OPEN_PROPOSAL_TTL_MS) } },
    orderBy: { createdAt: 'desc' },
  })
}

/** Freeze the running counter before putting a session aside. Never discard its creation. */
export function activeSessionSeconds(proposal: {timerTracked:boolean;activeSeconds:number;activeSince:Date|null;createdAt:Date;duration:number}, now:Date):number {
  const seconds = proposal.timerTracked ? proposal.activeSeconds + (proposal.activeSince ? Math.max(0, (now.getTime()-proposal.activeSince.getTime())/1000) : 0) : Math.max(0,(now.getTime()-proposal.createdAt.getTime())/1000)
  // En temps libre, on suit jusqu'à six heures ; les minutons, eux, restent plafonnés.
  return Math.min(isFreeDuration(proposal.duration)?6*3600:proposal.duration*60,seconds)
}
async function preserveOpenSessions(db:Pick<PrismaClient,'proposal'>,userId:bigint,now:Date,replacing?:string) {
  const open=await db.proposal.findMany({where:{userId,status:'open'}})
  for(const proposal of open) await db.proposal.update({where:{id:proposal.id},data:{status:proposal.id===replacing?'replaced':'saved',activeSeconds:Math.floor(activeSessionSeconds(proposal,now)),activeSince:null}})
}
export async function listSavedProposals(prisma:PrismaClient,user:User) {
  return prisma.proposal.findMany({where:{userId:user.id,status:{in:['open','saved']}},orderBy:[{createdAt:'desc'},{id:'desc'}]})
}
export async function updateSession(prisma:PrismaClient,user:User,id:string,action:'pause'|'resume'|'drop',now:Date) {
 return prisma.$transaction(async tx=>{
  const proposal=await tx.proposal.findFirst({where:{id,userId:user.id,status:{in:['open','saved']}}})
  if(!proposal)throw new ApiError(404,'not_found','Cette séance n’est plus disponible.')
  // Ouverte puis refermée sans rien écrire : elle ne doit pas encombrer les séances à reprendre.
  if(action==='drop')return tx.proposal.update({where:{id},data:{status:'abandoned',activeSince:null}})
  if(action==='resume'&&proposal.status==='saved')await preserveOpenSessions(tx,user.id,now)
  return tx.proposal.update({where:{id},data:{timerTracked:proposal.timerTracked||(isBaseActivity(proposal.activityId)&&!isFixedActivityId(proposal.activityId)&&(proposal.external||['dessin','ecriture','piano','logique','francais','cinema'].includes(proposal.passion))),status:action==='resume'?'open':proposal.status,activeSeconds:Math.floor(activeSessionSeconds(proposal,now)),activeSince:action==='resume'?now:null}})
 })
}
