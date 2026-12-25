// 畫「新資料夾1」裡的迷因圖。都是自己畫的像素版，沒有用原本的照片
// 用法：node tools/memes.mjs，會寫出 public/pics/*.png
import { mkdirSync, writeFileSync } from 'node:fs'
import { hash, noise, pick, png, rig } from './pixel.mjs'

const out = new URL('../public/pics/', import.meta.url)
mkdirSync(out, { recursive: true })
const LINE = '#2b1d16', PINK = ['#d98a84', '#f2aaa2', '#f9c9c2'], TEAR = ['#4f9fd8', '#8fd0f0', '#e6f7ff']
const WHITE = ['#cfc8c4', '#f3efec', '#ffffff'], GRAY = ['#85828b', '#bdbac2', '#e6e4e9'], TABBY = ['#6d5a48', '#a08a72', '#c9b498'], ORANGE = ['#b8661f', '#e8943c', '#f8b968']

const picture = (name, w, h, back, draw) => {
  const S = Math.max(w, h), r = rig(S)
  r.frame(name, () => draw({ ...r, ...tools(r) }))
  writeFileSync(new URL(name + '.png', out), png(w, h, (x, y) => r.sheet[0][1][y * S + x] ?? back(x, y)))
}
const tools = ({ set, at, ell, tri }) => {
  const row = (x, y, colors, v) => [...v].forEach((k, i) => { if (colors[k]) set(x + i, y, colors[k]) })
  return {
    row,
    // 正面的貓頭
    head: (x, y, rx, ry, fur) => {
      for (const d of [-1, 1]) {
        tri([x + d * rx * .15, y - ry * .7], [x + d * rx, y - ry * .1], [x + d * rx * .86, y - ry * 1.6], fur)
        tri([x + d * rx * .42, y - ry * .8], [x + d * rx * .88, y - ry * .4], [x + d * rx * .8, y - ry * 1.32], PINK)
      }
      ell(x, y, rx, ry, fur, { edge: LINE })
    },
    nose: (x, y) => { row(x - 1, y, { p: PINK[0], P: PINK[1] }, 'pPp'); set(x, y + 1, PINK[0]) },
    eye: (x, y, r, iris, pupil = r * .55) => {
      ell(x, y, r + 1, r + 1, [LINE, LINE, LINE]); if (iris) ell(x, y, r, r, iris); ell(x, y, pupil, pupil + .6, [LINE, LINE, LINE])
      set(x - 1, y - 1, '#ffffff')
    },
    stripes: (x, y, n, color) => { for (let i = -n; i <= n; i++) for (let j = 0; j < 5 - Math.abs(i); j++) if (at(x + i * 3, y + j)) set(x + i * 3, y + j, color) },
  }
}

// 哭哭貓：眼眶裡都是眼淚
picture('cry', 64, 48, (x, y) => pick(['#433f4d', '#565263', '#6d6879'], y / 48 + .3 * (noise(x / 9, y / 9, 1) - .5), x, y), ({ head, nose, ell, set, limb }) => {
  head(32, 31, 21, 17, GRAY)
  for (const d of [-1, 1]) {
    const x = 32 + d * 9
    ell(x, 29, 6, 5.6, [LINE, LINE, LINE]); ell(x, 33, 4.4, 1.6, TEAR) // 眼淚積在下緣
    for (const [i, j] of [[-3, -3], [-2, -3], [-3, -2], [-2, -2], [2, 0], [2, 1]]) set(x + i, 29 + j, '#ffffff')
    limb([[x + d * 1, 36], [x + d * 3, 41], [x + d * 3, 46]], 1.4, TEAR)
    limb([[x - d * 4, 20], [x + d * 4, 22]], .8, [LINE, LINE, LINE]) // 八字眉
  }
  nose(32, 36)
  for (const [i, j] of [[-4, 42], [-3, 41], [-2, 40], [-1, 41], [0, 40], [1, 41], [2, 40], [3, 41], [4, 42]]) set(32 + i, j, LINE)
})

