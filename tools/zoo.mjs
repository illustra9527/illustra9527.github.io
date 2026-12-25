// 畫猴子、娃娃、飼育員和猿山。參考市川市動植物園的照片，每一格都是程式畫的
// 用法：node tools/zoo.mjs，會寫出 app/assets/wallpaper/{zoo,mountain}.png 和 app/data/zoo.json
import { writeFileSync } from 'node:fs'
import { K, fbm, hash, noise, pick, png, rig } from './pixel.mjs'

const out = new URL('../app/assets/wallpaper/', import.meta.url)
const S = 44, G = 41 // 一格的大小、腳底的位置
const DARK = '#17110d'

// 顏色都是 [暗, 中, 亮]
const FUR = {
  a: { fur: ['#735a41', '#9c8060', '#c2a67f'], far: ['#5c4733', '#7b634a', '#8d7355'], face: ['#b0483f', '#d86a5c', '#ee9484'], belly: ['#a88f70', '#c9b18e', '#dfcbaa'] },
  b: { fur: ['#6d6459', '#948a7c', '#bcb2a2'], far: ['#554e45', '#746b60', '#857b6e'], face: ['#a83f3c', '#cf5c55', '#e88579'], belly: ['#a39a8b', '#c4bbab', '#dcd4c6'] },
}
const PUNCH = { fur: ['#40342a', '#5e4e3e', '#80705a'], far: ['#33291f', '#4a3c2f', '#584839'], face: ['#cf8478', '#eda99b', '#f9cdbf'], belly: ['#9a8a72', '#c4b496', '#ddd0b5'] }
const DOLL = { fur: ['#94380f', '#cc5a22', '#ea8443'], face: ['#cdb48c', '#efe0c0', '#fbf3df'], skin: ['#a9563f', '#d4806a', '#eda893'] }
const MAN = { coat: ['#15161c', '#25272f', '#434754'], jean: ['#5e97c4', '#86bfe6', '#b4dcf5'], boot: ['#0d0e11', '#1d1f25', '#3f434d'], skin: ['#cf9270', '#efb893', '#f9d3b4'], glove: ['#b9c0c6', '#e6ebee', '#ffffff'], bowl: ['#4f9cc0', '#7fcbe6', '#b8e7f6'] }

const { sheet, at, set, ell, limb, frame } = rig(S)
const wave = (i, n, o = 0) => Math.sin((i / n + o) * Math.PI * 2)

// 側面的頭，面向右。look：open 睜眼、shut 閉眼
const head = (m, x, y, r, look = 'open') => {
  ell(x, y, r, r * .98, m.fur, { edge: m.fur[0] })
  ell(x + r * .5, y + r * .22, r * .58, r * .62, m.face)
  ell(x + r * .78, y + r * .5, r * .36, r * .3, m.face)
  set(x - r * .35, y + r * .1, m.face[0]); set(x - r * .35, y + r * .1 - 1, m.face[1])
  if (look === 'open') { set(x + r * .5, y - .4, DARK); set(x + r * .5, y + .6, DARK) } else { set(x + r * .4, y + .4, m.face[0]); set(x + r * .4 + 1, y + .4, m.face[0]) }
  set(x + r * .95, y + r * .72, m.face[0])
}
const hand = (x, y, m) => ell(x, y, 1.2, 1.2, m.face)

