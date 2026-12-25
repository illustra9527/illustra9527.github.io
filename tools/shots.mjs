// 拍每個作品的網頁畫面，存成 public/shots/<id>.webp
// 用法：node tools/shots.mjs [編號...]，不寫編號就全部重拍。需要本機的 Chrome 和 ffmpeg（路徑可用 FFMPEG 指定）
import { chromium } from 'playwright-core'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync } from 'node:fs'
import { WORKS } from '../app/data/works.ts'

const only = process.argv.slice(2)
const tmp = mkdtempSync('/tmp/shots-')
mkdirSync('public/shots', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-webgpu'] })
for (const w of WORKS.filter(w => (w.url || w.code) && (!only.length || only.includes(w.id)))) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, locale: 'zh-TW' })
  try {
    const url = process.env['URL_' + w.id] ?? w.url ?? w.code
    const res = await page.goto(url, { waitUntil: 'load', timeout: 40000 })
    if (w.id === 'portfolio2020') await page.addStyleTag({ content: 'nav { visibility: hidden }' }) // 導覽列有本名
    await page.waitForTimeout(['sketch', 'figure'].includes(w.id) ? 12000 : 3500)
    await page.screenshot({ path: `${tmp}/${w.id}.png` })
    execFileSync(process.env.FFMPEG ?? 'ffmpeg', ['-v', 'error', '-y', '-i', `${tmp}/${w.id}.png`, '-vf', 'scale=640:400:flags=lanczos', '-c:v', 'libwebp', '-quality', '82', `public/shots/${w.id}.webp`])
    console.log(w.id, res.status())
  } catch (e) { console.log(w.id, '失敗', e.message.split('\n')[0]) }
  await page.close()
}
await browser.close()
