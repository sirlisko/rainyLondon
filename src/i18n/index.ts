import { en, type Strings } from './en'

export const t: Strings = en

export const placeName = (name: string): string => t.places[name] ?? name
