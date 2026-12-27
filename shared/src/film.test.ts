import { describe, expect, it } from 'vitest'
import { activityBrief, getActivity, isBaseActivity, isFixedActivityId } from './index.ts'
import { FILM_TASKS, filmFieldCount, filmLines, filmSteps, filmText, MAX_FILM_ANSWER, validateFilm } from './film.ts'

describe('la passion film', () => {
  it('garde les 35 activités validées, sans le mini-film', () => {
    expect(FILM_TASKS).toHaveLength(35)
    expect(new Set(FILM_TASKS.map((task) => task.id)).size).toBe(35)
    expect(FILM_TASKS.some((task) => /mini-film|téléphone/i.test(task.title + task.what))).toBe(false)
  })
  it('explique chaque activité : quoi faire, quoi écrire, un exemple', () => {
    for (const task of FILM_TASKS) {
      expect(task.what, task.id).toMatch(/\.$/)
      expect(task.ask.length, task.id).toBeGreaterThan(8)
      expect(task.example.length, task.id).toBeGreaterThan(8)
      expect(!task.watch || !task.make, task.id).toBe(true)
      if (task.watch) expect(task.about, task.id).toBeDefined()
      expect(getActivity(task.id)).toMatchObject({ passion: 'cinema', duration: task.duration })
      expect(isBaseActivity(task.id) && !isFixedActivityId(task.id)).toBe(true)
      expect(activityBrief(getActivity(task.id)!)!.title).toBe(task.title)
    }
  })
  it('prévoit des étapes qui tiennent exactement dans la durée', () => {
    for (const task of FILM_TASKS) {
      if (task.duration > 5) expect(task.minutes, task.id).toHaveLength(3)
      if (task.minutes) {
        expect(task.minutes.reduce((sum, value) => sum + value, 0), task.id).toBe(task.duration)
        expect(filmSteps(task), task.id).toHaveLength(3)
      }
    }
  })
  it('accepte une réponse partielle et refuse le vide, le trop long et les cases en trop', () => {
    const id = 'film-5-l-avocat-du-mechant'
    const result = validateFilm(id, { title: ' Scar ', answers: ['', ' Personne ne l’aimait. '] })
    expect(result).toEqual({ version: 1, title: 'Scar', answers: ['', 'Personne ne l’aimait.', ''] })
    expect(filmLines(id, result)).toEqual([{ label: 'Deuxième raison', text: 'Personne ne l’aimait.' }])
    expect(filmText(id, result)).toBe('Deuxième raison : Personne ne l’aimait.')
    for (const bad of [undefined, {}, { answers: [] }, { answers: ['  '] }, { answers: ['a', 'b', 'c', 'd'] }, { answers: [3] }, { answers: ['x'.repeat(MAX_FILM_ANSWER + 1)] }]) expect(() => validateFilm(id, bad), JSON.stringify(bad)?.slice(0, 40)).toThrow()
    expect(() => validateFilm('film-inconnu', { answers: ['a'] })).toThrow()
  })
  it('garde les mots en ligne et le pari de l’épisode', () => {
    expect(filmText('film-5-cinq-mots', validateFilm('film-5-cinq-mots', { title: 'Shrek', answers: ['marais', 'âne', 'oignon'] }))).toBe('marais, âne, oignon')
    const guess = validateFilm('film-30-devine-l-episode', { title: 'One Piece', guess: 'Il revient', answers: ['Oui', 'La fin'] })
    expect(filmLines('film-30-devine-l-episode', guess)[0]).toEqual({ label: 'Mon pari', text: 'Il revient' })
    expect(validateFilm('film-5-mal-raconte', { guess: 'ignoré', answers: ['a'] })).not.toHaveProperty('guess')
    for (const task of FILM_TASKS) expect(filmFieldCount(task)).toBeGreaterThan(0)
  })
})
