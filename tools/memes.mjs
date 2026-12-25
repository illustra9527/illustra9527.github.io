// 畫「新資料夾1」裡的迷因圖。都是自己畫的像素版，沒有用原本的照片
// 用法：node tools/memes.mjs，會寫出 app/assets/pics/*.png
import { mkdirSync, writeFileSync } from 'node:fs'
import { fbm, hash, noise, pick, png, rig } from './pixel.mjs'

const out = new URL('../app/assets/pics/', import.meta.url)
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

// 不想吃菜貓：面前一盤生菜，很不滿意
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

// ---- 下面幾隻用兩倍的解析度（128×96），表情才看得清楚 ----
// 只取每隻貓的毛色、表情和招牌動作，構圖、背景和配件都是自己想的，不照著原本的照片畫
const inside = poly => (x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [d, e] = poly[j]; if (b > y !== e > y && x < (d - a) * (y - b) / (e - b) + a) c = !c } return c }
// 把幾個點連成圓滑的封閉曲線
const smooth = pts => pts.flatMap((p1, i) => {
  const n = pts.length, p0 = pts[(i + n - 1) % n], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n]
  return Array.from({ length: 8 }, (_, k) => { const t = k / 8; return [0, 1].map(d => .5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t * t + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t ** 3)) })
})
// (cx, cy) 是這隻貓的中心，座標都從中心算；turn 是整隻歪多少
const brush = ({ set, at }, cx, cy, turn = 0) => {
  const s = Math.sin(turn), c = Math.cos(turn), P = pts => pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c])
  const area = (poly, ramp, v, over) => { const test = inside(P(poly)); for (let y = 0; y < 96; y++) for (let x = 0; x < 128; x++) if (test(x, y) && (!over || at(x, y))) set(x, y, pick(ramp, (typeof v === 'number' ? v : v(x - cx, y - cy)) - (test(x + 2, y + 2) ? 0 : .22) + (test(x - 2, y - 2) ? 0 : .12), x, y, .5)) }
  const it = {
    // over：只畫在已經有東西的地方，用來畫花紋
    blob: (pts, ramp, v = .6, over = false) => area(smooth(pts), ramp, v, over),
    sharp: (pts, ramp, v = .6, over = false) => area(pts, ramp, v, over),
    oval: (x, y, rx, ry, ramp, v = .6, rot = 0) => area(Array.from({ length: 40 }, (_, i) => { const a = i * Math.PI / 20, u = Math.cos(a) * rx, w = Math.sin(a) * ry; return [x + u * Math.cos(rot) - w * Math.sin(rot), y + u * Math.sin(rot) + w * Math.cos(rot)] }), ramp, v),
    // 彎彎的細線：鬍鬚、嘴巴
    line: (color, ...pts) => { const [a, b, d] = P(pts.length === 2 ? [pts[0], [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2], pts[1]] : pts); for (let i = 0; i <= 160; i++) { const t = i / 160; set((1 - t) ** 2 * a[0] + 2 * t * (1 - t) * b[0] + t * t * d[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * b[1] + t * t * d[1], color) } },
    // 左右對稱的東西畫兩次
    both: fn => { for (const d of [-1, 1]) fn(pts => (typeof pts[0] === 'number' ? [pts[0] * d, pts[1]] : pts.map(([x, y]) => [x * d, y])), d) },
  }
  return it
}
const fur = (base, gx, gy, a = 5, b = 5, seed = 3) => (x, y) => base + gx * x / 64 + gy * y / 48 + .45 * (fbm(x / a + 40, y / b + 40, seed) - .5)
const rays = (x, y, cx, cy, n, a, b) => (Math.floor((Math.atan2(y - cy, x - cx) / Math.PI + 1) * n + .25) % 2 ? a : b)
const INK = ['#1d1514', '#1d1514', '#1d1514'], SHINE = ['#ffffff', '#ffffff', '#ffffff'], ROSE = ['#b4605c', '#de8f88', '#f3b9b0'], SNOW = ['#a9a3a6', '#cfcaca', '#ebe7e5', '#ffffff'], NIGHT = ['#1c1a20', '#322e37', '#4c4752']
const HUH = `
...#....###.......###...
...#...#...#.....#...#..
.######.........#.....#.
.#.#.#..###...........#.
.#.#.#...............#..
.#.#.#..............#...
.#####.#####.......#....
...#...#...#.......#....
...#.#.#...#............
...#.#.#...#.......#....
.#####.#####.......#....`.trim().split('\n')
const label = (row, rows, x0, y0) => { // 兩倍大的白字，深色外框
  for (const ink of [1, 0]) rows.forEach((l, j) => [...l].forEach((k, i) => { if (k === '#') for (let b = -2 * ink; b < 2 + 2 * ink; b++) row(x0 + i * 2 - 2 * ink, y0 + j * 2 + b, { k: LINE, w: '#ffffff' }, (ink ? 'k' : 'w').repeat(2 + 4 * ink)) }))
}

