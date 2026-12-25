// 畫猴子、娃娃、飼育員和猿山。參考市川市動植物園的照片，每一格都是程式畫的
// 用法：node tools/zoo.mjs，會寫出 public/wallpaper/{zoo,mountain}.png 和 app/data/zoo.json
import { writeFileSync } from 'node:fs'
import { K, fbm, hash, noise, pick, png, rig } from './pixel.mjs'

const out = new URL('../public/wallpaper/', import.meta.url)
const S = 44, G = 41 // 一格的大小、腳底的位置
const DARK = '#17110d'

// 顏色都是 [暗, 中, 亮]
const FUR = {
  a: { fur: ['#735a41', '#9c8060', '#c2a67f'], far: ['#5c4733', '#7b634a', '#8d7355'], face: ['#b0483f', '#d86a5c', '#ee9484'], belly: ['#a88f70', '#c9b18e', '#dfcbaa'] },
  b: { fur: ['#6d6459', '#948a7c', '#bcb2a2'], far: ['#554e45', '#746b60', '#857b6e'], face: ['#a83f3c', '#cf5c55', '#e88579'], belly: ['#a39a8b', '#c4bbab', '#dcd4c6'] },
}
const PUNCH = { fur: ['#40342a', '#5e4e3e', '#80705a'], far: ['#33291f', '#4a3c2f', '#584839'], face: ['#cf8478', '#eda99b', '#f9cdbf'], belly: ['#9a8a72', '#c4b496', '#ddd0b5'] }
const DOLL = { fur: ['#a8380f', '#de5a1c', '#f5853c'], face: ['#c99c6c', '#e9c897', '#f6dfb8'] }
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

// 娃娃：橘色長毛的紅毛猩猩
const shag = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const v = at(x, y); if (DOLL.fur.includes(v) && hash(x, y, 5) > .72) set(x, y, DOLL.fur[hash(x, y, 6) > .5 ? 0 : 2]) } }
const dollFace = (x, y) => {
  ell(x, y, 4.6, 4.4, DOLL.fur, { edge: DOLL.fur[0] }); shag(x - 5, y - 5, x + 5, y + 5)
  ell(x + .4, y + .6, 3.2, 3, DOLL.face)
  for (const i of [-1, 2]) { set(x + i, y - .6, '#ffffff'); set(x + i, y + .4, DARK) }
  set(x, y + 2, DOLL.face[0]); set(x + 1, y + 2, DOLL.face[0])
}
frame('dollsit', () => {
  limb([[17, 30], [12, 35], [13, G - 1]], 1.8, DOLL.fur); limb([[23, 30], [28, 35], [27, G - 1]], 1.8, DOLL.fur)
  ell(20, 34, 5, 6, DOLL.fur); shag(10, 26, 30, G)
  ell(16, G - 1.6, 2, 1.5, DOLL.face); ell(24, G - 1.6, 2, 1.5, DOLL.face)
  dollFace(20, 26.5)
})
frame('dolllie', () => {
  limb([[14, 37], [7, G - 1.4]], 1.8, DOLL.fur); limb([[22, 37], [27, 33]], 1.7, DOLL.fur)
  ell(18, 37, 6.4, 3.6, DOLL.fur); shag(5, 30, 32, G)
  ell(7, G - 1.6, 1.5, 1.5, DOLL.face)
  dollFace(27, 35.6)
})

