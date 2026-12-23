import { expect, it } from 'vitest'
import en from '../../how-often-does-it-rain-in-london/index.html?raw'
import italian from '../../it/quanto-piove-a-londra/index.html?raw'
import climate from '../data/climate.json'
import { fillFacts, rainyDays } from '../facts'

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

it('fills every token, in the language of the page', () => {
  const filled = { en: fillFacts(en, 'en'), it: fillFacts(italian, 'it') }
  expect(filled.en).not.toContain('{{')
  expect(filled.it).not.toContain('{{')
  expect(filled.en).toContain('<th scope="row">Rome</th>')
  expect(filled.it).toContain('<th scope="row">Roma</th>')
})

it('rejects a token it does not know', () => {
  expect(() => fillFacts('{{typo}}', 'en')).toThrow('Unknown token {{typo}}')
})
