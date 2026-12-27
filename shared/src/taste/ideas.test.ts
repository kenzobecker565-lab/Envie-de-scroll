import { describe, expect, it } from 'vitest'
import { ideasFor } from './ideas.ts'
import { parseCharacterActivity } from './drawing.ts'

const characters = (ids: { id: string }[]) => ids.filter(({ id }) => parseCharacterActivity(id))

describe('les trois idées, avec des personnages', () => {
  it('mélange un exercice et deux personnages quand on ne pratique que le dessin', () => {
    for (const duration of [5, 15, 30] as const) for (let i = 0; i < 20; i++) {
      const ideas = ideasFor({ passions: ['dessin'], duration })
      expect(ideas).toHaveLength(3)
      expect(characters(ideas)).toHaveLength(2)
      expect(ideas.every((idea) => idea.passion === 'dessin' && idea.duration === duration)).toBe(true)
    }
  })
  it('suit les goûts, sans jamais répéter un personnage dans la même recherche', () => {
    let recent: string[] = [], liked = 0
    for (let i = 0; i < 12; i++) {
      const ideas = ideasFor({ passions: ['dessin'], duration: 5, recent, tastes: { picks: ['naruto', 'one-piece'], log: [] } })
      expect(characters(ideas).some(({ id }) => recent.includes(id))).toBe(false)
      liked += characters(ideas).filter(({ id }) => /-(naruto|one-piece)\./.test(id)).length
      recent = [...recent, ...ideas.map(({ id }) => id)]
    }
    expect(liked).toBeGreaterThanOrEqual(8)
  })
  it('garde les autres passions intactes, et varie quand le dessin n’a qu’une place', () => {
    let drawn = 0
    for (let i = 0; i < 200; i++) {
      const ideas = ideasFor({ passions: ['dessin', 'piano', 'sport'], duration: 15 })
      expect(ideas.map(({ passion }) => passion).sort()).toEqual(['dessin', 'piano', 'sport'])
      drawn += characters(ideas).length
    }
    expect(drawn).toBeGreaterThan(100); expect(drawn).toBeLessThan(170)
    expect(characters(ideasFor({ passions: ['piano', 'sport'], duration: 15 }))).toHaveLength(0)
  })
})