// 禮貌貓：笑得很有禮貌，所以給牠打了領結
picture('polite', 128, 96, (x, y) => pick(['#5fa796', '#86c4b3', '#b3dfd1'], .9 - y / 110 + .12 * (noise(x / 9, y / 9, 11) - .5), x, y), (t) => {
  const c = brush(t, 62, 42), DARK = ['#2a201a', '#463630', '#6a564a'], EAR = ['#c98f86', '#eab9ae', '#f9dcd2']
  c.blob([[-30, 26], [-40, 46], [-46, 80], [46, 80], [40, 46], [30, 26]], SNOW, fur(.74, .05, -.2, 8, 10, 121))
  c.sharp([[-28, -8], [-31, -36], [-8, -22]], SNOW, .7); c.sharp([[-24, -14], [-27, -29], [-13, -20]], EAR, .62)
  c.sharp([[28, -8], [31, -36], [8, -22]], DARK, .55); c.sharp([[24, -14], [27, -29], [13, -20]], ['#d69a72', '#f2c69e', '#fde6cc'], .6)
  c.blob([[-32, 4], [-26, -16], [-10, -24], [10, -24], [26, -16], [32, 4], [27, 21], [12, 29], [-12, 29], [-27, 21]], SNOW, fur(.86, .02, -.16, 9, 9, 122))
  c.blob([[6, -26], [20, -22], [31, -8], [33, 6], [28, 6], [24, -4], [16, -10], [9, -16]], DARK, .5, true)
  c.both((m, d) => { c.oval(11.5 * d, -3, 5.4, 5, INK); c.oval(11.5 * d, -3, 4.2, 4, ['#7c7434', '#b3aa58', '#dbd48f'], .6); c.oval(11.5 * d, -3, 1.7, 3, INK); c.oval(11.5 * d - 1.8, -4.8, 1, 1, SHINE) })
  c.sharp([[-6, 6], [6, 6], [3, 10], [0, 12], [-3, 10]], ROSE, .66)
  for (const [k, col] of [[2, '#e3a19a'], [1, '#c4706a'], [0, '#5e2f2d']]) c.line(col, [-18 + k, 12 + k], [0, 18 + k], [18 - k, 12 + k]) // 很有禮貌的微笑
  c.both((m) => c.line('#5e2f2d', m([20, 9]), m([20, 11]), m([18, 12])))
  c.both((m) => { c.line('#ffffff', m([22, 10]), m([34, 7]), m([44, 9])); c.line('#ffffff', m([22, 13]), m([34, 13]), m([44, 17])) })
  c.sharp([[0, 34], [-15, 27], [-15, 42]], ['#8e1f2c', '#c5384a', '#e5697a'], .6); c.sharp([[0, 34], [15, 27], [15, 42]], ['#8e1f2c', '#c5384a', '#e5697a'], .5); c.oval(0, 34.4, 3.4, 4, ['#8e1f2c', '#c5384a', '#e5697a'], .85)
})

