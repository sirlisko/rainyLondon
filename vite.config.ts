import { defineConfig } from 'vite'
import { fillFacts } from './src/facts.ts'

// The hero's giant "No." and its caption render before the fonts would otherwise be
// discovered (they're referenced from CSS), so preload those two faces.
const PRELOAD = ['instrument-serif-latin-400-normal', 'inter-latin-400-normal']

export default defineConfig({
  build: {
    rolldownOptions: {
      input: [
        'index.html',
        'it/index.html',
        'how-often-does-it-rain-in-london/index.html',
        'it/quanto-piove-a-londra/index.html'
      ]
    }
  },
  plugins: [{
    name: 'fill-facts',
    transformIndexHtml: {
      order: 'pre',
      handler: html => fillFacts(html, html.includes('<html lang="it">') ? 'it' : 'en')
    }
  }, {
    name: 'preload-fonts',
    apply: 'build',
    transformIndexHtml (_html, { bundle }) {
      return Object.keys(bundle ?? {})
        .filter(file => file.endsWith('.woff2') && PRELOAD.some(name => file.includes(name)))
        .map(file => ({
          tag: 'link',
          attrs: { rel: 'preload', href: `/${file}`, as: 'font', type: 'font/woff2', crossorigin: '' },
          injectTo: 'head' as const
        }))
    }
  }]
})