// 大猴子
const WALK = 6
const adult = (id, m) => {
  for (let i = 0; i < WALK; i++) frame(`${id}walk`, () => {
    const leg = (x, top, o, mat) => { const s = wave(i, WALK, o), up = Math.max(0, wave(i, WALK, o + .25)) * 2.4; limb([[x, top], [x + s * 2 - .6, G - 6], [x + s * 4.2, G - 1.2 - up]], 2, mat, { r2: 1.4, edge: m.fur[0] }) }
    const b = Math.abs(wave(i, WALK)) * .8
    leg(14, 29, .5, m.far); leg(26, 29, 0, m.far)
    limb([[10, 26 - b], [7, 23 - b]], 1.3, m.fur)
    ell(19, 26.5 - b, 10, 5.4, m.fur, { rot: -.06 })
    ell(19, 29 - b, 7, 2, m.belly)
    ell(10, 27 - b, 1.7, 2, m.face)
    leg(13, 28, 0, m.fur); leg(27, 28, .5, m.fur)
    head(m, 31, 21.5 - b, 5.2)
  })
  const sit = (x = 0) => {
    ell(18 + x, 30, 7, 9.6, m.fur, { rot: .16 })
    ell(21.5 + x, 31, 3, 6, m.belly, { rot: .16 })
    limb([[15 + x, 36.5], [22 + x, 33.5], [23 + x, G - 1.4]], 2.7, m.fur, { r2: 1.7, edge: m.fur[0] })
    limb([[22 + x, G - 1.4], [26 + x, G - 1.2]], 1.2, m.face)
  }
  const arm = pts => { limb(pts, 1.9, m.fur, { r2: 1.6, edge: m.fur[0] }); hand(...pts.at(-1), m) }
  frame(`${id}sit`, () => { sit(); head(m, 20.5, 16.5, 5.6); arm([[19, 24], [23, 29], [25, 33]]) })
  frame(`${id}sit`, () => { sit(); head(m, 20.5, 16.8, 5.6, 'shut'); arm([[19, 24], [23, 29], [25, 33]]) })
  for (const up of [0, 1]) frame(`${id}eat`, () => {
    sit(); head(m, 20.5, 16.5 + up * .6, 5.6)
    if (up) { arm([[19, 24], [25, 26], [26.5, 21]]); set(27, 19, '#f7d9a0'); set(26, 19, '#d8452f') } else { arm([[19, 24], [24, 30], [27, 34]]); set(28, 35, '#d8452f'); set(28, 34, '#f7d9a0') }
  })
  for (let i = 0; i < 4; i++) frame(`${id}groom`, () => { // 幫別的猴子理毛：兩隻手輪流撥
    const s = wave(i, 4)
    limb([[20, 25], [26, 28], [31, 30 - s * 2]], 1.8, m.far); hand(31, 30 - s * 2, m)
    sit(); head(m, 21.5, 17.6, 5.6)
    arm([[19, 25], [25, 29], [31, 32 + s * 2]])
  })
  for (const b of [0, 1]) frame(`${id}lie`, () => { // 趴著，頭枕在手上
    limb([[28, 37], [35, G - 1.4]], 1.7, m.far)
    limb([[9, 36], [6, G - 1.6]], 1.3, m.fur)
    ell(19, 35.6 - b * .7, 11, 5 + b * .7, m.fur)
    ell(8.6, 36, 1.8, 2, m.face)
    limb([[13, 37], [18, G - 1.6], [12, G - 1.4]], 2.4, m.fur, { r2: 1.5, edge: m.fur[0] })
    limb([[26, 37], [30, G - 1.4], [36, G - 1.4]], 1.8, m.fur, { edge: m.fur[0] })
    hand(36.6, G - 1.4, m)
    head(m, 31, 32.6, 5.2, 'shut')
  })
  for (const b of [0, 1]) frame(`${id}back`, () => { // 四腳朝天曬太陽
    limb([[14, 34], [10, 28], [13 + b, 24]], 1.8, m.far); hand(13 + b, 23.4, m)
    ell(21, 36, 11, 4.8, m.fur)
    ell(21, 34, 8, 2.6, m.belly)
    limb([[13, 35], [16, 28], [20 - b, 27]], 2.2, m.fur, { r2: 1.6, edge: m.fur[0] }); hand(20 - b, 26.4, m)
    limb([[27, 35], [24, 31], [20, 32]], 1.8, m.fur, { edge: m.fur[0] })
    ell(33.6, 35.6, 5.2, 5, m.fur, { edge: m.fur[0] })
    ell(33.8, 33.4, 3, 2.8, m.face); set(32, 33, m.face[0]); set(33, 33, m.face[0]); set(35, 33, m.face[0]); set(36, 33, m.face[0]); set(34, 31, m.face[0])
  })
}
adult('a', FUR.a)
adult('b', FUR.b)

