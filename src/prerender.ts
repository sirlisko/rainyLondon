// Fills the {{tokens}} in the pages at build time, so what they say follows climate.json and needs no JavaScript.
// vite.config.ts loads this, and Vite wants what a config imports to work in plain Node: hence the extensions.
import climate from './data/climate.json' with { type: 'json' }
import { en } from './i18n/en.ts'
import { it } from './i18n/it.ts'
import { rankingHtml } from './ui/ranking.ts'

const STRINGS = { en, it }
export type Lang = keyof typeof STRINGS
type Place = typeof climate.cities[number]

const YEAR_DAYS = 365
const MM_PER_INCH = 25.4

const place = (name: string): Place => climate.cities.find(c => c.name === name)!
export const rainyDays = (p: Place): number => YEAR_DAYS - p.avgDryDays

const london = place('London')
const byRainyDays = [...climate.cities].sort((a, b) => rainyDays(a) - rainyDays(b))

const months = climate.londonMonths.map((m, i) => ({ ...m, i }))
const byRainfall = [...months].sort((a, b) => b.avgMm - a.avgMm)
const monthlyRainyDays = months.map(m => Math.round(m.avgRainyDays))

const row = (name: string, days: number, amount: string, highlight = false): string =>
  `<tr${highlight ? ' class="facts__london"' : ''}><th scope="row">${name}</th><td>${days}</td><td>${amount}</td></tr>`

function tokens (lang: Lang): Record<string, string> {
  const t = STRINGS[lang]
  const whole = new Intl.NumberFormat(t.locale, { maximumFractionDigits: 0 })
  const oneDecimal = new Intl.NumberFormat(t.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  const list = new Intl.ListFormat(t.locale, { type: 'conjunction' })
  const monthFormat = new Intl.DateTimeFormat(t.locale, { month: 'long', timeZone: 'UTC' })

  const mm = (value: number): string => `${whole.format(value)} mm`
  const amount = (value: number): string =>
    lang === 'en' ? `${mm(value)} (${oneDecimal.format(value / MM_PER_INCH)} in)` : mm(value)
  const month = (i: number): string => monthFormat.format(Date.UTC(2025, i))
  const capitalised = (s: string): string => s[0].toUpperCase() + s.slice(1)
  const wettest = byRainfall.slice(0, 2).sort((a, b) => a.i - b.i)

  return {
    period: `${climate.from}–${climate.to}`,
    ranking: rankingHtml(t, mm),
    londonMm: mm(london.avgMm),
    sydneyMm: mm(place('Sydney').avgMm),

    rainyDays: String(rainyDays(london)),
    dryDays: String(london.avgDryDays),
    amount: amount(london.avgMm),
    cityRows: byRainyDays
      .map(c => row(t.places[c.name] ?? c.name, rainyDays(c), amount(c.avgMm), c === london))
      .join('\n        '),

    wettestMonths: list.format(wettest.map(m => month(m.i))),
    driestMonth: month(byRainfall.at(-1)!.i),
    fewestMonthlyDays: String(Math.min(...monthlyRainyDays)),
    mostMonthlyDays: String(Math.max(...monthlyRainyDays)),
    monthRows: months
      .map(m => row(capitalised(month(m.i)), monthlyRainyDays[m.i], amount(m.avgMm)))
      .join('\n        ')
  }
}

export function prerender (html: string, lang: Lang): string {
  const values = tokens(lang)
  return html.replace(/\{\{(\w+)\}\}/g, (token, name: string) => {
    if (!(name in values)) throw new Error(`Unknown token ${token}`)
    return values[name]
  })
}
