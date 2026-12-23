import type { Current } from '../api'
import { LONDON } from '../cities'
import { AHEAD_HOURS, describe, isRaining, type HourAhead, type Outlook } from '../weather'
import { placeName, t } from '../i18n'
import { rivalsBeaten } from './climate'
import { icon } from './icons'
import { clock, esc, joinNames, temp, tempUnit } from './format'

export interface HeroData {
  current: Current
  outlook?: Outlook
  visitor?: { name: string, current: Current }
}

const days = (hours: number): number => Math.floor(hours / 24)

export function outlookLines (o: Outlook, raining: boolean): string[] {
  const lines: string[] = []
  if (raining) {
    if (o.dryHoursBeforeThisRain === null) lines.push(t.outlook.firstRainInWeeks)
    else if (o.dryHoursBeforeThisRain >= 48) lines.push(t.outlook.firstRainIn(days(o.dryHoursBeforeThisRain)))
  } else if (o.hoursSinceRain === null) {
    lines.push(t.outlook.noRainInWeeks)
  } else if (o.hoursSinceRain >= 24) {
    lines.push(t.outlook.dryFor(days(o.hoursSinceRain)))
  } else if (o.hoursSinceRain > 0) {
    lines.push(t.outlook.lastRain(o.hoursSinceRain))
  }
  if (o.turn) {
    lines.push(raining ? t.outlook.easesOff(o.turn) : t.outlook.rainFrom(o.turn))
  } else if (raining && o.ahead.length === AHEAD_HOURS) {
    lines.push(t.outlook.setIn(AHEAD_HOURS))
  } else if (o.restOfDayChance !== null) {
    lines.push(o.restOfDayChance >= 50
      ? t.outlook.umbrella(o.restOfDayChance)
      : o.restOfDayChance === 0
        ? t.outlook.noneExpected
        : t.outlook.chance(o.restOfDayChance))
  }
  return lines
}

// Below this every bar is a sliver; the strip would only restate "no rain expected".
const STRIP_MIN_CHANCE = 20

function aheadStrip (ahead: HourAhead[]): string {
  if (!ahead.some(x => (x.chance ?? 0) >= STRIP_MIN_CHANCE)) return ''
  const w = 8
  const gap = 3
  const h = 32
  const bars = ahead.map((x, i) => {
    const bh = Math.max(1.5, ((x.chance ?? 0) / 100) * h)
    return `<rect class="ahead__bar${x.likely ? ' ahead__bar--likely' : ''}" x="${i * (w + gap)}" y="${h - bh}" width="${w}" height="${bh}" rx="1.5"/>`
  }).join('')
  const peak = ahead.reduce((a, b) => (b.chance ?? 0) > (a.chance ?? 0) ? b : a)
  const label = t.ahead.peak(ahead.length, peak.chance, peak.time.slice(11, 16))
  return `<p class="ahead__label">${t.ahead.label(ahead.length)}</p>
    <svg class="ahead__chart" viewBox="0 0 ${ahead.length * (w + gap) - gap} ${h}" preserveAspectRatio="none" role="img" aria-label="${label}">${bars}</svg>
    <p class="ahead__times"><span>${ahead[0].time.slice(11, 16)}</span><span>${ahead.at(-1)!.time.slice(11, 16)}</span></p>`
}

export function shareText (current: Current): string {
  const rivals = joinNames(rivalsBeaten().map(placeName))
  return isRaining(current) ? t.share.wet(rivals) : t.share.dry(rivals)
}

export function renderHero (el: HTMLElement, { current, outlook, visitor }: HeroData): void {
  const raining = isRaining(current)
  const { label, kind } = describe(current.weatherCode)
  el.dataset.state = raining ? 'wet' : current.isDay ? 'dry' : 'night'
  el.dataset.kind = kind
  el.setAttribute('aria-busy', 'false')
  // The live weather stands in for the answer's full stop. It's only redrawn when the weather changes,
  // so refreshes and unit toggles don't replay its entrance or restart its animations.
  const answerEl = el.querySelector<HTMLElement>('.hero__answer')!
  const drawn = `${raining}|${kind}|${current.isDay}`
  if (answerEl.dataset.drawn !== drawn) {
    answerEl.dataset.drawn = drawn
    answerEl.innerHTML = `${raining ? t.yes : t.no}<span class="hero__dot">${icon(kind, current.isDay)}</span>`
  }
  el.querySelector('.hero__detail')!.innerHTML =
    `${temp(current.temperature)}${tempUnit()} · ${label} · ${t.hero.clock(clock(LONDON.timezone))}`
  // The hero repaints on refreshes and unit changes; only a changed answer is worth announcing.
  const announce = el.querySelector('.hero__announce')!
  const answer = raining ? t.hero.announceWet : t.hero.announceDry
  if (announce.textContent !== answer) announce.textContent = answer
  el.querySelector('.hero__outlook')!.textContent = outlook ? outlookLines(outlook, raining).join(' ') : ''
  el.querySelector('.hero__ahead')!.innerHTML = outlook ? aheadStrip(outlook.ahead) : ''
  el.querySelector('.hero__quip')!.textContent = raining ? t.hero.quipWet : t.hero.quipDry
  el.querySelector('.hero__visitor')!.innerHTML = visitor
    ? t.hero.visitor(esc(visitor.name), isRaining(visitor.current), `${temp(visitor.current.temperature)}${tempUnit()}`)
    : ''
  el.querySelector<HTMLElement>('.hero__share')!.hidden = false
}

export function renderHeroError (el: HTMLElement): void {
  el.dataset.state = 'error'
  el.setAttribute('aria-busy', 'false')
  el.querySelector('.hero__answer')!.textContent = t.hero.errorAnswer
  el.querySelector('.hero__detail')!.textContent = t.hero.error
}
