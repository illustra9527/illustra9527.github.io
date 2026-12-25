// 畫桌布。三張透明疊圖，貓夾在天空和山之間：sky.png、cat.png、land.png
// 用法：node tools/wallpaper.mjs
import { deflateSync, crc32 } from 'node:zlib'
import { writeFileSync, mkdirSync } from 'node:fs'

const W = 480, H = 270
const out = new URL('../public/wallpaper/', import.meta.url)
mkdirSync(out, { recursive: true })

const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16))
const png = (w, h, at) => {
  const raw = Buffer.alloc((w * 4 + 1) * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = at(x, y)
    if (c) raw.set([...hex(c), 255], y * (w * 4 + 1) + 1 + x * 4)
  }
  const part = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]), b = Buffer.alloc(body.length + 8)
    b.writeUInt32BE(data.length, 0); body.copy(b, 4); b.writeUInt32BE(crc32(body), body.length + 4)
    return b
  }
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head.set([8, 6, 0, 0, 0], 8)
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', head), part('IDAT', deflateSync(raw, { level: 9 })), part('IEND', Buffer.alloc(0))])
}

// 雜訊
const hash = (x, y, s) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 2147483647); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296 }
const noise = (x, y, s) => {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g)
  return (hash(i, j, s) * (1 - u) + hash(i + 1, j, s) * u) * (1 - v) + (hash(i, j + 1, s) * (1 - u) + hash(i + 1, j + 1, s) * u) * v
}
const fbm = (x, y, s) => noise(x, y, s) * .5 + noise(x * 2, y * 2, s + 1) * .3 + noise(x * 4, y * 4, s + 2) * .2
const step = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v) }

// 4x4 網點：把深淺變成一格一格的顏色交錯
const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const pick = (tones, v, x, y, dot = 1) => {
  const t = Math.min(tones.length - 1.001, Math.max(0, v * (tones.length - 1))), i = Math.floor(t)
  return tones[t - i > .5 + ((B[(y & 3) * 4 + (x & 3)] + .5) / 16 - .5) * dot ? i + 1 : i]
}

// 天空：上面深、靠近地面淺
const SKY = ['#1f5fd0', '#2f72dc', '#4386e6', '#5c9bee', '#7ab1f4', '#9cc8f8', '#bfddfb']
const CLOUD = ['#a9c9f0', '#cfe2f8', '#eef6fe', '#ffffff']
// 每朵雲：[中心 x, 底邊 y, 圓 [x, y, 半徑]...]
const CLOUDS = [
  [252, 100, [-26, -5, 8], [-14, -11, 12], [2, -14, 14], [16, -8, 10], [28, -4, 6]],
  [384, 122, [-46, -5, 9], [-30, -13, 15], [-10, -22, 21], [12, -18, 18], [32, -11, 14], [48, -5, 8]],
  [342, 62, [-20, -4, 6], [-8, -9, 10], [6, -8, 9], [18, -4, 6]],
  [452, 58, [-24, -5, 8], [-8, -12, 13], [10, -13, 14], [26, -7, 9]],
  [112, 52, [-15, -2, 5], [-8, -5, 7], [1, -8, 9], [11, -4, 7], [18, -2, 4]],
  [148, 60, [-7, -2, 4], [-1, -4, 5], [6, -2, 5], [11, -1, 3]],
  [304, 149, [-46, -2, 6], [-37, -5, 9], [-26, -4, 9], [-16, -8, 11], [-3, -11, 13], [10, -7, 12], [22, -9, 11], [33, -4, 9], [44, -2, 6]],
  [192, 143, [-26, -1, 5], [-18, -3, 7], [-8, -6, 8], [2, -4, 8], [12, -5, 7], [21, -2, 6], [28, -1, 4]],
]
const cloud = (x, y) => {
  let best = 0
  for (const [cx, base, ...rs] of CLOUDS) {
    if (y > base + 1 || Math.abs(x - cx) > 80) continue
    let edge = 0, up = 0
    for (const [ox, oy, r] of rs) {
      const dx = x - cx - ox, dy = y - base - oy, d = 1 - Math.hypot(dx, dy) / (r * (.84 + .34 * noise(x / 3.2, y / 3.2, 9)))
      if (d > edge) { edge = d; up = (-dy * .8 - dx * .35) / r }
    }
    if (edge > 0) best = Math.max(best, .26 + .42 * (up * .5 + .5) + .42 * step(0, .5, edge) + .16 * (noise(x / 5, y / 4, 21) - .5))
  }
  return best
}
const wisp = (x, y) => {
  const put = (cx, cy, w, h, tilt) => { const dx = x - cx, dy = y - cy - dx * tilt; return Math.max(0, 1 - Math.hypot(dx / w, dy / h)) }
  const m = Math.max(put(72, 86, 46, 9, .28), put(262, 18, 52, 8, .34), put(322, 126, 60, 4, .1), put(424, 12, 46, 6, .12), put(166, 146, 50, 3, .02))
  return m * (.45 + 1.1 * fbm(x / 16, y / 3.5, 40))
}