// パンチ：毛色深、臉粉紅，頭大身體小
const P = PUNCH
const side = (x, y, look) => { head(P, x, y, 5, look); for (const [i, j] of [[-2, -5], [0, -5], [2, -5]]) set(x + i, y + j, P.fur[1]) }
const front = (x, y, look = 'open') => { // 正面的臉
  ell(x, y, 5.4, 5.1, P.fur, { edge: P.fur[0] })
  for (const i of [-1, 1]) set(x + i * 5.4, y + 1, P.face[1])
  ell(x, y + 1.2, 3.4, 3.5, P.face)
  set(x, y - 2, P.fur[1]); set(x - 1, y - 2, P.fur[1]); set(x + 1, y - 2, P.fur[1])
  for (const i of [-2, 2]) if (look === 'open') { set(x + i, y, DARK); set(x + i, y + 1, DARK) } else { set(x + i, y + 1, P.face[0]); set(x + i - Math.sign(i), y + 1, P.face[0]) }
  set(x, y + 2, P.face[0]); set(x - 1, y + 4, P.face[0]); set(x, y + 4, P.face[0]); set(x + 1, y + 4, P.face[0])
}
const RUN = 6
for (const drag of [0, 1]) for (let i = 0; i < RUN; i++) frame(drag ? 'pdrag' : 'prun', () => {
  const s = wave(i, RUN), hop = Math.max(0, wave(i, RUN, .25)) * 1.6
  const leg = (x, k, mat) => limb([[x, 34 - hop], [x + k * 2.6, G - 3.4 - hop * .5], [x + k * 5, G - 1.1 - (Math.abs(k) < .4 ? 1.6 : 0)]], 1.5, mat, { r2: 1.2, edge: P.fur[0] })
  if (drag) { // 一手拖著娃娃
    limb([[9, G - 2.2], [3, G - 1.4]], 1.4, DOLL.fur); ell(8, G - 3 + s * .4, 4, 2.6, DOLL.fur); shag(1, 30, 14, G)
    ell(3.4, G - 3.2 + s * .4, 2.8, 2.8, DOLL.fur, { edge: DOLL.fur[0] }); ell(3, G - 3 + s * .4, 1.8, 1.8, DOLL.face); set(3, G - 4, DARK)
  }
  leg(17, -s, P.far); leg(25, s, P.far)
  limb([[15, 32 - hop], [12.5, 30.5 - hop]], 1.1, P.fur)
  ell(21, 32.4 - hop, 6.6, 4.2, P.fur, { rot: -s * .1 })
  ell(21, 34.6 - hop, 4, 1.4, P.belly)
  if (drag) limb([[23, 33 - hop], [18, 36], [12, G - 3]], 1.3, P.fur, { edge: P.fur[0] }); else leg(24, -s, P.fur)
  leg(18, s, P.fur)
  side(29, 28 - hop, 'open')
})
const lap = () => {
  ell(20, 34.6, 5.4, 6.2, P.fur)
  ell(20, 35, 3.2, 4.6, P.belly)
}
for (const look of ['open', 'shut']) frame('phug', () => { // 坐著抱娃娃，看著你
  lap()
  ell(15, G - 2, 2.6, 1.7, P.fur); ell(25, G - 2, 2.6, 1.7, P.fur)
  ell(22, 36, 4.4, 4.4, DOLL.fur, { edge: DOLL.fur[0] }); shag(16, 28, 32, G)
  limb([[25, 36], [29, G - 2]], 1.5, DOLL.fur)
  ell(24.6, 32.6, 3.7, 3.5, DOLL.fur, { edge: DOLL.fur[0] }); ell(25, 33.2, 2.5, 2.3, DOLL.face); set(24, 33, DARK); set(26, 33, DARK)
  front(18.5, 25.4, look)
  limb([[15.4, 32], [17, 36.4], [23, 37]], 1.5, P.fur, { edge: P.fur[0] }); hand(23.4, 37, P)
})
for (const look of ['open', 'shut']) frame('psit', () => {
  lap(); ell(15, G - 2, 2.6, 1.7, P.fur, { edge: P.fur[0] }); ell(25, G - 2, 2.6, 1.7, P.fur, { edge: P.fur[0] })
  limb([[16, 32], [15.4, 37]], 1.5, P.fur, { edge: P.fur[0] }); limb([[24, 32], [24.6, 37]], 1.5, P.fur, { edge: P.fur[0] })
  front(20, 25.4, look)
})
frame('pjump', () => {
  limb([[17, 34], [11, 37], [7, 36]], 1.6, P.far, { r2: 1.2 }); limb([[25, 31], [31, 29], [35, 25]], 1.4, P.far)
  ell(21, 32, 7, 4, P.fur, { rot: -.35 }); ell(22, 34, 4, 1.4, P.belly, { rot: -.35 })
  limb([[17, 35], [12, 39], [8, 40]], 1.6, P.fur, { r2: 1.2, edge: P.fur[0] }); limb([[25, 32], [31, 31], [36, 29]], 1.4, P.fur, { edge: P.fur[0] })
  side(28.6, 26, 'open')
})
frame('phang', () => { // 兩手抓著鐵鍊，手在格子最上面
  limb([[17, 14], [19, 8], [20, 3]], 1.4, P.far); limb([[17, 30], [15, 35], [18, 37]], 1.5, P.far)
  ell(20, 25, 4.8, 6.4, P.fur); ell(21.6, 26, 2.4, 4.4, P.belly)
  side(21, 15, 'open')
  limb([[23, 21], [26, 12], [22, 4]], 1.4, P.fur, { edge: P.fur[0] }); hand(21, 3, P)
  limb([[21, 30], [24, 34], [22, 38]], 1.6, P.fur, { edge: P.fur[0] })
})
for (const b of [0, 1]) frame('pcling', () => { // 抱住飼育員的腳，腳在右邊
  limb([[20, 36], [25, 38]], 1.6, P.far); limb([[21, 30], [27, 29]], 1.4, P.far)
  ell(18.6, 33, 4.8, 6, P.fur, { rot: .1 })
  side(21, 24.4 + b * .5, b ? 'shut' : 'open')
  limb([[19, 31], [23, 33.4], [28, 32]], 1.5, P.fur, { edge: P.fur[0] }); hand(28.4, 32, P)
  limb([[18, 37], [23, 36.6], [27, G - 2]], 1.7, P.fur, { edge: P.fur[0] }); hand(27.6, G - 2, P)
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
const HOLE = [72, 45, 14, 14]
const mountain = (x, y) => {
  let rock
  for (const [i, [l, r, t]] of LUMPS.entries()) {
    const w = (r - l) / 2, m = (l + r) / 2, d = (y - t) / (FLOOR - t) // 越往下越寬
    const half = w * (.86 + .3 * d) + 5 * (noise(y / 5, i * 7, 90) - .5) * (y > t + 3 ? 1 : 0)
    const round = Math.max(0, Math.abs(x - m) - w * .66) * .7
    if (y >= t + round + 1.2 * noise(x / 3, i, 91) && Math.abs(x - m) <= half) rock = { u: (x - m) / half, d: y - t - round, i }
  }
  const [hx, hy, hw, hh] = HOLE
  if (x >= hx - 2 && x < hx + hw + 2 && y >= hy - 2 && y < hy + hh) {
    if (x >= hx && x < hx + hw && y >= hy) return y < hy + 3 ? '#0f0b09' : '#1b1410'
    return y < hy ? '#b9b4a8' : x < hx ? '#a09a8d' : '#7f796d'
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
