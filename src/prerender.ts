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

const row = (name: string, days: number, amount: string, highlight = false): string =>
  `<tr${highlight ? ' class="facts__london"' : ''}><th scope="row">${name}</th><td>${days}</td><td>${amount}</td></tr>`

function tokens (lang: Lang): Record<string, string> {
  const t = STRINGS[lang]
  const whole = new Intl.NumberFormat(t.locale, { maximumFractionDigits: 0 })
  const oneDecimal = new Intl.NumberFormat(t.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })

  const mm = (value: number): string => `${whole.format(value)} mm`
  const amount = (value: number): string =>
    lang === 'en' ? `${mm(value)} (${oneDecimal.format(value / MM_PER_INCH)} in)` : mm(value)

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
