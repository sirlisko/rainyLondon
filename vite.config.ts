import { defineConfig } from 'vite'
import { prerender } from './src/prerender.ts'

const SITE_URL = 'https://rainylondon.sirlisko.com/'
const PAGES = ['', 'it/', 'how-often-does-it-rain-in-london/', 'it/quanto-piove-a-londra/']

// The hero's giant "No." and its caption render before the fonts would otherwise be
// discovered (they're referenced from CSS), so preload those two faces.
const PRELOAD = ['instrument-serif-latin-400-normal', 'inter-latin-400-normal']

export default defineConfig({
  build: {
    rolldownOptions: {
      input: PAGES.map(page => `${page}index.html`)
    }
  },
  plugins: [{
    name: 'prerender',
    transformIndexHtml: {
      order: 'pre',
      handler: html => prerender(html, html.includes('<html lang="it">') ? 'it' : 'en')
    }
  }, {
    name: 'sitemap',
    apply: 'build',
    generateBundle () {
      const urls = PAGES.map(page => `  <url><loc>${SITE_URL}${page}</loc></url>`).join('\n')
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
      })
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
