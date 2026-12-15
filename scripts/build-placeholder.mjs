// Génère le placeholder (SVG) en data URI pour qu'il survive à n'importe quel
// bundler (tsdown, Vite, webpack) sans configuration d'assets.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const svg = readFileSync(
  resolve(root, 'public/Files And Folder_Two Color_2.svg')
)
const base64 = svg.toString('base64')

const out = resolve(root, 'src/generated/placeholder.ts')
mkdirSync(dirname(out), { recursive: true })
writeFileSync(
  out,
  [
    '// Fichier généré par scripts/build-placeholder.mjs — ne pas éditer à la main.',
    `export const placeholderImage =`,
    `  'data:image/svg+xml;base64,${base64}'`,
    ''
  ].join('\n')
)

console.log(`placeholder: ${out}`)
