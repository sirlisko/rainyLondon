import climate from '../data/climate.json'
import { isSamePlace, type City } from '../cities'
import { placeName, t } from '../i18n'
import { decimal, esc, joinNames, rain } from './format'

const LAKE = 'Lake Maggiore'
// Places people picture as sunny or glamorous; the headline names the ones London beats.
const HEADLINE_RIVALS = ['Rome', 'New York', 'Sydney', 'Tokyo', 'Seattle']

const { cities } = climate
const london = cities.find(c => c.name === 'London')!
const period = `${climate.from}–${climate.to}`
const yearCount = climate.to - climate.from + 1

export const rivalsBeaten = (): string[] => HEADLINE_RIVALS
  .filter(name => (cities.find(c => c.name === name)?.avgMm ?? 0) > london.avgMm)
  .slice(0, 3)

// Within this, a year is too close to the average to call it wetter or drier.
const ABOUT_AVERAGE_PCT = 3

// Both figures come from the same ERA5 dataset, so a place's last 12 months compare fairly with its own average.
export function versusAverage (place: Pick<City, 'latitude' | 'longitude'>, last12Mm: number): string | undefined {
  const avg = cities.find(c => isSamePlace(c, place))?.avgMm
  if (!avg) return undefined
  const pct = Math.round((last12Mm / avg - 1) * 100)
  return Math.abs(pct) < ABOUT_AVERAGE_PCT ? t.climate.aboutAverage(period) : t.climate.versusAverage(pct, period)
}

// Figures quoted in static copy (footer, data note) so they follow the data file and units.
export function renderClimateRefs (root: ParentNode): void {
  root.querySelectorAll<HTMLElement>('[data-climate-period]').forEach(el => { el.textContent = period })
  root.querySelectorAll<HTMLElement>('[data-climate-mm]').forEach(el => {
    const city = cities.find(c => c.name === el.dataset.climateMm)
    if (city) el.textContent = rain(city.avgMm)
  })
}

export function renderClimate (root: HTMLElement): void {
  const ranked = [...cities].sort((a, b) => a.avgMm - b.avgMm)
  const max = ranked.at(-1)!.avgMm
  const position = ranked.indexOf(london) + 1
  const lake = cities.find(c => c.name === LAKE)
  const beaten = joinNames(rivalsBeaten().map(placeName))

  const rows = ranked.map((c, i) => {
    const cls = c === london ? ' rank--london' : c === lake ? ' rank--lake' : ''
    const note = c === lake
      ? `<span class="rank__note">${t.climate.home}</span>`
      : c === london ? `<span class="rank__note">${t.climate.london}</span>` : ''
    return `<li class="rank${cls}">
      <span class="rank__pos">${i + 1}</span>
      <span class="rank__name">${esc(placeName(c.name))}${note}</span>
      <span class="rank__bar" aria-hidden="true"><span style="--w:${(c.avgMm / max) * 100}%"></span></span>
      <span class="rank__value">${rain(c.avgMm)}</span>
      <span class="rank__dry">${t.climate.dryDays(c.avgDryDays)}</span>
    </li>`
  }).join('')

  const lakeNote = lake
    ? `<p class="climate__note">${t.climate.lake({
        times: decimal(lake.avgMm / london.avgMm), wetterYears: lake.yearsWetterThanLondon, years: yearCount
      })}</p>`
    : ''

  root.innerHTML = `
    <h2 class="climate__title">${beaten ? t.climate.titleBeaten(beaten) : t.climate.title(rain(london.avgMm))}</h2>
    <p class="climate__lead">${t.climate.lead({
      from: climate.from, to: climate.to, amount: rain(london.avgMm), dryDays: london.avgDryDays, places: cities.length, position
    })}</p>
    <ol class="ranking">${rows}</ol>
    ${lakeNote}`
}
