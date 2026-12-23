// Fills the {{tokens}} in the static pages at build time, so their figures follow climate.json.
// vite.config.ts loads this, and Vite wants what a config imports to work in plain Node: hence the extensions.
import climate from './data/climate.json' with { type: 'json' }
import { en } from './i18n/en.ts'
import { it } from './i18n/it.ts'

const STRINGS = { en, it }
export type Lang = keyof typeof STRINGS
type Place = typeof climate.cities[number]

const YEAR_DAYS = 365
const MM_PER_INCH = 25.4

export const rainyDays = (place: Place): number => YEAR_DAYS - place.avgDryDays

const london = climate.cities.find(c => c.name === 'London')!
const byRainyDays = [...climate.cities].sort((a, b) => rainyDays(a) - rainyDays(b))

function tokens (lang: Lang): Record<string, string> {
  const { locale, places } = STRINGS[lang]
  const whole = new Intl.NumberFormat(locale)
  const inches = new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  const amount = (mm: number): string =>
    lang === 'en' ? `${whole.format(mm)} mm (${inches.format(mm / MM_PER_INCH)} in)` : `${whole.format(mm)} mm`

  const rows = byRainyDays.map(c => `<tr${c === london ? ' class="facts__london"' : ''}>
          <th scope="row">${places[c.name] ?? c.name}</th><td>${rainyDays(c)}</td><td>${amount(c.avgMm)}</td>
        </tr>`).join('\n        ')

  return {
    period: `${climate.from}–${climate.to}`,
    rainyDays: String(rainyDays(london)),
    dryDays: String(london.avgDryDays),
    amount: amount(london.avgMm),
    rows
  }
}

export function fillFacts (html: string, lang: Lang): string {
  const values = tokens(lang)
  return html.replace(/\{\{(\w+)\}\}/g, (token, name: string) => {
    if (!(name in values)) throw new Error(`Unknown token ${token}`)
    return values[name]
  })
}
