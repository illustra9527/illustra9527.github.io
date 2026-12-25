// public/ 裡的檔案網址固定，換了內容，看過的人會拿到瀏覽器存的舊檔，和新程式對不起來
// 所以程式用到的圖和字型要放 app/assets/，建置時檔名會加上內容指紋；這裡只留網址不能變的
// 用法：node tools/check.mjs（pnpm generate 會自動先跑）
import { readdirSync } from 'node:fs'

const fixed = ['exercise', 'favicon.png', 'og.png', 'robots.txt', 'shots', '.DS_Store']
const wrong = readdirSync('public').filter(f => !fixed.includes(f))
if (wrong.length) {
  console.error(`public/ 不能放 ${wrong.join('、')}，請移到 app/assets/ 再用 import 載入`)
  process.exit(1)
}
