import type { Outlook } from '../weather.ts'

function ordinal (n: number): string {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return n + (s[(v - 20) % 10] ?? s[v] ?? s[0])
}

const nth = (position: number): string => position === 1 ? '' : `${ordinal(position)} `

const dryDays = (n: number): string => n === 1 ? '1 dry day' : `${n} dry days`

const days = (n: number): string => n === 1 ? 'a day' : `${n} days`

const when = ({ at, tomorrow }: NonNullable<Outlook['turn']>): string => `around ${at}${tomorrow ? ' tomorrow' : ''}`

export const en = {
  locale: 'en-GB',
  path: '/',
  // Names in the code and in climate.json are English; other languages list their own here.
  places: {} as Record<string, string>,

  title: 'Is It Raining in London?',
  yes: 'Yes',
  no: 'No',
  raining: 'Raining',
  dry: 'Dry',

  weather: {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Fog',
    48: 'Freezing fog',
    51: 'Light drizzle',
    53: 'Drizzle',
    55: 'Heavy drizzle',
    56: 'Freezing drizzle',
    57: 'Freezing drizzle',
    61: 'Light rain',
    63: 'Rain',
    65: 'Heavy rain',
    66: 'Freezing rain',
    67: 'Freezing rain',
    71: 'Light snow',
    73: 'Snow',
    75: 'Heavy snow',
    77: 'Snow grains',
    80: 'Light showers',
    81: 'Showers',
    82: 'Violent showers',
    85: 'Snow showers',
    86: 'Snow showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm, hail',
    99: 'Thunderstorm, hail'
  } as Record<number, string>,
  unknownWeather: 'Unknown',

  outlook: {
    firstRainInWeeks: 'The first rain in over two weeks.',
    firstRainIn: (n: number) => `The first rain in ${days(n)}.`,
    noRainInWeeks: 'No rain in over two weeks.',
    dryFor: (n: number) => `Dry for ${days(n)}.`,
    lastRain: (hours: number) => `Last rain ${hours === 1 ? 'an hour' : `${hours} hours`} ago.`,
    easesOff: (turn: NonNullable<Outlook['turn']>) => `Should ease off ${when(turn)}.`,
    rainFrom: (turn: NonNullable<Outlook['turn']>) => `Rain likely from ${when(turn)}.`,
    setIn: (hours: number) => `Set in for the next ${hours} hours.`,
    umbrella: (chance: number) => `Take an umbrella later: ${chance}% chance of rain.`,
    noneExpected: 'No rain expected for the rest of today.',
    chance: (chance: number) => `${chance}% chance of rain for the rest of today.`
  },

  ahead: {
    label: (hours: number) => `Next ${hours} hours`,
    peak: (hours: number, chance: number | null, at: string) =>
      `Chance of rain over the next ${hours} hours peaks at ${chance}% around ${at}`
  },

  hero: {
    clock: (time: string) => `${time} in London`,
    announceWet: "Yes, it's raining in London right now.",
    announceDry: "No, it's not raining in London right now.",
    quipWet: 'Fine, it is. Enjoy it while it lasts.',
    quipDry: 'Surprised? The numbers say London is drier than you think.',
    visitor: (name: string, wet: boolean, temperature: string) =>
      `And in ${name}? <strong>${wet ? 'Raining' : 'Dry'}</strong>, ${temperature}.`,
    errorAnswer: 'Hmm.',
    error: "Couldn't reach the weather service. Trying again in a minute…"
  },

  share: {
    button: 'Share',
    copied: 'Link copied',
    wet: (rivals: string) => `Yes, it's raining in London right now.${rivals ? ` Still, it gets less rain than ${rivals}.` : ''}`,
    dry: (rivals: string) => `It's not raining in London right now.${rivals ? ` It gets less rain than ${rivals}.` : ''}`
  },

  climate: {
    home: 'where I grew up',
    london: 'where I live now',
    dryDays,
    titleBeaten: (rivals: string) => `London gets less rain than ${rivals}.`,
    title: (amount: string) => `London gets ${amount} of rain a year.`,
    lead: (c: { from: number, to: number, amount: string, dryDays: number, places: number, position: number }) =>
      `Over ${c.from}–${c.to} it averaged ${c.amount} of rain a year, and ${c.dryDays} of its 365 days were dry.
      Of these ${c.places} places, it's the <strong>${nth(c.position)}driest</strong>.`,
    lake: (c: { times: string, wetterYears: number, years: number }) =>
      `I grew up on Lake Maggiore, in northern Italy, and lived there until I was 21, so it had to be on the list.
        It gets ${c.times}× as much rain as London, and was wetter
        in ${c.wetterYears === c.years ? 'every one' : c.wetterYears} of these ${c.years} years.`,
    aboutAverage: (period: string) => `About average for ${period}`,
    versusAverage: (pct: number, period: string) =>
      `${Math.abs(pct)}% ${pct < 0 ? 'drier' : 'wetter'} than its ${period} average`
  },

  league: {
    leastRain: (position: number, places: number) =>
      `Over the last 12 months, London has the <strong>${nth(position)}least total rain</strong> of these ${places} places.`,
    mostDryDays: (position: number, places: number) =>
      `Over the last 12 months, London has the <strong>${nth(position)}most dry days</strong> of these ${places} places.`,
    period: (start: string, end: string) => `${start} to ${end}`
  },

  row: {
    accused: 'The accused',
    home: 'Where I grew up',
    nearYou: 'Near you',
    remove: (name: string) => `Remove ${name}`,
    error: "Couldn't load the weather here.",
    retry: 'Retry',
    unavailable: 'Weather unavailable',
    last12Months: 'Last 12 months: ',
    dryDays: 'dry days',
    last30Days: 'Last 30 days: ',
    recent: (amount: string, n: number) => `${amount}, ${dryDays(n)}`,
    sparkline: 'Daily rainfall over the last 30 days'
  },

  year: {
    rainyDays: (n: number) => `${n} rainy days`
  },

  search: {
    added: (name: string) => `${name} added`,
    results: (n: number) => `${n} results`,
    none: 'No places found',
    unavailable: 'Search is unavailable right now'
  }
}

export type Strings = typeof en
