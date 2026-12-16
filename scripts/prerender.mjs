import { build } from 'vite'
import { readFile, writeFile, rm } from 'node:fs/promises'

const raw = process.env.SITE_URL || 'https://tony-alvarado-web-ty5y.vercel.app/'
const url = raw ? new URL(raw.includes('://') ? raw : 'https://' + raw) : null
if (url && (url.protocol !== 'https:' || url.pathname !== '/' || url.username || url.password || url.search || url.hash)) {
  throw Error('SITE_URL debe ser la dirección pública HTTPS de la página principal')
}
const canonical = url?.href
const verification = process.env.GOOGLE_SITE_VERIFICATION
if (verification && !/^[a-zA-Z0-9_-]+$/.test(verification)) throw Error('Usa solo el valor de content de Google Search Console')
const folder = '.render-tmp'
await build({ build: { ssr: 'src/render.tsx', outDir: folder, copyPublicDir: false,
  rolldownOptions: { output: { entryFileNames: 'render.mjs' } } } })
const { render, siteData } = await import('../.render-tmp/render.mjs')
const markup = render()
const html = await readFile('dist/index.html','utf8')
const title = html.match(/<title>(.*?)<\/title>/)[1]
const description = html.match(/name="description" content="([^"]+)"/)[1]
const photo = url ? new URL('/assets/images/Tony_Alvarado_Retrato_Arpa.webp', url).href : undefined
const artist = {
  '@context': 'https://schema.org', '@type': 'Person', name: siteData.artist.name,
  description, url: canonical, image: photo,
  jobTitle: ['Arpista', 'Arreglista', 'Productor musical', 'Docente'],
  sameAs: siteData.socials.filter(s => s.featured).map(s => s.href),
}
const tags = [
  '<meta property="og:type" content="profile">',
  '<meta property="og:title" content="' + title + '">',
  '<meta property="og:description" content="' + description + '">',
  '<script type="application/ld+json">' + JSON.stringify(artist).replaceAll('<','\\u003c') + '</script>',
]
if (verification) tags.push('<meta name="google-site-verification" content="' + verification + '">')
if (canonical) {
  tags.push('<link rel="canonical" href="' + canonical + '">','<meta property="og:url" content="' + canonical + '">','<meta property="og:image" content="' + photo + '">')
  await writeFile('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' + canonical + '</loc></url></urlset>')
}
await writeFile('dist/robots.txt','User-agent: *\nAllow: /\n' + (canonical ? 'Sitemap: ' + canonical + 'sitemap.xml\n' : ''))
if (!html.includes('<div id="root"></div>')) throw Error('No se encontró el contenedor principal')
await writeFile('dist/index.html', html.replace('</head>', () => tags.join('\n') + '\n</head>').replace('<div id="root"></div>', () => '<div id="root">' + markup + '</div>'))
await rm(folder, { recursive: true, force: true })
