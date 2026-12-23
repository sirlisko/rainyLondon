import climate from '../data/climate.json'
import { isSamePlace, type City } from '../cities'
import { t } from '../i18n'
import { rain } from './format'
import { rankingHtml } from './ranking'

const { cities } = climate
const period = `${climate.from}–${climate.to}`

// Within this, a year is too close to the average to call it wetter or drier.
const ABOUT_AVERAGE_PCT = 3

// Both figures come from the same ERA5 dataset, so a place's last 12 months compare fairly with its own average.
export function versusAverage (place: Pick<City, 'latitude' | 'longitude'>, last12Mm: number): string | undefined {
  const avg = cities.find(c => isSamePlace(c, place))?.avgMm
  if (!avg) return undefined
  const pct = Math.round((last12Mm / avg - 1) * 100)
  return Math.abs(pct) < ABOUT_AVERAGE_PCT ? t.climate.aboutAverage(period) : t.climate.versusAverage(pct, period)
}

// Figures quoted in static copy (footer, data note) so they follow the visitor's units.
export function renderClimateRefs (root: ParentNode): void {
  root.querySelectorAll<HTMLElement>('[data-climate-mm]').forEach(el => {
    const city = cities.find(c => c.name === el.dataset.climateMm)
    if (city) el.textContent = rain(city.avgMm)
  })
}

export function renderClimate (root: HTMLElement): void {
  root.innerHTML = rankingHtml(t, rain)
}