// Huh 貓：胖胖的白貓，頭上一撮黑瀏海，一臉疑惑
picture('huh', 128, 96, (x, y) => pick(['#7b5bb0', '#9b7fcb', '#bba6e0'], .75 - y / 120 + .15 * (noise(x / 10, y / 10, 12) - .5), x, y), (t) => {
  const c = brush(t, 42, 34), EAR = ['#b08a90', '#d9b4b6', '#f0d6d4']
  t.limb([[62, 88], [78, 84], [84, 72]], 4, NIGHT)
  c.blob([[-18, 8], [-30, 24], [-37, 44], [-34, 64], [34, 64], [37, 44], [30, 24], [18, 8]], SNOW, fur(.72, .1, -.22, 7, 7, 61))
  c.blob([[-40, 26], [-30, 22], [-31, 36], [-27, 52], [-34, 54], [-40, 42]], NIGHT, .55, true); c.blob([[34, 30], [40, 34], [40, 56], [30, 60], [33, 44]], NIGHT, .45, true)
  c.both((m) => { c.sharp(m([[-19, -8], [-21, -28], [-6, -16]]), SNOW, .7); c.sharp(m([[-16.6, -11], [-18, -22.6], [-9, -15]]), EAR, .55) })
  c.blob([[-22, 2], [-17, -13], [-6, -18], [6, -18], [17, -13], [22, 2], [18, 15], [8, 20], [-8, 20], [-18, 15]], SNOW, fur(.86, .06, -.12, 9, 9, 62))
  c.blob([[-15, -17], [0, -20], [15, -17], [17, -10], [12, -7], [7, -10], [2, -6], [-3, -9], [-8, -6], [-13, -8], [-17, -8]], NIGHT, .5, true) // 瀏海
  c.both((m, d) => { c.oval(9 * d, 1, 5.2, 5, ['#8a8186', '#a59da0', '#bdb6b8'], .5); c.oval(9 * d, 1, 4, 4, INK); c.oval(9 * d, 1, 2.8, 2.8, ['#6c7a5c', '#98a684', '#c2ccb0'], .55); c.oval(9 * d, 1, 1.5, 1.9, INK); c.oval(9 * d - 1, -.6, .9, .9, SHINE) })
  c.sharp([[-3, 7], [3, 7], [0, 10.4]], ['#8b6266', '#b98c8e', '#d9b3b2'], .5); c.line('#5e474b', [0, 10], [0, 12])
  c.oval(0, 14, 3.2, 2.6, INK); c.oval(0, 15, 1.8, 1, ROSE); c.line('#5e474b', [-5, 13], [-2, 11.4]); c.line('#5e474b', [5, 13], [2, 11.4])
  c.line('#b9b3b8', [-9, 40], [-7, 54], [-10, 64]); c.line('#b9b3b8', [9, 40], [7, 54], [10, 64])
  label(t.row, HUH, 78, 12)
})

