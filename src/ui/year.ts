// An average year in London, one dot per day. Rendered at build time and into the share images,
// so imports have extensions: vite.config.ts and plain Node both load this.
import climate from '../data/climate.json' with { type: 'json' }
import type { Strings } from '../i18n/en.ts'

const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
const PITCH = 10

export const months = climate.londonMonths.map((m, i) => ({
  index: i,
  mm: m.avgMm,
  days: MONTH_DAYS[i],
  rainyDays: Math.round(m.avgRainyDays)
}))

export function monthName (locale: string, index: number, month: 'long' | 'short' = 'long'): string {
  const name = new Intl.DateTimeFormat(locale, { month, timeZone: 'UTC' }).format(Date.UTC(2025, index))
  return name[0].toUpperCase() + name.slice(1)
}

// A line of zero-length dashes with round caps draws as dots; the extra 0.1 keeps the last one.
const dots = (n: number, name: string): string =>
  `<path class="year__${name}" d="M${PITCH / 2} ${PITCH / 2}h${(n - 1) * PITCH + 0.1}"/>`

export const monthDots = ({ days, rainyDays }: typeof months[number]): string =>
  `<svg class="year__dots" viewBox="0 0 ${31 * PITCH} ${PITCH}" aria-hidden="true">${dots(days, 'dry')}${dots(rainyDays, 'wet')}</svg>`

export const yearHtml = (t: Strings, amount: (mm: number) => string): string => months.map(m => `<li>
          <span class="year__month">${monthName(t.locale, m.index)}</span>
          ${monthDots(m)}
          <span class="year__days">${t.year.rainyDays(m.rainyDays)}</span>
          <span class="year__mm">${amount(m.mm)}</span>
        </li>`).join('\n        ')