// 啵啵貓：點一下嘴巴會張開
for (const open of [0, 1]) picture(open ? 'pop-open' : 'pop', 64, 48, (x, y) => pick(['#b9cbd6', '#d5e2ea', '#eef4f8'], 1 - y / 60, x, y), ({ head, eye, nose, ell, set, row, stripes }) => {
  head(32, 30, 20, 17, TABBY)
  stripes(32, 15, 3, TABBY[0])
  ell(32, 38, 9, 6.5, WHITE)
  for (const d of [-1, 1]) { eye(32 + d * 9, 26, 3, ['#8f9a4c', '#b9c36a', '#d8df97']); for (const j of [36, 39]) row(d > 0 ? 45 : 11, j, { w: '#ffffff' }, 'wwwwwwww') }
  nose(32, 32)
  if (open) { ell(32, 40, 6, 6.4, [LINE, '#5a1a22', '#5a1a22']); ell(32, 43.4, 3.6, 2.4, ['#c4606a', '#e58088', '#f2a0a4']); for (const d of [-3, 3]) set(32 + d, 35, '#ffffff') } else for (const [i, j] of [[-3, 36], [-2, 37], [-1, 37], [0, 36], [1, 37], [2, 37], [3, 36]]) set(32 + i, j, LINE)
})

// 餐桌貓：面前一盤生菜，很不滿意
picture('table', 64, 48, (x, y) => (x > 13 && x < 51 && y > 7 && (x < 17 || x > 47 || y < 11 || x % 8 < 2) ? pick(['#5b3820', '#7d5230', '#9a6c42'], noise(x / 3, y / 7, 3), x, y) : pick(['#cdb99a', '#dccbb0', '#e8dbc6'], .4 + .5 * noise(x / 14, y / 10, 2), x, y)), ({ head, nose, ell, limb, set, eye }) => {
  ell(32, 40, 12, 14, WHITE)
  head(32, 22, 14, 11.5, WHITE)
  eye(26.5, 21, 2.4, ['#8fae5a', '#b6d07c', '#dcecb0'], 1.4); eye(37.5, 21, 2.4, ['#8fae5a', '#b6d07c', '#dcecb0'], 1.4)
  limb([[23, 17], [30, 19.4]], .8, [LINE, LINE, LINE]); limb([[41, 17], [34, 19.4]], .8, [LINE, LINE, LINE])
  nose(32, 25)
  ell(33, 30, 3.4, 2.2, [LINE, '#8c3540', '#8c3540']); set(31, 29, '#ffffff'); set(35, 29, '#ffffff')
  limb([[-4, 45], [68, 45]], 5.4, ['#b9bfc6', '#e3e7ea', '#ffffff'], { edge: LINE })
  ell(32, 41.6, 12, 2.6, ['#9aa4ad', '#ffffff', '#ffffff'], { edge: '#8b949c' })
  for (let i = 0; i < 26; i++) ell(23 + hash(i, 1, 4) * 18, 37 + hash(i, 2, 4) * 4, 2, 1.4, i % 6 === 5 ? ['#a82a22', '#dc4a3c', '#f08072'] : ['#3b7a2c', '#6cb044', '#a9d973'])
  for (const x of [15, 49]) { ell(x, 41, 4, 2.6, WHITE, { edge: LINE }); for (const d of [-1, 1]) set(x + d, 42, LINE) }
})

// 香蕉貓：穿著香蕉裝掉眼淚
picture('banana', 64, 48, (x, y) => pick(['#5fae8f', '#7cc7a8', '#a2dcc2'], .7 - y / 90 + .2 * (noise(x / 8, y / 8, 5) - .5), x, y), ({ ell, limb, eye, nose, set }) => {
  const PEEL = ['#c9921a', '#f6cf3a', '#ffe98a']
  limb([[37, 7], [39, 1]], 1.8, ['#4a3216', '#6e4c22', '#8f6a36'])
  for (const x of [27, 36]) { limb([[x, 40], [x, 45]], 2, WHITE); ell(x + 1, 46, 3, 1.6, WHITE, { edge: LINE }) }
  limb([[37, 9], [33, 18], [31.6, 28], [32, 38]], 6, PEEL, { r2: 13 })
  for (let y = 12; y < 46; y++) for (const x of [Math.round(23 - Math.sin(y / 14) * 2), Math.round(42 - Math.sin(y / 12) * 2)]) if (hash(x, y, 6) > .25) set(x, y, PEEL[0])
  limb([[21, 34], [13, 39]], 2, PEEL, { edge: LINE }); limb([[43, 34], [51, 39]], 2, PEEL, { edge: LINE }); ell(12.6, 39.4, 2, 2, WHITE); ell(51.4, 39.4, 2, 2, WHITE)
  ell(32, 25, 10, 8.6, GRAY, { edge: LINE })
  for (const d of [-1, 1]) {
    eye(32 + d * 4.6, 24, 2.4, undefined, 2.4); limb([[32 + d * 7, 27], [32 + d * 7.4, 31]], 1, TEAR)
    limb([[32 + d * 2.4, 18.6], [32 + d * 7, 20.4]], .7, [LINE, LINE, LINE])
  }
  nose(32, 27)
  for (const [i, j] of [[-2, 31], [-1, 30], [0, 30], [1, 30], [2, 31]]) set(32 + i, j, LINE)
})

