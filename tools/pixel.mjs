// 畫像素圖共用的工具：存 PNG、雜訊、網點
import { deflateSync, crc32 } from 'node:zlib'

export const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16))
export const png = (w, h, at) => {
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
export const hash = (x, y, s) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 2147483647); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296 }
export const noise = (x, y, s) => {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g)
  return (hash(i, j, s) * (1 - u) + hash(i + 1, j, s) * u) * (1 - v) + (hash(i, j + 1, s) * (1 - u) + hash(i + 1, j + 1, s) * u) * v
}
export const fbm = (x, y, s) => noise(x, y, s) * .5 + noise(x * 2, y * 2, s + 1) * .3 + noise(x * 4, y * 4, s + 2) * .2
export const step = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v) }

// 4x4 網點：把深淺變成一格一格的顏色交錯
export const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
export const pick = (tones, v, x, y, dot = 1) => {
  const t = Math.min(tones.length - 1.001, Math.max(0, v * (tones.length - 1))), i = Math.floor(t)
  return tones[t - i > .5 + ((B[(y & 3) * 4 + (x & 3)] + .5) / 16 - .5) * dot ? i + 1 : i]
}

// 用橢圓和粗線拼出角色，自動加明暗和外框。顏色是 [暗, 中, 亮]，一格是 S x S
export const K = '#2b1d16'
export const rig = S => {
  const sheet = []
  let c
  const at = (x, y) => (x >= 0 && y >= 0 && x < S && y < S ? c[y * S + x] : undefined)
  const set = (x, y, v) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) c[y * S + x] = v }
  // 畫一塊：inside(x, y) 回傳 [法線 x, 法線 y] 代表在裡面。edge 是和後面的部分分開的那條暗線
  const part = (inside, mat, edge) => {
    const hit = []
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const n = inside(x, y); if (n) hit.push([x, y, n]) }
    const own = new Set(hit.map(([x, y]) => y * S + x))
    if (edge) for (const [x, y] of hit) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!own.has((y + j) * S + x + i) && at(x + i, y + j)) set(x + i, y + j, edge)
    for (const [x, y, [nx, ny]] of hit) { const l = -nx * .35 - ny * .9; set(x, y, mat[l > .42 ? 2 : l < -.5 ? 0 : 1]) }
  }
  const ell = (cx, cy, rx, ry, mat, { rot = 0, edge } = {}) => {
    const s = Math.sin(rot), k = Math.cos(rot)
    part((x, y) => { const dx = x - cx, dy = y - cy, u = (dx * k + dy * s) / rx, v = (dy * k - dx * s) / ry; return u * u + v * v <= 1 && [u * k - v * s, u * s + v * k] }, mat, edge)
  }
  const limb = (pts, r, mat, { edge, r2 = r } = {}) => part((x, y) => {
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay
      const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))), px = x - ax - dx * t, py = y - ay - dy * t, R = r + (r2 - r) * t
      if (px * px + py * py <= R * R) return [px / R, py / R]
    }
  }, mat, edge)
  const frame = (name, draw) => {
    c = new Array(S * S)
    draw()
    const rim = []
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (!at(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => at(x + i, y + j))) rim.push([x, y])
    for (const [x, y] of rim) set(x, y, K)
    sheet.push([name, c])
  }
  const tri = (p, q, r, mat, edge) => { // 三角形的耳朵
    const side = (a, b, x, y) => (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])
    part((x, y) => { const s = [side(p, q, x, y), side(q, r, x, y), side(r, p, x, y)]; return (s.every(v => v >= 0) || s.every(v => v <= 0)) && [(x - (p[0] + q[0] + r[0]) / 3) / 6, (y - (p[1] + q[1] + r[1]) / 3) / 8] }, mat, edge)
  }
  return { sheet, at, set, ell, limb, tri, frame }
}