// 娃娃：橘色長毛的紅毛猩猩，米白色的大嘴巴，手腳是粉橘色
const shag = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const v = at(x, y); if (DOLL.fur.includes(v) && hash(x, y, 5) > .72) set(x, y, DOLL.fur[hash(x, y, 6) > .5 ? 0 : 2]) } }
const paw = (x, y, rx = 1.9, ry = 1.5) => ell(x, y, rx, ry, DOLL.skin)
const dollFace = (x, y) => {
  ell(x, y, 4.6, 4.4, DOLL.fur, { edge: DOLL.fur[0] }); shag(x - 5, y - 5, x + 5, y + 5)
  for (const i of [-2, 2]) { ell(x + i, y - .8, 1.3, 1.3, ['#ffffff', '#ffffff', '#ffffff']); set(x + i, y - .8, DARK) }
  ell(x, y + 2, 2.6, 1.9, DOLL.face); set(x, y + 2.6, DOLL.face[0]); set(x + 1, y + 2.6, DOLL.face[0])
}
frame('dollsit', () => {
  limb([[17, 30], [12, 35], [13, G - 1]], 1.8, DOLL.fur); limb([[23, 30], [28, 35], [27, G - 1]], 1.8, DOLL.fur)
  ell(20, 34, 5, 6, DOLL.fur); shag(10, 26, 30, G)
  paw(12.6, G - 2, 1.5, 1.6); paw(27.4, G - 2, 1.5, 1.6); paw(17, G - 1.6); paw(23, G - 1.6)
  dollFace(20, 26.5)
})
frame('dolllie', () => {
  limb([[14, 37], [7, G - 1.4]], 1.8, DOLL.fur); limb([[22, 37], [27, 33]], 1.7, DOLL.fur)
  ell(18, 37, 6.4, 3.6, DOLL.fur); shag(5, 30, 32, G)
  paw(6.4, G - 1.6)
  dollFace(27, 35.6)
})
frame('dolllean', () => { // 坐在水泥塊右邊，歪著頭看裡面的パンチ
  limb([[25, 31], [29, 35], [29.4, G - 3]], 1.8, DOLL.fur); paw(29.4, G - 2, 1.5, 1.6)
  ell(24, 34, 5.2, 6, DOLL.fur); shag(15, 26, 32, G)
  limb([[24, 38], [18, 38.4], [13, G - 2.4]], 1.8, DOLL.fur, { edge: DOLL.fur[0] }); paw(11.4, G - 1.5, 2.2, 1.3)
  ell(21, 25.4, 4.8, 4.8, DOLL.fur, { edge: DOLL.fur[0] }); shag(14, 19, 27, 38)
  ell(18, 24, 1.4, 1.5, ['#ffffff', '#ffffff', '#ffffff']); set(17.6, 24, DARK); set(17.6, 25, DARK)
  ell(17, 28, 2.8, 2.2, DOLL.face); set(16, 28.6, DOLL.face[0]); set(17, 28.6, DOLL.face[0]); set(18, 28, DOLL.face[0])
  limb([[22, 31], [19, 34], [17.6, 36]], 1.7, DOLL.fur, { edge: DOLL.fur[0] }); paw(17.2, 37, 1.5, 1.6)
})

// 樹枝：幾片葉子還在上面
const BARK = ['#4c3320', '#77543a', '#a37c55'], LEAF = ['#3c6f28', '#5f9c3a', '#93c95c']
const branch = (x0, y0, x1, y1, twigs = [[.5, 4], [.72, -4], [.84, 4]]) => {
  const p = (k, d = 0) => { const l = Math.hypot(x1 - x0, y1 - y0); return [x0 + (x1 - x0) * k + (y1 - y0) / l * d, y0 + (y1 - y0) * k - (x1 - x0) / l * d] }
  limb([p(0), p(.45, -.6), p(1)], 1.1, BARK, { r2: .8 })
  for (const [k, d] of twigs) { limb([p(k), p(k + .13, d)], .6, BARK); ell(...p(k + .18, d * 1.25), 1.8, 1.3, LEAF) }
  ell(...p(1.03), 1.9, 1.4, LEAF)
}
frame('branch', () => branch(7, G - 1.6, 35, G - 3, [[.4, 4], [.62, 5], [.84, 4]])) // 放在地上
for (const d of [0, 1]) frame('branchdrag', () => branch(36, 35, 7, G - 2 - d * .8, [[.45, -4 - d * .6], [.66, -5 + d * .6], [.86, -4 - d * .6]])) // 被拖著走，葉子那頭刮著地

