import { beforeAll, describe, expect, it, vi } from 'vitest'
import en from '../../index.html?raw'
import italian from '../../it/index.html?raw'
import type { Outlook } from '../weather'

const base: Outlook = { hoursSinceRain: null, dryHoursBeforeThisRain: null, restOfDayChance: null, turn: null, ahead: [] }

describe('the Italian page', () => {
  // main.ts finds its elements by these, on both pages.
  const hooks = (html: string): string[] =>
    [...html.matchAll(/ (?:class|id|data-[\w-]+|aria-controls|for)="[^"]*"/g)].map(m => m[0])

  const alternates = (html: string): string[] => html.match(/<link rel="alternate".*>/g) ?? []

  it('has the same elements as the English one', () => {
    expect(hooks(italian)).toEqual(hooks(en))
  })

  it('lists the same language versions as the English one, as search engines require', () => {
    expect(alternates(italian)).toHaveLength(3)
    expect(alternates(italian)).toEqual(alternates(en))
  })
})

describe('Italian text', () => {
  let hero: typeof import('../ui/hero')
  let climate: typeof import('../ui/climate')
  let cities: typeof import('../cities')

  beforeAll(async () => {
    vi.resetModules()
    vi.stubGlobal('document', { documentElement: { lang: 'it' } })
    ;[hero, climate, cities] = await Promise.all([import('../ui/hero'), import('../ui/climate'), import('../cities')])
    return () => { vi.unstubAllGlobals() }
  })

  it('translates the outlook', () => {
    expect(hero.outlookLines({ ...base, hoursSinceRain: 30 }, false)).toEqual(['Non piove da un giorno.'])
    expect(hero.outlookLines({ ...base, hoursSinceRain: 1 }, false)).toEqual(["Ultima pioggia un'ora fa."])
  })

  it('names hours the way Italian does', () => {
    const rainAt = (at: string, tomorrow: boolean): string =>
      hero.outlookLines({ ...base, hoursSinceRain: 0, turn: { at, tomorrow } }, false)[0]
    expect(rainAt('16:00', false)).toBe('Pioggia probabile verso le 16:00.')
    expect(rainAt('00:00', true)).toBe('Pioggia probabile verso mezzanotte.')
    expect(rainAt('01:00', true)).toBe("Pioggia probabile verso l'una di domani.")
  })

  it('translates the built-in cities', () => {
    expect(cities.LONDON.name).toBe('Londra')
    expect(cities.POOL.map(c => c.name)).toContain('Roma')
    expect(climate.versusAverage(cities.LONDON, 1)).toMatch(/% in meno rispetto alla media/)
  })
})
