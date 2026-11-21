import { mkdirSync, cpSync, rmSync, existsSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()
const dist = join(root, 'dist')
const app = join(dist, 'app')
const landing = join(root, 'landing')
const sharedTxt = join(root, 'shared', 'agent-instructions.txt')

if (!existsSync(dist)) {
  console.error('Missing dist/ — run build:app first')
  process.exit(1)
}

// Move Vite output into dist/app/
mkdirSync(app, { recursive: true })
for (const name of ['index.html', 'assets', 'favicon.svg', 'icons.svg', 'agent-instructions.txt']) {
  const from = join(dist, name)
  if (existsSync(from)) {
    cpSync(from, join(app, name), { recursive: true })
    rmSync(from, { recursive: true, force: true })
  }
}

// Landing at site root
cpSync(join(landing, 'index.html'), join(dist, 'index.html'))
cpSync(join(landing, '404.html'), join(dist, '404.html'))
cpSync(join(landing, 'og.png'), join(dist, 'og.png'))
cpSync(join(landing, 'copy.js'), join(dist, 'copy.js'))
cpSync(join(landing, '_headers'), join(dist, '_headers'))
cpSync(join(landing, 'map.js'), join(dist, 'map.js'))
cpSync(join(landing, 'law-map.json'), join(dist, 'law-map.json'))
cpSync(sharedTxt, join(dist, 'agent-instructions.txt'))
// Also keep a copy under /app for the SPA public path
cpSync(sharedTxt, join(app, 'agent-instructions.txt'))

// Basic SPA fallback note via _redirects (Cloudflare Pages)
writeFileSync(
  join(dist, '_redirects'),
  `/app/* /app/index.html 200
`,
)

console.log('Assembled site: landing at / , app at /app/')