// パンチ：毛色深、臉粉紅，頭大身體小
const P = PUNCH
const side = (x, y, look) => { head(P, x, y, 4, look); for (const i of [-1, 1]) set(x + i, y - 4.4, P.fur[1]) }
const front = (x, y, look = 'open') => { // 正面的臉
  ell(x, y, 4.4, 4.2, P.fur, { edge: P.fur[0] })
  for (const i of [-1, 1]) set(x + i * 4.4, y + 1, P.face[1])
  ell(x, y + 1, 2.7, 2.8, P.face)
  set(x, y - 2, P.fur[1])
  for (const i of [-1, 1]) if (look === 'open') { set(x + i * 1.6, y, DARK); set(x + i * 1.6, y + 1, DARK) } else set(x + i * 1.6, y + 1, P.face[0])
  set(x, y + 3, P.face[0])
}
const foot = (x, y) => ell(x, y, 1.7, .9, P.face)
const RUN = 6
for (let i = 0; i < RUN; i++) frame('prun', () => { // 沒拿東西時四隻腳跑
  const s = wave(i, RUN), hop = Math.max(0, wave(i, RUN, .25)) * 1.4
  const leg = (x, k, mat) => limb([[x, 35 - hop], [x + k * 2, G - 2.8 - hop * .5], [x + k * 4, G - 1]], 1.3, mat, { r2: 1, edge: P.fur[0] })
  leg(18.6, -s, P.far); leg(24.6, s, P.far)
  limb([[17, 33.4 - hop], [15, 32 - hop]], .9, P.fur)
  ell(21.6, 34 - hop, 5.2, 3.3, P.fur, { rot: -s * .1 }); ell(21.6, 35.8 - hop, 3, 1.1, P.belly)
  leg(24, -s, P.fur); leg(19.4, s, P.fur)
  side(27.6, 30.4 - hop, 'open')
})
// 用兩隻腳站著走。back 先畫在身後的東西，hold 畫身體前面的東西和手
const upright = (i, back, hold) => {
  const s = wave(i, RUN), b = Math.abs(s) * .7
  const leg = (k, mat) => { const f = [23.4 + k * 3.6, G - 1.2 - Math.max(0, .5 - Math.abs(k)) * 1.6]; limb([[23, 35 - b], [23.8 + k * 1.8, 37.4], f], 1.6, mat, { r2: 1.2, edge: P.fur[0] }); foot(f[0] + 1, f[1] + .5) }
  back(b, s)
  leg(-s, P.far)
  limb([[24.6, 30.6 - b], [27, 33 - b], [28 + s * 1.4, 35.4 - b]], 1.1, P.far); ell(28 + s * 1.4, 35.6 - b, 1, 1, P.face)
  ell(23.4, 32.6 - b, 3.6, 4.4, P.fur, { rot: .18 }); ell(25.2, 32.8 - b, 1.7, 3, P.belly, { rot: .18 })
  leg(s, P.fur)
  side(25.2, 26.2 - b, 'open')
  hold(b, s)
}
for (let i = 0; i < RUN; i++) frame('pdrag', () => upright(i, (b, s) => { // 夾著娃娃的一隻手，拖著走
  limb([[8, 37.4], [2.6, G - 1.6]], 1.7, DOLL.fur); limb([[9, 38], [6, G - 1.2]], 1.6, DOLL.fur)
  ell(11.6, 36.6 + s * .3, 5.6, 3.6, DOLL.fur, { rot: -.4 }); ell(17, 36.6 + s * .3, 3.2, 3, DOLL.fur); shag(0, 28, 21, G)
  paw(1.9, G - 1.5, 1.9, 1.3); paw(6, G - 1, 1.6, 1)
  ell(18, 38.4 + s * .3, 2, 1.7, DOLL.face); set(17, 35.6, '#ffffff'); set(18, 35.6, DARK)
}, (b) => {
  limb([[15.6, 35], [20, 32.6 - b], [27.4, 32.4 - b]], 1.4, DOLL.fur); shag(15, 29, 28, 37); ell(29, 32.4 - b, 1.9, 1.3, DOLL.skin)
  limb([[22.4, 29.8 - b], [19.8, 32.4 - b], [22, 34.2 - b]], 1.3, P.fur, { edge: P.fur[0] }); ell(22.6, 34.2 - b, 1, 1, P.face)
}))
for (let i = 0; i < RUN; i++) frame('pbranch', () => upright(i, () => {}, (b, s) => { // 扛著一根比自己還長的樹枝
  branch(34, 34.6 - b + s * .4, 7, 20.4 - b - s * .6)
  limb([[22.4, 29.8 - b], [25, 33 - b], [28.4, 31.4 - b]], 1.3, P.fur, { edge: P.fur[0] }); ell(28.8, 31.2 - b, 1.1, 1.1, P.face)
}))
for (let i = 0; i < RUN; i++) frame('pbdrag', () => upright(i, () => {}, (b) => { // 一隻手拉著樹枝，拖在身後。樹枝是另一格 branchdrag
  limb([[22.2, 30 - b], [19.6, 32.6 - b * .5], [18, 35]], 1.3, P.fur, { edge: P.fur[0] }); ell(17.8, 35.2, 1.2, 1.2, P.face)
}))
const lap = () => { ell(20, 35.8, 4.4, 5, P.fur); ell(20, 36, 2.6, 3.7, P.belly) }
const feet = (x = 20) => { for (const d of [-4, 4]) { ell(x + d, G - 1.8, 2, 1.4, P.fur, { edge: P.fur[0] }); foot(x + d * 1.3, G - 1.2) } }
for (const look of ['open', 'shut']) frame('phug', () => { // 坐著抱娃娃，看著你
  lap(); feet()
  ell(22, 37, 3.9, 3.8, DOLL.fur, { edge: DOLL.fur[0] }); limb([[25, 37], [28.6, G - 2]], 1.4, DOLL.fur); shag(16, 30, 31, G); paw(29, G - 1.6, 1.4, 1.3)
  ell(24.4, 33.6, 3.4, 3.2, DOLL.fur, { edge: DOLL.fur[0] }); set(23, 33, '#ffffff'); set(26, 33, '#ffffff'); set(23, 33.8, DARK); set(26, 33.8, DARK); ell(24.6, 35.4, 1.8, 1.2, DOLL.face)
  front(18.8, 28.2, look)
  limb([[16.4, 33.6], [17.6, 37], [22, 37.8]], 1.3, P.fur, { edge: P.fur[0] }); hand(22.6, 37.8, P)
})
for (const look of ['open', 'shut']) frame('psit', () => {
  lap(); feet()
  limb([[17, 33.4], [16.4, 37.6]], 1.3, P.fur, { edge: P.fur[0] }); limb([[23, 33.4], [23.6, 37.6]], 1.3, P.fur, { edge: P.fur[0] })
  front(20, 28.2, look)
})
for (const b of [0, 1]) frame('pnap', () => { // 趴在娃娃身上睡著了
  limb([[10, 36], [6.4, G - 2]], 1.8, DOLL.fur)
  ell(18, 36.6, 10.4, 4.2, DOLL.fur); ell(29.6, 36, 5, 4.6, DOLL.fur); shag(2, 28, 36, G)
  paw(5.6, G - 1.5); limb([[30, 37], [34, G - 2]], 1.6, DOLL.fur); paw(36, G - 1.6, 2.2, 1.3)
  ell(31.6, 38.2, 2.6, 1.9, DOLL.face); set(33, 34.8, '#ffffff'); set(34, 34.8, DARK)
  ell(17, 34.6 - b * .5, 5.4, 4.6 + b * .5, P.fur, { rot: -.35, edge: P.fur[0] })
  limb([[14.6, 37], [19, G - 2.6], [15, G - 1.4]], 1.7, P.fur, { r2: 1.3, edge: P.fur[0] }); foot(19.6, G - 1.2)
  side(24, 31 - b * .4, 'shut')
  limb([[19.6, 34], [23.6, 37], [28, 36]], 1.3, P.fur, { edge: P.fur[0] }); hand(28.6, 35.8, P)
})
for (const look of ['open', 'shut']) frame('pnook', () => { // 坐在方洞口，娃娃的兩隻手垂到外面
  ell(17, 31.4, 3.9, 4.8, P.fur); ell(17.4, 31.8, 2.3, 3.6, P.belly)
  foot(14.6, 36.4)
  front(17, 24.4, look)
  ell(28, 32.4, 6.6, 4.4, DOLL.fur, { rot: -.2, edge: DOLL.fur[0] })
  limb([[25, 32], [21.6, 35], [21, 38]], 1.9, DOLL.fur, { r2: 1.5 }); limb([[28, 33.4], [25.6, 36], [25.6, 38]], 1.9, DOLL.fur, { r2: 1.5, edge: DOLL.fur[0] }); shag(17, 26, 36, G)
  paw(20.8, 39.4, 1.4, 1.7); paw(25.8, 39.4, 1.4, 1.7)
  limb([[18.6, 30], [21, 31.8], [23.6, 30.6]], 1.2, P.fur, { edge: P.fur[0] }); hand(24, 30.4, P)
})
frame('pjump', () => {
  limb([[18, 35.4], [13, 38], [10, 37]], 1.3, P.far, { r2: 1 }); limb([[24, 33], [29, 31], [32, 28]], 1.2, P.far)
  ell(21, 33.6, 5.6, 3.3, P.fur, { rot: -.35 }); ell(22, 35, 3.2, 1.1, P.belly, { rot: -.35 })
  limb([[18, 36], [14, 39.4], [11, 40]], 1.3, P.fur, { r2: 1, edge: P.fur[0] }); limb([[24, 34], [29, 33], [33, 31]], 1.2, P.fur, { edge: P.fur[0] })
  side(27, 28.6, 'open')
})
for (const t of [0, 1]) frame('ppush', () => { // 站著推球
  limb([[21, 35], [20, 38], [19.4, G - 1.2]], 1.6, P.far, { r2: 1.2 }); foot(20.4, G - .9)
  limb([[21.4, 31], [25 + t * 2, 28 - t]], 1.1, P.far)
  ell(20.8 + t * .6, 32.6, 3.6, 4.4, P.fur, { rot: .1 + t * .2 }); ell(22.6 + t * .6, 32.8, 1.7, 3, P.belly, { rot: .1 + t * .2 })
  limb([[21, 35], [23, 38], [22.6, G - 1.2]], 1.6, P.fur, { r2: 1.2, edge: P.fur[0] }); foot(23.6, G - .9)
  side(22 + t, 26.2, 'open')
  limb([[20.6, 30.4], [23 + t * 2, 31 - t], [26 + t * 3.4, 28.4]], 1.3, P.fur, { edge: P.fur[0] }); hand(26.4 + t * 3.4, 28.2, P)
})
// 吊著的橘球，球心在 (22, 36)。騎在上面時抓著鐵鍊，跟著晃的方向前後仰
frame('ball', () => { ell(22, 36, 4.6, 4.6, ['#b9510f', '#f08a1d', '#ffb84d']); set(20, 33.4, '#ffe2a8'); set(21, 33.4, '#ffe2a8') })
for (const k of [-1, 0, 1]) frame('pride', () => {
  limb([[19, 31], [18, 35], [18.6, 39 - k]], 1.4, P.far, { r2: 1.1 })
  ell(22, 36, 4.6, 4.6, ['#b9510f', '#f08a1d', '#ffb84d']); set(25, 34, '#ffe2a8')
  limb([[19.4 + k, 26], [23, 22], [22, 17.4]], 1.1, P.far)
  ell(19.4 + k * .5, 28, 3.6, 4.2, P.fur, { rot: .1 + k * .12, edge: P.fur[0] }); ell(21.2 + k * .5, 28.4, 1.6, 2.8, P.belly)
  limb([[19.4, 31], [24, 32.4], [25 + k, 37]], 1.5, P.fur, { r2: 1.2, edge: P.fur[0] }); foot(25.8 + k, 38)
  side(18.8 + k * 1.4, 21.8, k ? 'open' : 'shut')
  limb([[19.4 + k, 26.4], [24.6, 24], [22.4, 19.6]], 1.2, P.fur, { edge: P.fur[0] }); hand(22, 19, P)
})
for (const b of [0, 1]) frame('pcling', () => { // 抱住飼育員的腳，腳在右邊
  limb([[21, 37], [25, 39]], 1.4, P.far); limb([[22, 32], [27, 31]], 1.2, P.far)
  ell(20.4, 34.8, 4, 4.8, P.fur, { rot: .1 })
  side(22.4, 27.6 + b * .5, b ? 'shut' : 'open')
  limb([[20.6, 33], [24, 35], [28, 33.6]], 1.3, P.fur, { edge: P.fur[0] }); hand(28.4, 33.6, P)
  limb([[20, 38], [24, 37.8], [27, G - 1.6]], 1.4, P.fur, { edge: P.fur[0] }); foot(27.6, G - 1.4)
})

