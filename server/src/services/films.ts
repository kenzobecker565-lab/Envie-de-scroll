/** L'étagère de films : ce qu'on a aimé, vu, écarté ou mis de côté. Les propositions, elles, se calculent dans l'app. */
import { FILM_MENTIONS, isFilmId, isFilmMark, markFilm, readShelf, writeShelf, type FilmMark, type FilmShelf } from '@scroll-up/shared'
import type { PrismaClient, User } from '../db.ts'
import { badRequest } from '../http/errors.ts'

export async function getShelf(prisma: PrismaClient, user: User): Promise<FilmShelf> {
  return readShelf((await prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: { tastes: true } })).tastes)
}

/** Les derniers films cités dans les activités, tels qu'écrits : l'app les cherche dans sa base. */
export async function mentionedTitles(prisma: PrismaClient, user: User): Promise<string[]> {
  const rows = await prisma.completion.findMany({ where: { userId: user.id, passion: 'cinema', activityId: { in: [...FILM_MENTIONS] }, exploredTitle: { not: null } }, orderBy: { createdAt: 'desc' }, take: 60, select: { exploredTitle: true } })
  return [...new Set(rows.flatMap((row) => row.exploredTitle ?? []))]
}

async function save(prisma: PrismaClient, user: User, marks: readonly (readonly [string, FilmMark | null])[]): Promise<FilmShelf> {
  return prisma.$transaction(async (tx) => {
    const { tastes } = await tx.user.findUniqueOrThrow({ where: { id: user.id }, select: { tastes: true } })
    const shelf = marks.reduce<FilmShelf>((all, [film, mark]) => markFilm(all, film, mark), readShelf(tastes))
    await tx.user.update({ where: { id: user.id }, data: { tastes: writeShelf(shelf, tastes) } })
    return shelf
  })
}

/** [{ film, mark }], où `mark: null` retire le film de l'étagère. */
export async function setFilmMarks(prisma: PrismaClient, user: User, value: unknown): Promise<FilmShelf> {
  if (!Array.isArray(value) || value.length === 0 || value.length > 50) throw badRequest('Films invalides.')
  return save(prisma, user, value.map((row) => {
    const { film, mark } = (row ?? {}) as { film?: unknown; mark?: unknown }
    if (!isFilmId(film) || (mark !== null && !isFilmMark(mark))) throw badRequest('Film ou avis inconnu.')
    return [film, mark] as const
  }))
}

export const markOneFilm = (prisma: PrismaClient, user: User, film: string, mark: FilmMark): Promise<FilmShelf> => save(prisma, user, [[film, mark]])
