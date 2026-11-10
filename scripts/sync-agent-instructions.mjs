/**
 * Keep shared/public/landing agent-instructions.txt in sync with the canonical shared file.
 * If src still has a long template, prefer shared/ as source of truth.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const shared = join(root, 'shared', 'agent-instructions.txt')
const publicTxt = join(root, 'public', 'agent-instructions.txt')
const landingTxt = join(root, 'landing', 'agent-instructions.txt')

if (!existsSync(shared)) {
  console.error('Missing shared/agent-instructions.txt')
  process.exit(1)
}

mkdirSync(join(root, 'public'), { recursive: true })
mkdirSync(join(root, 'landing'), { recursive: true })
copyFileSync(shared, publicTxt)
copyFileSync(shared, landingTxt)
// touch to ensure UTF-8 newline
const body = readFileSync(shared, 'utf8')
writeFileSync(shared, body.endsWith('\n') ? body : body + '\n')
console.log('Synced agent-instructions.txt → public/ + landing/')