// 水泥塊：中間是空的，パンチ會躲進去，只露出頭
const CEMENT = ['#77787a', '#9a9b9c', '#b9babb', '#d6d6d3']
const quad = (poly, paint) => {
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let inside = false
    poly.forEach(([ax, ay], i) => { const [bx, by] = poly.at(i - 1); if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside })
    if (inside) set(x, y, paint(x, y))
  }
}
const cement = v => (x, y) => pick(CEMENT, v + .5 * (hash(x, y, 60) - .5), x, y, .4)
const boxFront = () => {
  quad([[10.5, 30.5], [27.5, 30.5], [27.5, 40.5], [10.5, 40.5]], cement(.5))
  quad([[27.5, 30.5], [33.5, 23.5], [33.5, 36.5], [27.5, 40.5]], cement(.16))
}
const box = () => {
  quad([[10.5, 30.5], [27.5, 30.5], [33.5, 23.5], [16.5, 23.5]], cement(.95))
  quad([[14.2, 29.5], [25.4, 29.5], [29.6, 24.6], [18.4, 24.6]], (x, y) => (y < 26 ? '#55534f' : '#2c2a29'))
  boxFront()
}
frame('box', box)
for (const [down, look] of [[0, 'open'], [0, 'shut'], [3, 'open'], [6, 'shut']]) frame('pbox', () => { // 探出頭、眨眼、縮到一半、整個躲進去
  box()
  side(22, 25 + down, look)
  for (let y = 30; y < 31; y++) for (let x = 11; x < 28; x++) set(x, y, cement(.95)(x, y))
  boxFront()
})

