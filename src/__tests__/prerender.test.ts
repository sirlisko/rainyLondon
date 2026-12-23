import { expect, it } from 'vitest'
import factsEn from '../../how-often-does-it-rain-in-london/index.html?raw'
import homeEn from '../../index.html?raw'
import homeIt from '../../it/index.html?raw'
import factsIt from '../../it/quanto-piove-a-londra/index.html?raw'
import climate from '../data/climate.json'
import { prerender, rainyDays } from '../prerender'

const place = (name: string): typeof climate.cities[number] => climate.cities.find(c => c.name === name)!
const london = place('London')

// The pages say these in prose, and climate.json is refreshed every January.
it.each(['Rome', 'New York', 'Sydney'])('London gets less rain than %s, on more days', name => {
  expect(london.avgMm).toBeLessThan(place(name).avgMm)
  expect(rainyDays(london)).toBeGreaterThan(rainyDays(place(name)))
})

it('rains roughly one day in three', () => {
  expect(Math.round(365 / rainyDays(london))).toBe(3)
})

it('has no rainy season in London', () => {
  const days = climate.londonMonths.map(m => m.avgRainyDays)
  expect(days).toHaveLength(12)
  expect(Math.max(...days) / Math.min(...days)).toBeLessThan(1.5)
})

it('has months that add up to the year', () => {
  const sum = (key: 'avgMm' | 'avgRainyDays'): number => climate.londonMonths.reduce((total, m) => total + m[key], 0)
  expect(Math.abs(sum('avgMm') - london.avgMm)).toBeLessThan(2)
  expect(Math.abs(sum('avgRainyDays') - rainyDays(london))).toBeLessThan(2)
})

it('fills every token on every page', () => {
  for (const html of [prerender(homeEn, 'en'), prerender(factsEn, 'en'), prerender(homeIt, 'it'), prerender(factsIt, 'it')]) {
    expect(html).not.toContain('{{')
    expect(html).not.toContain('undefined')
  }
})

it('writes the ranking and the year in the language of the page', () => {
  expect(prerender(homeEn, 'en')).toContain('London gets less rain than Rome, New York and Sydney.')
  expect(prerender(homeIt, 'it')).toContain('A Londra cade meno pioggia che a Roma, New York e Sydney.')
  expect(prerender(factsEn, 'en')).toContain('<span class="year__month">October</span>')
  expect(prerender(factsIt, 'it')).toContain('<span class="year__month">Ottobre</span>')
})

it('rejects a token it does not know', () => {
  expect(() => prerender('{{typo}}', 'en')).toThrow('Unknown token {{typo}}')
})
