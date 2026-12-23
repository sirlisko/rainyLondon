// Renders the share images in public/ from src/data/climate.json, using a local Chrome.
// Run it after `npm run climate`; the yearly GitHub Action does both.
import { execFile } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import climate from '../src/data/climate.json' with { type: 'json' }
import { en } from '../src/i18n/en.ts'
import { it } from '../src/i18n/it.ts'
import { rainyDays } from '../src/prerender.ts'
import { rivalsBeaten } from '../src/ui/ranking.ts'
import { monthDots, monthName, months } from '../src/ui/year.ts'

const CHROME = process.env.CHROME_PATH ?? (process.platform === 'darwin'
  ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  : 'google-chrome')

const TEXT = {
  en: {
    question: 'Is it raining in London right now?',
    answer: 'Probably not.',
    perYear: 'a year',
    source: 'Average yearly rainfall',
    factsQuestion: 'How often does it rain in London?',
    factsAnswer: 'days a year, roughly one in three',
    factsSource: 'Average year'
  },
  it: {
    question: 'Sta piovendo a Londra?',
    answer: 'Probabilmente no.',
    perYear: "l'anno",
    source: 'Pioggia media annua',
    factsQuestion: 'Quanto piove a Londra?',
    factsAnswer: "giorni l'anno, più o meno uno su tre",
    factsSource: 'Anno medio'
  }
}

const period = `${climate.from}–${climate.to}`
const london = climate.cities.find(c => c.name === 'London')
const font = path => new URL(`../node_modules/@fontsource/${path}.woff2`, import.meta.url)

const page = (question, body) => `<!doctype html><meta charset="utf-8"><style>
  @font-face { font-family: Instrument; src: url(${font('instrument-serif/files/instrument-serif-latin-400-normal')}) }
  @font-face { font-family: Instrument; font-style: italic; src: url(${font('instrument-serif/files/instrument-serif-latin-400-italic')}) }
  @font-face { font-family: Sans; src: url(${font('inter/files/inter-latin-400-normal')}) }
  @font-face { font-family: Sans; font-weight: 500; src: url(${font('inter/files/inter-latin-500-normal')}) }
  * { box-sizing: border-box; margin: 0 }
  body { width: 1200px; height: 630px; position: relative; overflow: hidden; color: #16181d; font-family: Sans;
    background: radial-gradient(75% 60% at 86% 0, #fde5c0, #f4f1ea) }
  .question { position: absolute; left: 72px; top: 60px; font: 500 29px/1.2 Sans; color: #3b3d42 }
  .brand { position: absolute; right: 72px; top: 60px; font: italic 32px/1.1 Instrument; color: #3b3d42 }
  .source { position: absolute; right: 72px; top: 587px; font-size: 16px; color: #8b8d90 }
  .answer { position: absolute; left: 66px; top: 104px; font: 186px/1 Instrument; letter-spacing: -.035em; white-space: nowrap }
  .cities { position: absolute; left: 72px; right: 72px; top: 486px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 28px }
  .cities h2 { font: 400 31px/1.2 Instrument }
  .cities p { margin-top: 6px; font-size: 21px; line-height: 1.3; color: #54575d }
  .bar { height: 12px; margin-top: 9px; border-radius: 9px; background: #e5e2d7; overflow: hidden }
  .bar div { height: 100%; border-radius: 9px; background: #8097d8 }
  .cities :first-child h2 { font-style: italic }
  .cities :first-child .bar div { background: #d07a2a }
  .number { position: absolute; left: 62px; top: 176px; font: 370px/.72 Instrument; letter-spacing: -.015em }
  .number + p { position: absolute; left: 72px; top: 462px; width: 380px; font: 400 40px/1.1 Instrument; text-wrap: balance }
  .year { position: absolute; right: 72px; top: 140px; width: 610px; display: grid; gap: 13.5px }
  .year div { display: grid; grid-template-columns: 52px 1fr; align-items: center; font-size: 17px; line-height: 21px; color: #54575d }
  .year svg { display: block }
  .year path { fill: none; stroke-width: 7; stroke-linecap: round; stroke-dasharray: 0 10 }
  .year__dry { stroke: #dcd9ce }
  .year__wet { stroke: #2c55c9 }
</style><div class="question">${question}</div><div class="brand">Rainy London?</div>${body}`

function home (t, text) {
  const mm = new Intl.NumberFormat(t.locale, { maximumFractionDigits: 0 })
  const rivals = climate.cities.filter(c => rivalsBeaten().includes(c.name)).sort((a, b) => a.avgMm - b.avgMm)
  const max = rivals.at(-1).avgMm
  const cities = [london, ...rivals].map(c => `<div><h2>${t.places[c.name] ?? c.name}</h2>
    <p>${mm.format(c.avgMm)} mm ${text.perYear}</p><div class="bar"><div style="width:${(c.avgMm / max) * 100}%"></div></div></div>`)
  return page(text.question, `<div class="answer">${text.answer}</div><div class="cities">${cities.join('')}</div>
    <div class="source">${text.source}, ${period}</div>`)
}

const facts = (t, text) => page(text.factsQuestion, `<div class="number">${rainyDays(london)}</div><p>${text.factsAnswer}</p>
  <div class="year">${months.map(m => `<div>${monthName(t.locale, m.index, 'short')}${monthDots(m)}</div>`).join('')}</div>
  <div class="source">${text.factsSource}, ${period}</div>`)

async function render (name, html) {
  const dir = await mkdtemp(join(tmpdir(), 'og-'))
  try {
    await writeFile(join(dir, 'page.html'), html)
    await promisify(execFile)(CHROME, [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--window-size=1200,630',
      '--virtual-time-budget=2000', `--user-data-dir=${join(dir, 'profile')}`,
      `--screenshot=${fileURLToPath(new URL(`../public/${name}.png`, import.meta.url))}`, join(dir, 'page.html')
    ], { timeout: 60_000 })
    console.log(`public/${name}.png`)
  } finally {
    await rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  }
}

await render('og', home(en, TEXT.en))
await render('og-it', home(it, TEXT.it))
await render('og-year', facts(en, TEXT.en))
await render('og-year-it', facts(it, TEXT.it))