// 地面
const crest = x => 143 + 46 * step(140, 520, x) + 26 * step(150, -160, x) - 3 * Math.sin(x / 70) // 近的草丘
const far = x => 178 - 26 * Math.exp(-(((x - 428) / 40) ** 2)) - 14 * Math.exp(-(((x - 492) / 26) ** 2)) - 10 * Math.exp(-(((x - 372) / 30) ** 2)) + 3 * (noise(x / 5, 0, 60) - .5) // 遠山
const near = x => 182 - 11 * Math.exp(-(((x - 470) / 46) ** 2)) + 3 * (noise(x / 4, 0, 61) - .5) // 遠山前面的樹林
const front = x => 257 - 5 * step(200, 480, x) + 2 * (noise(x / 9, 0, 62) - .5)
const GRASS = ['#1d4a12', '#2a6416', '#38801a', '#4c9a1f', '#66b226', '#86c832', '#a9da4a']
const FAR = ['#3f5f8e', '#4f75a5', '#6b91ba']
const WOOD = ['#2b4a3c', '#36604a', '#4a7a55']

const land = (x, y) => {
  if (y >= front(x)) {
    const t = hash(x, y, 80)
    if (t > .992) return '#f4dc4e'
    if (t > .988) return '#ffffff'
    return pick(GRASS, .2 + .16 * noise(x / 6, y / 2, 81) + (hash(x, y >> 1, 82) > .8 ? .14 : 0), x, y)
  }
  if (y >= crest(x)) {
    if (y > front(x) - 2) return x < 130 + 40 * noise(x / 8, 1, 83) ? '#3a2f22' : GRASS[1]
    const d = (y - crest(x)) / (front(x) - crest(x)) // 0 山頂、1 山腳
    const band = Math.exp(-(((d - .5 - .1 * Math.sin(x / 90)) / .24) ** 2)) // 被太陽照到的那一條
    let v = .4 + .4 * band - .2 * step(.55, 1, d) - .17 * step(260, 470, x) * step(.75, .1, d)
    v += .26 * (fbm(x / 34, y / 5, 70) - .5) + .16 * (noise(x / 7, y / 1.3, 71) - .5)
    if (y < crest(x) + 1.5) v += .14
    if (hash(x, y, 72) > .985) v += .16
    return pick(GRASS, v, x, y, .8)
  }
  if (y >= near(x) && x > 330) return pick(WOOD, .55 - (y - near(x)) / 26 + .7 * (noise(x / 3, y / 2.4, 63) - .5), x, y, .7)
  if (y >= far(x) && x > 330) return pick(FAR, .72 - (y - far(x)) / 34 + .5 * (noise(x / 7 + y / 7, y / 5, 64) - .5), x, y, .7)
}

const sky = (x, y) => {
  const c = cloud(x, y)
  if (c > .3) return pick(CLOUD, (c - .3) / .56, x, y, .55)
  const w = wisp(x, y)
  const v = Math.min(1, y / 176 + .05 * (fbm(x / 60, y / 20, 30) - .5))
  if (w > .3 + (B[(y & 3) * 4 + (x & 3)] / 16) * .34) return v > .5 ? '#dcebfb' : '#a8cbf4'
  return pick(SKY, v, x, y)
}

writeFileSync(new URL('sky.png', out), png(W, H, sky))
writeFileSync(new URL('land.png', out), png(W, H, land))

// 貓：只畫山後面露出來的頭和兩隻手。眼珠另外放，才能跟著滑鼠轉
const C = { k: '#2a211c', o: '#f0993a', d: '#cf7420', w: '#fff8ec', p: '#f3a7a0', s: '#dcc9b0', e: '#ffffff' }
const CAT = `
......kk..................kk......
.....kook................kook.....
.....koook..............koook.....
....kopook..............koopok....
....koppook............kooppok....
....kopppook..kkkkkk..koopppok....
...kooppoookkkoddddokkkooppook....
...koooooooodooddddoodoooooooook..
...kooooooooodooddoodooooooooook..
..koooooooooooooddooooooooooooook.
..koooookkkkoooooooooookkkkoooook.
.kooookkeeeekkooooooookkeeeekkooook
.koooookeeeeeekoooooookeeeeeekooook
.kooookeeeeeeeekoooookeeeeeeeekoook
.kddookeeeeeeeekowwookeeeeeeeekoodk
.koooookeeeeeeeekwwwwkeeeeeeeekoook
.kddoookeeeeeekwwwwwwkeeeeeekooodk
.kooooowkkeeeekwwwppwwwkeeeekkwoook
.koooowwwwkkkkwwwwppwwwwkkkkwwwwook
..kooowwwwwwwwwwkwkkwkwwwwwwwwwook.
..koooowwwwwwwwwwkwwkwwwwwwwwwoook.
...koooowwwwwwwwwwwwwwwwwwwwwoook..
...koooooowwwwwwwwwwwwwwwwwoooook..
..koooooooooowwwwwwwwwwwooooooook..
`.trim().split('\n').map(r => r.replace(/ /g, '.'))
const cw = Math.max(...CAT.map(r => r.length))
writeFileSync(new URL('cat.png', out), png(cw, CAT.length, (x, y) => C[CAT[y][x]]))
console.log('桌布', W, H, '貓', cw, CAT.length)
