import { describe, expect, it } from 'vitest'
import { APP_FILM_POSTS, FILM_ROUND, filmOptions, filmSocial, MAX_SHARED_TEXT, sharingProblem } from './filmPlayers.ts'
import { FILM_TASKS, filmFieldCount, filmTask } from './film.ts'
import { FILMS } from './taste/filmCatalogue.ts'
import { normalizeTitle } from './taste/films.ts'

const result = (title: string | null, ...answers: string[]) => ({ version: 1 as const, title, answers })
describe('réactions entre joueurs', () => {
  it('ne montre jamais les activités avec photo ni celles prévues comme privées', () => {
    for (const task of FILM_TASKS) {
      const social = filmSocial(task.id)
      if (task.id === 'film-15-la-photo-de-film' || task.id === 'film-30-l-affiche' || task.id.includes('une-scene-')) expect(social, task.id).toBeUndefined()
      if (!social) continue
      expect(social.question.endsWith('?') && social.note.endsWith('.'), task.id).toBe(true)
      if (social.kind === 'vote' || social.kind === 'keep') expect(social.yes && social.no, task.id).toBeTruthy()
      if (social.kind === 'guess') expect(task.about, task.id).toBeDefined()
    }
    expect(filmSocial('constructor')).toBeUndefined()
  })
  it('a des réponses de Minuton jouables et propres', () => {
    expect(APP_FILM_POSTS.length).toBeGreaterThanOrEqual(FILM_ROUND * 3)
    expect(new Set(APP_FILM_POSTS.map((post) => post.id)).size).toBe(APP_FILM_POSTS.length)
    const titles = new Set(FILMS.map((film) => normalizeTitle(film.title)))
    for (const { id, activityId, result: answer } of APP_FILM_POSTS) {
      expect(answer.answers, id).toHaveLength(filmFieldCount(filmTask(activityId)!))
      expect(sharingProblem(activityId, answer), id).toBeUndefined()
      if (filmSocial(activityId)!.kind === 'guess') expect(titles.has(normalizeTitle(answer.title!)), id).toBe(true)
    }
  })
  it('refuse une devinette sans titre ou qui donne la réponse', () => {
    expect(sharingProblem('film-5-mal-raconte', result(null, 'Un rat cuisine.'))).toMatch('titre')
    expect(sharingProblem('film-5-mal-raconte', result('Le Roi Lion', 'C’est l’histoire du roi lion !'))).toMatch('contient le titre')
    expect(sharingProblem('film-5-mal-raconte', result('Up', 'Un groupe de ballons.'))).toBeUndefined()
  })
  it('refuse contacts, insultes et textes trop longs, sans bloquer les phrases normales', () => {
    const problem = (text: string) => sharingProblem('film-5-film-doudou', result('Shrek', text))
    for (const text of ['va voir https://truc.com', 'mon site truc.fr', 'ajoute-moi @kevin', 'appelle le 06 12 34 56 78', 'moi@mail.com', 'sale PUTE', 'espèce d’enculé', 'Enfoirés !', 'a'.repeat(MAX_SHARED_TEXT + 1)]) expect(problem(text), text).toBeTruthy()
    for (const text of ['Je crève de rire à chaque fois.', 'Le chat et la chatte.', 'Vu en 2001, 2010 et 2024.', 'Un film de 1h30, noté 10/10.', 'Le député dispute une réputation.', 'Il habite Paris.', 'Fin. Me voilà en larmes.']) expect(problem(text), text).toBeUndefined()
  })
  it('donne les bons choix', () => {
    expect(filmOptions('film-5-sms-au-personnage', result('Simba', 'Rentre.')).map((option) => option.id)).toEqual(['drole', 'touche', 'wow', 'enerve', 'bof'])
    expect(filmOptions('film-5-ton-top-5', result('Peur', 'Alien', '', 'Ça', '', '')).map((option) => option.id)).toEqual(['film-1', 'film-3'])
    expect(filmOptions('film-5-mal-raconte', result('Shrek', 'x'))).toEqual([])
  })
})