// 嚇到貓和難過貓：左邊瞪大眼睛，右邊眼睛垂下來
picture('shock', 128, 96, (x, y) => {
  if (x === 63 || x === 64) return '#17110f'
  if (x < 64) return rays(x, y, 31, 48, 13, pick(['#2f6fb0', '#4c90cf'], .5, x, y), pick(['#8cc3ec', '#c4e2f8'], .4 + Math.hypot(x - 31, y - 48) / 90, x, y))
  if ((x * 3 + y) % 23 < 2 && hash(Math.floor((x * 3 + y) / 23), Math.floor(y / 9), 13) > .45) return '#a9bdd0' // 下雨
  return pick(['#46536a', '#5d6d86', '#7888a0'], .85 - y / 110, x, y)
}, (t) => {
  const half = (left, fn) => { const keep = []; for (let y = 0; y < 96; y++) for (let x = 0; x < 128; x++) keep.push(t.at(x, y)); fn(); let i = 0; for (let y = 0; y < 96; y++) for (let x = 0; x < 128; x++, i++) if ((x < 63) !== left) t.set(x, y, keep[i]) }
  half(true, () => {
    const c = brush(t, 31, 45, .06), GOLD = ['#8a5424', '#b87b3d', '#d9a562', '#efcb92'], CREAM = ['#c9a983', '#ead3b2', '#faeedb', '#ffffff']
    c.blob([[-20, 18], [-25, 34], [-28, 60], [28, 60], [25, 34], [20, 18]], GOLD, fur(.5, 0, -.1, 4, 5, 31)); c.blob([[0, 18], [13, 24], [15, 36], [8, 46], [0, 54], [-8, 46], [-15, 36], [-13, 24]], CREAM, fur(.66, 0, -.1, 4, 5, 33), true)
    c.both((m) => { c.blob(m([[-15, -17], [-27, -15], [-34, -6], [-26, -5], [-17, -9]]), GOLD, .5); c.blob(m([[-19, -13], [-26, -12], [-30, -8], [-23, -8]]), ['#a86a5a', '#d29a88', '#ecc3b4'], .5) }) // 飛機耳
    c.blob([[-27, 3], [-22, -13], [-9, -21], [9, -21], [22, -13], [27, 3], [22, 17], [10, 23], [-10, 23], [-22, 17]], GOLD, fur(.64, -.05, -.2, 4, 3, 32))
    for (const x of [-6, 0, 6]) c.line(GOLD[0], [x * .8, -20], [x, -14], [x * .7, -10])
    c.both((m) => { c.line(GOLD[1], m([-25, 2]), m([-20, 4])); c.line(GOLD[1], m([-24, 8]), m([-19, 8])) })
    c.blob([[-12, 9], [0, 5], [12, 9], [11, 19], [0, 23], [-11, 19]], CREAM, .72, true)
    c.both((m, d) => { c.oval(11 * d, -2, 8.4, 8.6, INK); c.oval(11 * d, -2, 7, 7.2, ['#3f7a5c', '#6db08a', '#a8dcb8'], .62); c.oval(11 * d, -2, 3.6, 4.4, INK); c.oval(11 * d - 2.6, -4.6, 1.7, 1.7, SHINE); c.oval(11 * d + 2.4, .6, .8, .8, SHINE) })
    c.sharp([[-3.4, 7], [3.4, 7], [0, 10.6]], ROSE, .62); c.oval(0, 15.4, 3.4, 3.8, INK); c.oval(0, 17, 2, 1.6, ROSE)
    c.both((m) => { for (const [y, e] of [[11, 5], [13, 12], [15, 20]]) c.line('#ffffff', m([9, y]), m([20, y + (e - y) * .3]), m([31, e])) })
  })
  half(false, () => {
    const c = brush(t, 96, 47, -.08), CALICO = ['#3b302b', '#6a584c', '#927d6c', '#b8a28d', '#d9c6b0'], RUST = ['#9a5f34', '#c98c58', '#e6bd8e'], COAL = ['#231c1a', '#3a2f2b', '#594a42'], MUZ = ['#a88f7c', '#cdb7a3', '#eadccc']
    c.blob([[-19, 18], [-24, 34], [-27, 60], [27, 60], [24, 34], [19, 18]], CALICO, fur(.42, 0, -.1, 4, 5, 41))
    c.both((m) => { c.sharp(m([[-24, -4], [-27, -29], [-6, -18]]), CALICO, .5); c.sharp(m([[-20.6, -10], [-23, -22], [-11, -16]]), ['#a07a6c', '#c9a294', '#e4c6ba'], .5) })
    c.blob([[-27, 3], [-22, -13], [-9, -20], [9, -20], [22, -13], [27, 3], [22, 17], [10, 23], [-10, 23], [-22, 17]], CALICO, fur(.56, .03, -.2, 4, 3, 42))
    c.blob([[-3, -20], [3, -20], [4, -8], [2, 4], [-2, 4], [-4, -8]], RUST, .62, true)
    c.both((m) => { c.blob(m([[-6, -20], [-10, -19], [-9, -11], [-6, -7], [-5, -13]]), COAL, .5, true); c.blob(m([[-13, -18], [-17, -15], [-15, -10], [-11, -8]]), COAL, .5, true); for (const y of [2, 8]) c.blob(m([[-27, y], [-19, y + 1], [-18, y + 3], [-27, y + 3]]), COAL, .5, true) })
    c.blob([[-11, 9], [0, 5], [11, 9], [11, 18], [0, 22], [-11, 18]], MUZ, .6, true)
    c.both((m, d) => { // 眼尾往下垂，上眼皮蓋住一半
      c.blob(m([[-18.6, 5], [-15, -3], [-7, -5], [-4, -1], [-6, 4], [-13, 7]]), INK, .5)
      c.blob(m([[-16.6, 4], [-13, -.6], [-7.4, -2.6], [-5.6, 0], [-7.4, 3], [-12.6, 5.2]]), ['#5a6a3f', '#8a9a62', '#b9c692'], .5)
      c.oval(-10 * d, 1.6, 3.2, 3.2, INK); c.oval(-10 * d - 1.4, .2, 1, 1, SHINE)
      c.line(COAL[0], m([-19, 4]), m([-14, -4]), m([-4, -4])); c.line(CALICO[4], m([-17, -5]), m([-11, -9]), m([-5, -9]))
      c.oval(-15 * d, 9.4, 1.4, 2, ['#5aa9dc', '#a5dcf6', '#e6f7ff'], .7) // 眼淚
    })
    c.sharp([[-3.4, 8], [3.4, 8], [0, 11.6]], ['#7d4a3e', '#b8776a', '#dba89c'], .55); c.line('#4a3530', [0, 11], [0, 14]); c.line('#4a3530', [-7, 18], [-3, 13], [0, 14]); c.line('#4a3530', [7, 18], [3, 13], [0, 14])
    c.both((m) => { for (const [y, e] of [[12, 14], [14, 21], [16, 27]]) c.line('#efe6dc', m([9, y]), m([20, y + (e - y) * .3]), m([30, e])) })
  })
})

