// 畫山後面的貓：白臉、頭頂兩側虎斑、粉紅鼻子。眼珠和手臂由網頁畫，才能跟著滑鼠
// 用法：node tools/cat.mjs，會寫出 public/wallpaper/cat.png，每格 52x52，依序是豎耳、豎耳閉眼、飛機耳、飛機耳閉眼、摸頭的手
import { writeFileSync } from 'node:fs'
import { hash, noise, png, rig } from './pixel.mjs'

const S = 52, X = 26, Y = 27
const { sheet, at, set, part, ell, frame } = rig(S)
const WHITE = ['#d3cac0', '#f4efe8', '#ffffff'], TABBY = ['#6b5136', '#94754f', '#b7966b'], PINK = ['#d98a84', '#f2aaa2', '#f9c9c2'], EYE = ['#6f7a3c', '#a3aa5c', '#cdd088']
const LINE = '#2b1d16', STRIPE = '#46331f'

const tri = (p, q, r, mat, edge) => { // 三角形的耳朵
  const side = (a, b, x, y) => (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])
  part((x, y) => { const s = [side(p, q, x, y), side(q, r, x, y), side(r, p, x, y)]; return (s.every(v => v >= 0) || s.every(v => v <= 0)) && [(x - (p[0] + q[0] + r[0]) / 3) / 6, (y - (p[1] + q[1] + r[1]) / 3) / 8] }, mat, edge)
}
const cat = (flat, shut) => {
  for (const d of [-1, 1]) { // 耳朵：豎起來，或往兩邊壓平
    const at = (x, y) => [X + d * x, y]
    if (flat) {
      tri(at(9, 16), at(13.5, 25), at(25, 21.5), TABBY); tri(at(12.5, 20.4), at(14, 24.4), at(22.6, 21.8), PINK)
    } else {
      tri(at(2.6, 17), at(16.4, 23), at(14.4, 4.6), TABBY); tri(at(6.4, 16.4), at(15, 20), at(13.6, 7.6), PINK)
    }
  }
  ell(X, Y, 16.4, 12.6, WHITE, { edge: LINE })
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const d = Math.abs(x - X), i = WHITE.indexOf(at(x, y))
    if (i < 0 || (d < 14 && y < 15 && !(((x - X) / 16.4) ** 2 + ((y - Y) / 12.6) ** 2 <= 1))) continue
    // 額頭中間留一道白，往鼻子的方向變寬
    if (y < 24.5 + 1.6 * noise(x / 3, 1, 5) + (d > 11 ? 1.5 : 0) && d > Math.max(.6, (y - 15.5) * .62)) {
      const stripe = y < 20 && [3, 4, 7, 8, 11].includes(d) && hash(x, y, 7) > .18
      set(x, y, stripe ? STRIPE : TABBY[hash(x, y, 8) > .86 ? Math.max(0, i - 1) : i])
    }
  }
  for (const d of [-1, 1]) {
    const x = X + d * 7.5
    if (shut) { for (let i = -3; i <= 3; i++) set(x + i, 26 + (Math.abs(i) < 2 ? 1 : 0), LINE); continue }
    ell(x, 25, 4.6, 4.1, [LINE, LINE, LINE]); ell(x, 25.2, 3.6, 3.2, EYE.toReversed())
  }
  for (const [x, v] of [[-1, 1], [0, 1], [1, 1]]) set(X + x, 30, PINK[v]); set(X, 31, PINK[0])
  set(X, 32, LINE); for (const d of [-1, 1]) { set(X + d, 33, LINE); set(X + d * 2, 33, LINE); set(X + d * 3, 32, LINE) }
}
for (const flat of [0, 1]) for (const shut of [0, 1]) {
  frame('cat', () => cat(flat, shut))
  const c = sheet.at(-1)[1] // 鬍鬚畫在外框之後，才不會被描邊
  for (const d of [-1, 1]) for (const [y0, y1] of [[29, 28], [31, 32]]) for (let i = 0; i < 9; i++) { const x = X + d * (12 + i), y = Math.round(y0 + (y1 - y0) * i / 8); c[y * S + x] = i < 5 ? '#ffffff' : c[y * S + x] ?? '#ffffff' }
}
// 手的指尖在 (18, 30)，袖子往右上方出去
const HAND = `
..............kkkkk
............kkBbbbk
..........kkBbbbbnk
.........ksskbbbnk.
......kkkssssknnk..
....kkhhssssssSk...
..kkhhsssssssSk....
.khhssssssssSk.....
khsssssssssSSk.....
kssksskssksSk......
kssksskssksSk......
kSskSskSskSk.......
.kk.kk.kk.k........`.trim().split('\n')
const C = { k: LINE, s: '#f0b996', h: '#fbd6b8', S: '#cf9270', b: '#2f6fd0', B: '#6fa0ea', n: '#1d4a96' }
sheet.push(['hand', new Array(S * S)])
HAND.forEach((r, y) => [...r].forEach((v, x) => { if (C[v]) sheet.at(-1)[1][(y + 18) * S + x + 12] = C[v] }))

writeFileSync(new URL('../public/wallpaper/cat.png', import.meta.url), png(S * sheet.length, S, (x, y) => sheet[Math.floor(x / S)][1][y * S + x % S]))
console.log('貓', sheet.length, '格')