// 飼育員：黑色連帽外套、水藍色褲子、黑雨鞋、抱著水藍色的盆子
const man = (i, n, toss) => {
  const s = n ? wave(i, n) : .25, b = n ? Math.abs(s) * .8 : 0
  const leg = (k, coat, boot) => {
    const f = [20 + k * 5.4, G - 2.4 - Math.max(0, -Math.abs(k) + .5) * 2], knee = [20.4 + k * 3, 30]
    limb([[20, 23], knee, [(knee[0] + f[0]) / 2, 33.4]], 2.5, coat, { r2: 2.1, edge: MAN.jean[0] })
    limb([[(knee[0] + f[0]) / 2, 34], f], 2, boot, { edge: boot[0] }); limb([[f[0], G - 2], [f[0] + 2.6, G - 1.4]], 1.5, boot)
  }
  leg(-s, [MAN.jean[0], MAN.jean[0], MAN.jean[1]], MAN.boot); leg(s, MAN.jean, MAN.boot)
  limb([[20, 13.6 - b], [19.6, 22 - b]], 4.7, MAN.coat)
  ell(26, 18 - b, 4.4, 2.6, MAN.bowl, { edge: MAN.bowl[0], rot: -.12 }); ell(26, 16.6 - b, 3.4, 1, ['#d8452f', '#f2c14e', '#7fb84a'])
  ell(20.6, 6.4 - b, 4.7, 4.8, MAN.coat, { edge: MAN.coat[0] }); ell(23, 7 - b, 2.4, 3, MAN.skin); set(24, 6 - b, DARK); set(24, 7 - b, DARK)
  const h = toss === 0 ? [23, 15.4] : toss === 1 ? [30, 9] : toss === 2 ? [34, 14] : [24.6, 19.6 - b]
  const e = toss === 1 ? [26, 14] : toss === 2 ? [28, 14] : [18.6, 19.4 - b]
  limb([[18.8, 12.6 - b], e, h], 2, MAN.coat, { r2: 1.7, edge: MAN.coat[2] }); ell(...h, 1.7, 1.6, MAN.glove)
}
for (let i = 0; i < 6; i++) frame('manwalk', () => man(i, 6))
for (const t of [0, 1, 2]) frame('mantoss', () => man(0, 0, t))

