// public/ 裡的檔案網址固定，換了內容，看過的人會拿到瀏覽器存的舊檔，和新程式對不起來
// 所以程式用到的圖和字型要放 app/assets/，建置時檔名會加上內容指紋；這裡只留網址不能變的
// 作品的網頁或 repo 關掉之後，首頁的連結會跟著斷掉，所以也檢查作品清單和 README 的網址都打得開
// 用法：node tools/check.mjs（pnpm generate 會自動先跑）
import { readdirSync, readFileSync } from 'node:fs'
import { WORKS } from '../app/data/works.ts'

const fixed = ['exercise', 'favicon.png', 'og.png', 'robots.txt', 'shots', '.DS_Store']
const wrong = readdirSync('public').filter(f => !fixed.includes(f))
if (wrong.length) {
  console.error(`public/ 不能放 ${wrong.join('、')}，請移到 app/assets/ 再用 import 載入`)
  process.exit(1)
}

const readme = readFileSync('README.md', 'utf8').match(/https:\/\/(illustra9527\.github\.io|github\.com)\/[^)\s]*/g) ?? []
const urls = [...new Set([...WORKS.flatMap(w => [w.url, w.code]), ...readme])].filter(Boolean)
const dead = []
await Promise.all(urls.map(async (url) => {
  try {
    const { status } = await fetch(url, { signal: AbortSignal.timeout(15000) })
    if (status === 404 || status === 410) dead.push(url)
  } catch { console.warn(`連不上，先略過：${url}`) } // 對方暫時連不上不算斷掉，不擋上線
}))
if (dead.length) {
  console.error(`這些網址已經打不開，請改掉再上線：\n${dead.join('\n')}`)
  process.exit(1)
}