// 吐司貓：頭卡在吐司裡
picture('bread', 64, 48, (x, y) => ((x + y) % 16 < 8 ? '#f0a9b4' : '#f4bac3'), ({ ell, limb, head, nose, set, row }) => {
  const CRUST = ['#8a5220', '#b97a38', '#d49a58'], CRUMB = ['#e2bd7c', '#f4dcaa', '#fdeecb']
  limb([[20, 15], [44, 15]], 11, CRUST); limb([[21, 20], [21, 38]], 8, CRUST); limb([[43, 20], [43, 38]], 8, CRUST); limb([[24, 32], [40, 32]], 14, CRUST)
  limb([[20, 15], [44, 15]], 8.6, CRUMB); limb([[22, 18], [22, 37]], 6.4, CRUMB); limb([[42, 18], [42, 37]], 6.4, CRUMB); limb([[26, 32], [38, 32]], 11.4, CRUMB)
  for (let y = 6; y < 44; y++) for (let x = 12; x < 53; x++) if (hash(x, y, 9) > .97) set(x, y, CRUMB[0])
  head(32, 28, 13, 10.6, ORANGE)
  for (const x of [-4, 0, 4]) for (let j = 0; j < 4 - Math.abs(x) / 4; j++) set(32 + x, 19 + j, ORANGE[0])
  ell(32, 33, 6, 4, WHITE)
  for (const d of [-1, 1]) { const x = 32 + d * 6; row(x - 2, 26, { k: LINE }, 'kkkkk'); row(x - 1, 27, { k: LINE, w: '#ffffff' }, 'wkk'); row(x - 1, 28, { k: LINE }, 'kkk') } // 沒什麼表情
  nose(32, 31); row(30, 34, { k: LINE }, 'kkkkk')
})