// 宇宙貓：腦袋放空，飄在銀河前面
picture('cosmic', 128, 96, (x, y) => {
  const px = x - 106, py = y - 22, r = Math.hypot(px, py)
  if (Math.abs(py - px * -.3) < 1.6 - Math.abs(px) / 26 && Math.abs(px) < 20 && (r > 10.5 || py > px * -.3 - .4)) return '#ffe9a8' // 行星的環
  if (r < 10.5) return pick(['#8a3f6b', '#c9688a', '#f0a08a', '#ffd9a0'], .7 - (px + py) / 26 + .25 * Math.sin(py * 1.1), x, y)
  const dx = x - 56, dy = (y - 46) * 1.7, d = Math.hypot(dx, dy), arm = Math.sin(Math.atan2(dy, dx) * 2 + d / 9), h = hash(x, y, 14)
  if (h > .984) return h > .994 ? '#ffffff' : '#bcd4ff'
  return pick(['#0b0a24', '#1c1750', '#3b2a86', '#7a4fc0', '#d58ad8', '#ffe6f4'], .72 - d / 130 + .2 * arm + .25 * (fbm(x / 9, y / 9, 15) - .5), x, y)
}, (t) => {
  const c = brush(t, 56, 42, -.05), PALE = ['#6d6c66', '#9b9a92', '#c6c5bc', '#e4e3db', '#f8f7f1'], GRAY2 = ['#7c7b76', '#9a9992', '#b7b6ae']
  c.blob([[-22, 14], [-33, 30], [-39, 60], [39, 60], [33, 30], [22, 14]], PALE, fur(.62, .12, -.12, 7, 9, 81))
  c.both((m) => { c.sharp(m([[-26, -6], [-29, -28], [-7, -19]]), PALE, .66); c.sharp(m([[-22.6, -10], [-25, -22], [-12, -17]]), ['#a9726c', '#d09a92', '#e9c4bb'], .55) })
  c.blob([[-30, 4], [-24, -13], [-10, -21], [10, -21], [24, -13], [30, 4], [26, 18], [12, 25], [-12, 25], [-26, 18]], PALE, fur(.76, .1, -.14, 6, 6, 82))
  for (const x of [-8, 0, 8]) c.blob([[x - 1.6, -21], [x + 1.6, -21], [x * .8 + 1, -10], [x * .8 - 1, -10]], GRAY2, .5, true)
  c.both((m) => { c.blob(m([[-30, 2], [-22, 4], [-20, 7], [-29, 7]]), GRAY2, .5, true); c.blob(m([[-28, 11], [-20, 11], [-18, 14], [-26, 16]]), GRAY2, .5, true) })
  c.both((m, d) => { c.oval(15 * d, -3, 7, 6.6, INK); c.oval(15 * d, -3, 5.6, 5.3, ['#8a6a2c', '#c9a65a', '#ecd593'], .6); c.oval(15 * d + d * 1.4, -4.2, 3.2, 3.2, INK); c.oval(15 * d + d * 1.4 - 1.4, -5.8, 1.1, 1.1, SHINE) }) // 兩眼各看各的
  c.both((m, d) => c.oval(6 * d, 11, 7, 5.6, PALE, .94))
  c.sharp([[-4.4, 4], [4.4, 4], [2.6, 7], [0, 8.6], [-2.6, 7]], ['#5b3a28', '#8a5c42', '#b48264'], .55)
  c.blob([[0, 9], [4, 13], [5, 18], [0, 20], [-5, 18], [-4, 13]], ['#2a130e', '#4a2218', '#6b3526'], .5, true); c.oval(0, 17.4, 2.8, 1.6, ROSE, .5)
  c.both((m) => { for (const [y, e] of [[9, 4], [11, 12], [13, 21]]) c.line('#ffffff', m([10, y]), m([22, y + (e - y) * .3]), m([35, e])) })
})