// 切塊水果：蘋果、地瓜、紅蘿蔔、高麗菜
const stamp = (rows, x, y, colors) => rows.split('|').forEach((r, j) => [...r].forEach((v, i) => { if (colors[v]) set(x + i, y + j, colors[v]) }))
const FOOD = { r: '#c9352b', w: '#fbeecb', y: '#f3bd45', Y: '#ffdf86', p: '#8c3b63', o: '#ee7f22', O: '#ffb061', g: '#5c9c3a', G: '#c3e58c', b: '#4a2a14' }
for (const rows of ['..rrr.|.rwwwr|rwwbwr|wwwww.', '.pppp.|pyyyyp|pyYyyp|.pppp.', '.ooo..|oOOoo.|oOooo.|.ooo..', '..gg..|gGGGg.|GGgGGg|.gGGg.']) frame('food', () => stamp(rows, 17, G - 4, FOOD))

const names = {}
sheet.forEach(([n], i) => { (names[n] ??= [i, 0])[1]++ })
const cols = 12
writeFileSync(new URL('zoo.png', out), png(cols * S, Math.ceil(sheet.length / cols) * S, (x, y) => sheet[Math.floor(y / S) * cols + Math.floor(x / S)]?.[1][(y % S) * S + x % S]))
writeFileSync(new URL('../app/data/zoo.json', import.meta.url), JSON.stringify({ size: S, ground: G, cols, frames: names }) + '\n')
// 猿山：兩座凹凸不平的岩峰，中間有方形的洞。每塊岩石是 [左, 右, 頂]，後面的先畫
const RW = 152, RH = 66, FLOOR = 62
const ROCK = ['#33291f', '#4a3c2e', '#645341', '#7f6c56', '#9b876d', '#b8a688', '#d2c3a6']
const LUMPS = [[86, 100, 2], [80, 106, 9], [64, 82, 34], [44, 58, 9], [30, 60, 15], [24, 42, 25], [50, 86, 32], [96, 110, 21], [16, 40, 38], [97, 120, 34], [40, 98, 42], [3, 27, 51], [112, 136, 47], [22, 66, 54], [130, 149, 56], [88, 118, 55]]
const HOLE = [69, 41, 21, 16]
const mountain = (x, y) => {
  let rock
  for (const [i, [l, r, t]] of LUMPS.entries()) {
    const w = (r - l) / 2, m = (l + r) / 2, d = (y - t) / (FLOOR - t) // 越往下越寬
    const half = w * (.86 + .3 * d) + 5 * (noise(y / 5, i * 7, 90) - .5) * (y > t + 3 ? 1 : 0)
    const round = Math.max(0, Math.abs(x - m) - w * .66) * .7
    if (y >= t + round + 1.2 * noise(x / 3, i, 91) && Math.abs(x - m) <= half) rock = { u: (x - m) / half, d: y - t - round, i }
  }
  const [hx, hy, hw, hh] = HOLE
  if (x >= hx - 2 && x < hx + hw + 2 && y >= hy - 2 && y <= hy + hh) {
    if (x >= hx && x < hx + hw && y >= hy) return y < hy + 2 ? '#0f0b09' : x < hx + 13 ? '#3d342b' : '#17110e' // 左邊看得到裡面的牆
    return y < hy || y === hy + hh ? '#b9b4a8' : x < hx ? '#a09a8d' : '#7f796d'
  }
  if (!rock || y > FLOOR) return y >= FLOOR - 1 + 2 * Math.abs(x - RW / 2) / RW && y <= FLOOR + 2 && noise(x / 5, y, 95) > .3 && x > 2 && x < RW - 3 ? pick(['#5b4630', '#7a6042', '#937653'], noise(x / 4, y / 2, 96), x, y) : undefined
  let v = .5 - .3 * rock.u - .012 * rock.d + .55 * (fbm(x / 9, y / 4.5, 92 + rock.i) - .5) // 光從左上來
  if (rock.d < 2.4) v += .26 // 平台的上緣
  const crack = noise(x / 11, y / 2.6, 97 + rock.i) // 一層一層的橫紋
  if (Math.abs(crack - .5) < .05) v -= .22
  if (hash(x, y, 98) > .97) v += .14
  return pick(ROCK, v, x, y, .55)
}
const solid = (w, h, at) => (x, y) => at(x, y) ?? ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => x + i >= 0 && x + i < w && y + j >= 0 && y + j < h && at(x + i, y + j)) && y < h - 4 ? K : undefined)
writeFileSync(new URL('mountain.png', out), png(RW, RH, solid(RW, RH, mountain)))

// 鞦韆架：木頭柱子和橫木，鐵鍊由網頁畫，才能跟著晃
const WOOD = ['#5a3d22', '#7d5832', '#a27a4b', '#c49c68']
const swing = (x, y) => {
  if (y >= 3 && y <= 6 && x >= 1 && x <= 42) return pick(WOOD, (y === 3 ? 1 : y === 6 ? .1 : .6) + .3 * (noise(x / 6, y, 50) - .5), x, y, .5)
  for (const px of [5, 35]) if (x >= px && x <= px + 3 && y >= 1 && y <= 48) return pick(WOOD, (x === px ? .95 : x === px + 3 ? .1 : .55) + .4 * (noise(x, y / 6, 51) - .5), x, y, .5)
}
writeFileSync(new URL('swing.png', out), png(44, 50, solid(44, 54, swing)))
console.log('猴子', sheet.length, '格', Object.keys(names).join(' '))
