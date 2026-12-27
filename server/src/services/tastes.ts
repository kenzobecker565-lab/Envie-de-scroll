/** Les goûts d'une personne : ses choix de départ et ses gestes. Le classement, lui, se calcule dans l'app. */
import { dayOf, isUniverseId, MAX_PICKS, isTasteSignal, getCharacter, parseCharacterActivity, parseTastes, serializeTastes, type TasteEntry, type TasteState } from '@scroll-up/shared'
import type { PrismaClient, User } from '../db.ts'
import { badRequest } from '../http/errors.ts'

/** Goûts gardés + dessins terminés, retrouvés dans la galerie : rien à déclarer. */
export async function getTastes(prisma: PrismaClient, user: User): Promise<TasteState> {
  const [{ tastes }, rows] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: { tastes: true } }),
    prisma.completion.findMany({ where: { userId: user.id, passion: 'dessin' }, orderBy: { createdAt: 'asc' }, select: { activityId: true, createdAt: true } }),
  ])
  const state = parseTastes(tastes)
  const done = rows.flatMap((row): TasteEntry[] => {
    const parsed = parseCharacterActivity(row.activityId)
    return parsed ? [[parsed.character.id, 'done', dayOf(row.createdAt)]] : []
  })
  return { picks: state.picks, log: [...state.log, ...done].sort((a, b) => a[2] - b[2]) }
}

async function save(prisma: PrismaClient, user: User, change: (state: TasteState) => TasteState): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const { tastes } = await tx.user.findUniqueOrThrow({ where: { id: user.id }, select: { tastes: true } })
    await tx.user.update({ where: { id: user.id }, data: { tastes: serializeTastes(change(parseTastes(tastes)), tastes) } })
  })
}

export async function setTastePicks(prisma: PrismaClient, user: User, picks: unknown): Promise<TasteState> {
  if (!Array.isArray(picks) || picks.length > MAX_PICKS || !picks.every(isUniverseId)) throw badRequest('Choix d’univers invalide.')
  await save(prisma, user, (state) => ({ ...state, picks: [...new Set(picks as string[])] }))
  return getTastes(prisma, user)
}

/** Les gestes arrivent par petits paquets : [{ item, signal }]. « done » ne se déclare pas, il vient de la galerie. */
export async function addTasteSignals(prisma: PrismaClient, user: User, signals: unknown, now: Date): Promise<void> {
  if (!Array.isArray(signals) || signals.length === 0 || signals.length > 50) throw badRequest('Gestes invalides.')
  const entries = signals.map((value): TasteEntry => {
    const { item, signal } = (value ?? {}) as { item?: unknown; signal?: unknown }
    if (typeof item !== 'string' || !getCharacter(item) || !isTasteSignal(signal) || signal === 'done') throw badRequest('Geste inconnu.')
    return [item, signal, dayOf(now)]
  })
  await save(prisma, user, (state) => ({ ...state, log: [...state.log, ...entries] }))
}