// 尖叫貓：歪著頭放聲大叫，全身都在晃
picture('scream', 128, 96, (x, y) => {
  const d = Math.hypot(x - 64, y - 52), a = Math.atan2(y - 52, x - 64), k = noise(a * 22 + 100, 1, 16)
  return d > 38 + k * 26 && noise(a * 40 + 200, 2, 17) > .46 ? pick(['#7a1420', '#a81e2c'], .5, x, y) : pick(['#f05a3c', '#f98a4e', '#ffc06a'], 1.1 - d / 74, x, y)
}, (t) => {
  const HEAD = [[-34, 4], [-28, -15], [-12, -25], [12, -25], [28, -15], [34, 4], [30, 24], [16, 36], [-16, 36], [-30, 24]], GINGER = ['#8a4f24', '#c07a3c', '#e0a262', '#f3cd9c'], WHITE2 = ['#b3a8b0', '#d8d0d4', '#f3efee', '#ffffff']
  for (const [dx, dy, v] of [[-9, -5, .15], [9, 5, .15], [-5, -3, .45], [5, 3, .45]]) brush(t, 64 + dx, 48 + dy, .26).blob(HEAD, ['#e8a07a', '#f3c4a6', '#fbe3d2'], v) // 晃動的殘影
  const c = brush(t, 64, 48, .26)
  c.both((m) => { c.sharp(m([[-31, -6], [-36, -36], [-9, -23]]), GINGER, .55); c.sharp(m([[-27, -12], [-31, -28], [-15, -21]]), ['#a86a5a', '#d29a88', '#ecc3b4'], .5) })
  c.blob(HEAD, WHITE2, fur(.86, .06, -.1, 9, 9, 91))
  c.both((m) => c.blob(m([[-5, -26], [-22, -23], [-35, -8], [-36, 10], [-29, 11], [-24, 2], [-14, -2], [-7, -10]]), GINGER, fur(.55, 0, -.2, 4, 3, 92), true)) // 兩邊橘色，中間一道白
  c.both((m, d) => { c.blob(m([[-22, -6], [-15, -10], [-8, -5], [-9, 2], [-16, 3], [-22, 0]]), INK, .5); c.oval(-15 * d, -3.6, 4.6, 4, ['#15302a', '#2c5a4c', '#4f8a74'], .5); c.oval(-15 * d, -3.6, 2.6, 3, INK); for (const k of [0, 1]) c.line('#ffffff', [-15 * d - 4, -6.6 + k], [-15 * d + 3, -2.6 + k]); c.line(INK[0], m([-24, -11]), m([-15, -15]), m([-7, -9])) }) // 反光晃成一條
  c.sharp([[-5, 2], [5, 2], [3, 5], [0, 7], [-3, 5]], ['#b04a38', '#d9745a', '#f0a48c'], .6)
  c.blob([[-12, 10], [0, 7], [12, 10], [16, 22], [10, 33], [-10, 33], [-16, 22]], ['#a45a5e', '#d88f90', '#f0bcb8'], .55, true)
  c.blob([[-9.6, 12], [0, 9.4], [9.6, 12], [13, 22], [8, 30.6], [-8, 30.6], [-13, 22]], ['#1c0709', '#3a1013', '#5e1c22'], .4, true)
  c.blob([[-8, 24], [0, 20], [8, 24], [7, 30], [0, 31.4], [-7, 30]], ['#b4525c', '#e07d86', '#f5adb0'], .6, true); c.line('#b4525c', [0, 22], [0, 30])
  c.both((m) => { c.sharp(m([[-8, 11.6], [-4, 10.6], [-6, 17]]), SHINE); c.sharp(m([[-8, 30], [-5, 31], [-7, 26.6]]), SHINE) })
  c.both((m) => { for (const [y, e] of [[6, -2], [9, 9], [12, 20]]) c.line('#ffffff', m([17, y]), m([30, y + (e - y) * .3]), m([46, e])) })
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
