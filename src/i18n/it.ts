import type { Strings } from './en.ts'
import { places } from './places.it.ts'

const dryDays = (n: number): string => n === 1 ? '1 giorno asciutto' : `${n} giorni asciutti`

const days = (n: number): string => n === 1 ? 'un giorno' : `${n} giorni`

function around ({ at, tomorrow }: { at: string, tomorrow: boolean }): string {
  // In Italian "tomorrow at midnight" would mean a day later than the midnight coming up.
  if (at === '00:00') return 'verso mezzanotte'
  return `${at === '01:00' ? "verso l'una" : `verso le ${at}`}${tomorrow ? ' di domani' : ''}`
}

export const it: Strings = {
  locale: 'it-IT',
  path: '/it/',
  places,

  title: 'Piove a Londra?',
  yes: 'Sì',
  no: 'No',
  raining: 'Piove',
  dry: 'Asciutto',

  weather: {
    0: 'Sereno',
    1: 'Quasi sereno',
    2: 'Parzialmente nuvoloso',
    3: 'Coperto',
    45: 'Nebbia',
    48: 'Nebbia gelata',
    51: 'Pioviggine leggera',
    53: 'Pioviggine',
    55: 'Pioviggine intensa',
    56: 'Pioviggine gelata',
    57: 'Pioviggine gelata',
    61: 'Pioggia leggera',
    63: 'Pioggia',
    65: 'Pioggia forte',
    66: 'Pioggia gelata',
    67: 'Pioggia gelata',
    71: 'Neve leggera',
    73: 'Neve',
    75: 'Neve forte',
    77: 'Neve granulosa',
    80: 'Rovesci leggeri',
    81: 'Rovesci',
    82: 'Rovesci violenti',
    85: 'Rovesci di neve',
    86: 'Rovesci di neve',
    95: 'Temporale',
    96: 'Temporale con grandine',
    99: 'Temporale con grandine'
  },
  unknownWeather: 'Sconosciuto',

  outlook: {
    firstRainInWeeks: 'La prima pioggia da più di due settimane.',
    firstRainIn: n => `La prima pioggia dopo ${days(n)}.`,
    noRainInWeeks: 'Niente pioggia da più di due settimane.',
    dryFor: n => `Non piove da ${days(n)}.`,
    lastRain: hours => `Ultima pioggia ${hours === 1 ? "un'ora" : `${hours} ore`} fa.`,
    easesOff: turn => `Dovrebbe smettere ${around(turn)}.`,
    rainFrom: turn => `Pioggia probabile ${around(turn)}.`,
    setIn: hours => `Nessuna tregua per le prossime ${hours} ore.`,
    umbrella: chance => `Più tardi serve l'ombrello: ${chance}% di probabilità di pioggia.`,
    noneExpected: 'Niente pioggia prevista per il resto della giornata.',
    chance: chance => `${chance}% di probabilità di pioggia per il resto della giornata.`
  },

  ahead: {
    label: hours => `Prossime ${hours} ore`,
    peak: (hours, chance, at) =>
      `Nelle prossime ${hours} ore la probabilità di pioggia arriva al ${chance}% ${around({ at, tomorrow: false })}`
  },

  hero: {
    clock: time => `${time} a Londra`,
    announceWet: 'Sì, a Londra sta piovendo.',
    announceDry: 'No, a Londra non sta piovendo.',
    quipWet: 'E va bene, piove. Goditela finché dura.',
    quipDry: "Non te l'aspettavi? I numeri dicono che Londra è più asciutta di quanto pensi.",
    visitor: (name, wet, temperature) => `E a ${name}? <strong>${wet ? 'Piove' : 'Non piove'}</strong>, ${temperature}.`,
    errorAnswer: 'Boh.',
    error: 'Il servizio meteo non risponde. Riprovo tra un minuto…'
  },

  share: {
    button: 'Condividi',
    copied: 'Link copiato',
    wet: rivals => `Sì, a Londra sta piovendo.${rivals ? ` Ma in un anno cade meno pioggia che a ${rivals}.` : ''}`,
    dry: rivals => `A Londra non sta piovendo.${rivals ? ` E in un anno cade meno pioggia che a ${rivals}.` : ''}`
  },

  climate: {
    home: 'da dove vengo',
    london: 'dove vivo ora',
    dryDays,
    titleBeaten: rivals => `A Londra cade meno pioggia che a ${rivals}.`,
    title: amount => `A Londra cadono ${amount} di pioggia l'anno.`,
    lead: c => `Tra il ${c.from} e il ${c.to} sono caduti in media ${c.amount} di pioggia l'anno, e ${c.dryDays} giorni su 365 sono stati asciutti.
      Di queste ${c.places} località è la <strong>${c.position === 1 ? '' : `${c.position}ª `}meno piovosa</strong>.`,
    lake: c => `Vengo dal Lago Maggiore e ci ho vissuto fino a 21 anni, quindi in classifica doveva esserci.
        Lì cade ${c.times} volte la pioggia di Londra, e ne è caduta di più
        in ${c.wetterYears === c.years ? 'tutti questi' : `${c.wetterYears} di questi`} ${c.years} anni.`,
    aboutAverage: period => `In linea con la media ${period}`,
    versusAverage: (pct, period) => `${Math.abs(pct)}% in ${pct < 0 ? 'meno' : 'più'} rispetto alla media ${period}`
  },

  league: {
    leastRain: (position, places) =>
      `Negli ultimi 12 mesi Londra è la <strong>${position === 1 ? '' : `${position}ª `}meno piovosa</strong> di queste ${places} località.`,
    mostDryDays: (position, places) =>
      `Negli ultimi 12 mesi Londra è <strong>${position === 1 ? 'prima' : `${position}ª`} per giorni asciutti</strong> tra queste ${places} località.`,
    period: (start, end) => `dal ${start} al ${end}`
  },

  row: {
    accused: "L'imputata",
    home: 'Da dove vengo',
    nearYou: 'Vicino a te',
    remove: name => `Togli ${name}`,
    error: 'Impossibile caricare il meteo di questa località.',
    retry: 'Riprova',
    unavailable: 'Meteo non disponibile',
    last12Months: 'Ultimi 12 mesi: ',
    dryDays: 'giorni asciutti',
    last30Days: 'Ultimi 30 giorni: ',
    recent: (amount, n) => `${amount}, ${dryDays(n)}`,
    sparkline: 'Pioggia giornaliera negli ultimi 30 giorni'
  },

  year: {
    rainyDays: n => `${n} giorni di pioggia`
  },

  search: {
    added: name => `${name}: aggiunta`,
    results: n => n === 1 ? '1 risultato' : `${n} risultati`,
    none: 'Nessuna località trovata',
    unavailable: 'La ricerca al momento non è disponibile'
  }
}
