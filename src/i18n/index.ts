import { en, type Strings } from './en'
import { it } from './it'

// Each language has its own URL and HTML, so the page itself says which one to use.
const pageLang = typeof document === 'undefined' ? 'en' : document.documentElement.lang

export const lang = pageLang === 'it' ? 'it' : 'en'

export const t: Strings = lang === 'it' ? it : en

export const placeName = (name: string): string => t.places[name] ?? name

const regions = new Intl.DisplayNames([t.locale], { type: 'region' })

export const countryName = (code: string): string | undefined => regions.of(code)
