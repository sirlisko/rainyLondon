// The 30-year ranking. The build renders it into both home pages too, so the language and units are passed in,
// and imports have extensions because vite.config.ts loads this.
import climate from '../data/climate.json' with { type: 'json' }
import type { Strings } from '../i18n/en.ts'

const LAKE = 'Lake Maggiore'
// Places people picture as sunny or glamorous; the headline names the ones London beats.
const HEADLINE_RIVALS = ['Rome', 'New York', 'Sydney', 'Tokyo', 'Seattle']

const { cities } = climate
const london = cities.find(c => c.name === 'London')!

export const rivalsBeaten = (): string[] => HEADLINE_RIVALS
  .filter(name => (cities.find(c => c.name === name)?.avgMm ?? 0) > london.avgMm)
  .slice(0, 3)

export function rankingHtml (t: Strings, rain: (mm: number) => string): string {
  const placeName = (name: string): string => t.places[name] ?? name
  const decimal = new Intl.NumberFormat(t.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  const list = new Intl.ListFormat(t.locale, { type: 'conjunction' })

  const ranked = [...cities].sort((a, b) => a.avgMm - b.avgMm)
  const max = ranked.at(-1)!.avgMm
  const lake = cities.find(c => c.name === LAKE)
  const beaten = list.format(rivalsBeaten().map(placeName))

  const rows = ranked.map((c, i) => {
    const cls = c === london ? ' rank--london' : c === lake ? ' rank--lake' : ''
    const note = c === lake
      ? `<span class="rank__note">${t.climate.home}</span>`
      : c === london ? `<span class="rank__note">${t.climate.london}</span>` : ''
    return `<li class="rank${cls}">
      <span class="rank__pos">${i + 1}</span>
      <span class="rank__name">${placeName(c.name)}${note}</span>
      <span class="rank__bar" aria-hidden="true"><span style="--w:${(c.avgMm / max) * 100}%"></span></span>
      <span class="rank__value">${rain(c.avgMm)}</span>
      <span class="rank__dry">${t.climate.dryDays(c.avgDryDays)}</span>
    </li>`
  }).join('')

  const lakeNote = lake
    ? `<p class="climate__note">${t.climate.lake({
        times: decimal.format(lake.avgMm / london.avgMm),
        wetterYears: lake.yearsWetterThanLondon,
        years: climate.to - climate.from + 1
      })}</p>`
    : ''

  return `
    <h2 class="climate__title">${beaten ? t.climate.titleBeaten(beaten) : t.climate.title(rain(london.avgMm))}</h2>
    <p class="climate__lead">${t.climate.lead({
      from: climate.from,
      to: climate.to,
      amount: rain(london.avgMm),
      dryDays: london.avgDryDays,
      places: cities.length,
      position: ranked.indexOf(london) + 1
    })}</p>
    <ol class="ranking">${rows}</ol>
    ${lakeNote}`
}
