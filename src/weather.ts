import type { Current, History, Hourly } from './api'
import { t } from './i18n'

export type Kind = 'clear' | 'partly' | 'cloud' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'storm'

const KINDS: Record<number, Kind> = {
  0: 'clear',
  1: 'clear',
  2: 'partly',
  3: 'cloud',
  45: 'fog',
  48: 'fog',
  51: 'drizzle',
  53: 'drizzle',
  55: 'drizzle',
  56: 'drizzle',
  57: 'drizzle',
  61: 'rain',
  63: 'rain',
  65: 'rain',
  66: 'rain',
  67: 'rain',
  71: 'snow',
  73: 'snow',
  75: 'snow',
  77: 'snow',
  80: 'rain',
  81: 'rain',
  82: 'rain',
  85: 'snow',
  86: 'snow',
  95: 'storm',
  96: 'storm',
  99: 'storm'
}

export const describe = (code: number): { label: string, kind: Kind } =>
  ({ label: t.weather[code] ?? t.unknownWeather, kind: KINDS[code] ?? 'cloud' })

export function isRaining (c: Current): boolean {
  const { kind } = describe(c.weatherCode)
  return kind === 'drizzle' || kind === 'rain' || kind === 'storm' || c.precipitation > 0
}

// WMO/Met Office convention: a "rain day" has at least 1 mm, so a dry day has less.
export const RAIN_DAY_MM = 1

export interface Stats {
  totalMm: number
  dryDays: number
  days: number
  last30: number[]
  last30Mm: number
  last30DryDays: number
}

export function stats (h: History): Stats {
  const p = h.precipitation
  const last30 = p.slice(-30)
  const sum = (xs: number[]): number => xs.reduce((a, b) => a + b, 0)
  const dry = (xs: number[]): number => xs.filter(x => x < RAIN_DAY_MM).length
  return {
    totalMm: sum(p),
    dryDays: dry(p),
    days: p.length,
    last30,
    last30Mm: sum(last30),
    last30DryDays: dry(last30)
  }
}

// Hourly model output reports traces; below this an hour doesn't count as rainy.
const WET_HOUR_MM = 0.1

export const AHEAD_HOURS = 12
// Models forecast trace amounts in most hours; only call an hour wet when rain is also more likely than not.
const LIKELY_CHANCE = 50

export interface HourAhead {
  time: string
  chance: number | null
  likely: boolean
}

export interface Outlook {
  hoursSinceRain: number | null
  dryHoursBeforeThisRain: number | null
  restOfDayChance: number | null
  // First hour ahead where the rain is expected to start (if dry now) or stop (if raining).
  turn: { at: string, tomorrow: boolean } | null
  ahead: HourAhead[]
}

// `now` is the local ISO time from the forecast's `current` block, same timezone as `h.time`.
export function outlook (h: Hourly, now: string, rainingNow: boolean): Outlook {
  let cur = -1
  h.time.forEach((t, i) => { if (t <= now) cur = i })
  const wet = (i: number): boolean => h.precipitation[i] >= WET_HOUR_MM
  const lastWetFrom = (from: number): number => {
    for (let i = from; i >= 0; i--) if (wet(i)) return i
    return -1
  }

  const lastWet = lastWetFrom(cur)
  let dryHoursBeforeThisRain: number | null = null
  if (rainingNow) {
    let start = cur
    while (start > 0 && wet(start - 1)) start--
    const previous = lastWetFrom(start - 1)
    dryHoursBeforeThisRain = previous < 0 ? null : start - previous - 1
  }

  const today = now.slice(0, 10)
  const ahead = h.time
    .map((t, i) => ({ t, p: h.probability[i] }))
    .filter(({ t, p }, i) => i > cur && t.startsWith(today) && p != null)
    .map(({ p }) => p!)

  const next = h.time.slice(cur + 1, cur + 1 + AHEAD_HOURS).map((time, k): HourAhead => {
    const i = cur + 1 + k
    const chance = h.probability[i]
    return { time, chance, likely: wet(i) && (chance ?? 100) >= LIKELY_CHANCE }
  })
  const turnAt = next.find(x => x.likely !== rainingNow)?.time

  return {
    hoursSinceRain: lastWet < 0 ? null : cur - lastWet,
    dryHoursBeforeThisRain,
    restOfDayChance: ahead.length ? Math.max(...ahead) : null,
    turn: turnAt ? { at: turnAt.slice(11, 16), tomorrow: !turnAt.startsWith(today) } : null,
    ahead: next
  }
}
