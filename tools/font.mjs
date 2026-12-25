// 從俐方體 11 號（Cubic 11）取出網站用到的字，存成 app/assets/fonts/cubic.woff2
// 用法：node tools/font.mjs（pnpm generate 會自動先跑）
import { readFileSync, writeFileSync, mkdirSync, globSync } from 'node:fs'
import subset from 'subset-font'

const used = globSync('app/**/*.{vue,ts}').map(f => readFileSync(f, 'utf8')).join('')
const ascii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('')
const chars = [...new Set(used + ascii)].filter(c => c >= ' ').join('')
const font = await subset(readFileSync('tools/font/Cubic_11.woff2'), chars, { targetFormat: 'woff2' })
mkdirSync('app/assets/fonts', { recursive: true })
writeFileSync('app/assets/fonts/cubic.woff2', font)
console.log('字型', [...chars].length, '字', (font.length / 1024).toFixed(0), 'KB')