// 長長貓：真的很長，要往下捲才看得完
picture('long', 64, 200, (x, y) => pick(['#3f7fd8', '#5c9bee', '#8fc0f6', '#c6e1fb'], y / 200 + .12 * (noise(x / 12, y / 8, 11) - .5), x, y), ({ ell, limb, head, eye, nose, set, at }) => {
  limb([[42, 178], [52, 170], [50, 158]], 2.4, WHITE)
  limb([[32, 28], [32, 178]], 11, WHITE, { r2: 13 })
  for (const [x, y] of [[24, 60], [38, 84], [27, 112], [37, 140], [26, 162]]) for (let j = -5; j <= 5; j++) for (let i = -7; i <= 7; i++) if ((i / 7) ** 2 + (j / 5) ** 2 < .7 + .5 * noise(x + i / 2, y + j / 2, 12) && WHITE.includes(at(x + i, y + j)) && at(x + i + 1, y + j)) set(x + i, y + j, hash(i, j, x) > .8 ? '#5a5561' : '#6f6a76')
  for (const d of [-1, 1]) { limb([[32 + d * 9, 38], [32 + d * 15, 47], [32 + d * 14, 54]], 3.4, WHITE, { edge: LINE }); limb([[32 + d * 7, 180], [32 + d * 9, 191]], 4.6, WHITE, { edge: LINE }); ell(32 + d * 11, 193, 6, 3, WHITE, { edge: LINE }) }
  head(32, 22, 15, 12, WHITE)
  for (const d of [-1, 1]) eye(32 + d * 6.4, 21, 2.6, ['#3f8fc4', '#6fbbe6', '#a9dcf6'], 1.4)
  nose(32, 25); for (const [i, j] of [[-3, 28], [-2, 29], [-1, 29], [0, 28], [1, 29], [2, 29], [3, 28]]) set(32 + i, j, LINE)
})
// 我就爛：笑得很開心地比讚。人物是自己設計的，沒有照著原本的照片畫
const BAD = `
....##..#.#.....#....#.#.....#.###.###
.###....#..#..#####..#..#....#.#.#.#.#
...#....#..........######..#.#.###.###
.###########..#####..#.....#.#.#.#.#.#
...#....#.....#...#..#.....#.#.###.###
...#....#.#...#...#..##......#.#...#.#
...###..#.#...#####.#.#......#.#######
.###.....#......#...#.#.....#.##.#.#.#
...#.....#....#.##..#.#.#...#..#.#####
...#....#.#...#.#..#..#.#..#...#.#.#.#
..##..##...#...##..#..###..#...##..#.#`.trim().split('\n')
picture('bad', 64, 48, (x, y) => pick(['#f0b429', '#f9cf57', '#fde38f'], .75 - y / 70 + .15 * (noise(x / 9, y / 9, 8) - .5), x, y), ({ ell, limb, set, row }) => {
  const SKIN = ['#d08a60', '#f3bd94', '#ffdcbf'], HAIR = ['#6b3d1e', '#94592c', '#bb7a42'], SHIRT = ['#2f6f73', '#46999c', '#72c0bf']
  limb([[24, 27], [24, 34]], 4, SKIN)
  limb([[15, 42], [33, 42]], 9, SHIRT, { edge: LINE })
  ell(24, 34, 5, 2.4, SKIN)
  ell(24, 10, 12, 8.6, HAIR) // 頭髮
  for (const d of [-1, 1]) ell(24 + d * 11, 18, 2.2, 3, SKIN, { edge: LINE })
  ell(24, 17, 10.4, 11.6, SKIN, { edge: LINE })
  for (const [x, y, r] of [[16, 8, 4], [22, 6, 4.6], [29, 7, 4.4], [33, 10, 2.6]]) ell(x, y, r, r * .8, HAIR)
  for (const d of [-1, 1]) { const x = 24 + d * 5; for (const [i, j] of [[-2, 16], [-1, 15], [0, 15], [1, 15], [2, 16]]) set(x + i, j, LINE); row(x - 2, 12, { h: HAIR[0] }, 'hhhhh'); set(x + d * 2, 20, '#ee9a86'); set(x + d * 3, 20, '#ee9a86') } // 眼睛笑到瞇起來
  row(24, 18, { s: SKIN[0] }, 's'); row(23, 19, { s: SKIN[0] }, 'ss')
  ell(24, 23, 5.6, 3.8, ['#7c2430', '#7c2430', '#7c2430']); row(19, 21, { w: '#ffffff' }, 'wwwwwwwwwww'); row(19, 22, { w: '#ffffff' }, '.wwwwwwwww.'); row(22, 26, { t: '#e58088' }, 'ttttt')
  for (let x = 17; x < 32; x++) for (const y of [19, 20]) if (y === 19 || x < 19 || x > 29) set(x, y, SKIN[x < 24 ? 2 : 1])
  // 手臂和大拇指
  limb([[36, 44], [48, 38], [50, 30]], 4.4, SHIRT, { edge: LINE })
  limb([[48, 20], [47, 9]], 2.8, SKIN, { edge: LINE, r2: 2.6 })
  ell(51, 23, 7, 6.6, SKIN, { edge: LINE })
  for (const y of [20, 23, 26]) row(51, y, { s: SKIN[0] }, 'ssssss')
  row(46, 7, { n: '#ffe9da' }, 'nn'); row(46, 8, { n: '#ffe9da' }, 'nn')
  for (let y = 35; y < 48; y++) for (let x = 11; x < 53; x++) set(x, y, LINE)
  BAD.forEach((l, j) => row(13, 36 + j, { '#': '#ffffff' }, l))
})
console.log('迷因圖畫好了')
