import sheet from '~/data/zoo.json'

// 畫面最下面的猿山。單位都是像素格，h 是離地面多高。畫圖的程式在 tools/zoo.mjs
export const TALL = 96 // 畫布高度
const BASE = TALL - 5 // 地面在第幾列
const LEDGES: [number, number][] = [[-6, 0], [14, 11], [27, 24], [34, 37], [50, 53], [70, 30], [93, 60], [103, 41], [113, 28], [124, 15], [140, 6], [158, 0]] // 岩山上能站的地方，從左到右，頭尾是地面
const HOLE = { x: 72, y: 45, size: 14, mid: 79 } // 岩山的方洞
const FLOOR = 62 // 岩山圖裡地面的位置

// 餵食：每天 11 點和 14 點（UTC+8）
const TIMES = [11, 14]
const LAP = 3.2, STEP = 2.4 // 飼育員每走 2.4 秒就停下來撒一次
const STAY = 8 // 走到一半後停留幾秒
const EATING = 5 * 60, AWAY = 15 * 60 // 飼育員離開後，猴子再吃五分鐘；パンチ十五分鐘後回來

type Point = [x: number, h: number]
interface Monkey {
  x: number, h: number, dir: 1 | -1, path: Point[]
  hop?: { x: number, h: number, t: number, len: number }
}
interface Npc extends Monkey { fur: 'a' | 'b', pose: string, home: [x: number, ledge: number], face: 1 | -1, spot: number, eating: boolean, beat: number }
type Act = { to: number, ledge?: number } | { pose: string, s: number } | { doll: 'take' | 'drop' }
interface Food { kind: number, t: number, from: number, to: number, gone: number }

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const any = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)]!
const hash = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v) }

export function createZoo(ctx: CanvasRenderingContext2D, img: Record<'zoo' | 'mountain' | 'swing', HTMLImageElement>, W: number) {
  const small = W < 300
  const rock = small ? W - 156 : Math.round(W * .4)
  const swing = small ? undefined : rock - 62
  const ledge = (i: number): Point => [rock + LEDGES[i]![0], LEDGES[i]![1]]
  const last = LEDGES.length - 1

  // ---- 移動：地面用走的，高度不同就用跳的 ----
  function go(a: Monkey, x: number, to = 0) {
    const from: Point = a.hop ? a.path[0]! : [a.x, a.h]
    a.path = a.hop ? [from] : []
    let i = from[1] ? LEDGES.findIndex((_, n) => ledge(n)[0] === from[0] && ledge(n)[1] === from[1]) : 0
    if (i > 0 && !to) for (const d = x < from[0] ? -1 : 1; i > 0 && i < last;) a.path.push(ledge(i += d))
    if (to) {
      if (i <= 0) a.path.push(ledge(i = from[0] < rock + 75 ? 0 : last))
      while (i !== to) a.path.push(ledge(i += Math.sign(to - i)))
    } else a.path.push([x, 0])
  }
  function move(a: Monkey, speed: number, dt: number) {
    const to = a.path[0]
    if (!to) return true
    const dx = to[0] - a.x
    if (Math.abs(dx) > .5) a.dir = dx > 0 ? 1 : -1
    if (a.hop || Math.abs(to[1] - a.h) > .1) {
      const p = a.hop ??= { x: a.x, h: a.h, t: 0, len: .22 + Math.hypot(dx, to[1] - a.h) / 110 }
      const k = p.t = Math.min(1, p.t + dt / p.len)
      a.x = p.x + (to[0] - p.x) * k
      a.h = p.h + (to[1] - p.h) * k + Math.sin(k * Math.PI) * 7
      if (k < 1) return false
      a.hop = undefined
    } else if (Math.abs(dx) > speed * dt) { a.x += a.dir * speed * dt; return false }
    [a.x, a.h] = to
    a.path.shift()
    return !a.path.length
  }

  // ---- 其他猴子：平常躺著或互相理毛 ----
  const npcs = ([
    ['a', 'groom', rock - 118, 0, 1], ['b', 'lie', rock - 93, 0, 1], ['b', 'back', rock - 160, 0, 1],
    ['a', 'lie', 0, 5, -1], ['a', 'sit', 0, 9, 1],
    ['b', 'groom', rock + 222, 0, -1], ['a', 'lie', rock + 197, 0, -1], ['a', 'back', rock + 268, 0, -1], ['b', 'sit', rock + 178, 0, -1],
    ...(small ? [['b', 'groom', 14, 0, 1], ['a', 'lie', 37, 0, 1]] : []),
  ] as ['a' | 'b', string, number, number, 1 | -1][])
    .map(([fur, pose, x, n, face], i): Npc => {
      const [px, h] = n ? ledge(n) : [x, 0]
      return { fur, pose, home: [px, n], face, x: px, h, dir: face, path: [], spot: 0, eating: false, beat: i * 1.7 }
    })
    .filter(n => n.x > 12 && n.x < W - 14)
  const line = [...npcs].sort((a, b) => a.x - b.x)
  line.forEach((n, i) => { n.spot = Math.round(34 + (W * (small ? .9 : .68) - 34) * (i + .5) / line.length) })

  // ---- 飼育員 ----
  const half = Math.round(W / 2), trip = half + 24
  const laps = Math.max(1, Math.round(trip / (14 * STEP))), pace = trip / (laps * STEP)
  const inn = laps * LAP, out = inn + STAY + trip / pace
  const foods: Food[] = []
  const toss = (t: number, x: number, reach: number) => {
    for (let i = 0; i < 4; i++) {
      const n = foods.length, to = Math.round(x + 14 + hash(n + 1) * reach)
      if (to > 8 && to < W - 8) foods.push({ kind: n % 4, t: t + .25, from: x + 12, to, gone: out + EATING * (.1 + .9 * hash(n + 50)) })
    }
  }
  for (let i = 0; i < laps; i++) toss(i * LAP + STEP, -24 + pace * STEP * (i + 1), 40)
  for (let i = 0; i < 5; i++) toss(inn + .4 + i * 1.4, half, Math.max(30, W * .2))

  // 從這一次餵食開始算，過了幾秒；不在餵食時間就是 undefined
  function clock(now: number) {
    const day = (now / 1000 + 8 * 3600) % 86400
    return TIMES.map(h => day - h * 3600).find(t => t >= 0 && t < out + AWAY)
  }
  function keeper(t: number) {
    if (t < inn) {
      const k = t % LAP
      return { x: -24 + pace * (Math.floor(t / LAP) * STEP + Math.min(k, STEP)), dir: 1 as const, toss: k > STEP ? (k - STEP) / (LAP - STEP) : -1 }
    }
    if (t < inn + STAY) return { x: half, dir: 1 as const, toss: ((t - inn) % 1.4) / 1.4 }
    return { x: half - pace * (t - inn - STAY), dir: -1 as const, toss: -1 }
  }

  // ---- パンチ和娃娃 ----
  const punch: Monkey = { x: rock - 24, h: 0, dir: 1, path: [], hop: undefined }
  const doll = { x: rock - 24, h: 0, held: true }
  let mood: 'play' | 'chase' | 'cling' | 'away' = 'play'
  let acts: Act[] = [{ pose: 'hug', s: 3 }]
  let left = 0 // 目前這個動作還剩幾秒
  let pose = ''
  const near = (d: number) => Math.min(W - 16, Math.max(16, punch.x + d))
  function plan(): Act[] {
    if (!doll.held) return [{ to: doll.x }, { doll: 'take' }, { pose: 'hug', s: rand(3, 5) }]
    const x = rand(20, W - 20)
    return any<() => Act[]>([
      () => [{ to: x }, { pose: 'hug', s: rand(3, 7) }],
      () => [{ to: x }, { to: near(rand(-60, 60)) }, { pose: 'roll', s: 2.4 }, { pose: 'hug', s: 3 }],
      () => [{ to: 0, ledge: 4 }, { pose: 'hug', s: rand(3, 6) }],
      () => [{ to: 0, ledge: 6 }, { pose: 'hug', s: rand(3, 6) }, { to: near(40) }],
      () => [{ doll: 'drop' }, { to: near(34) }, { to: near(-30) }, { to: near(20) }],
      () => [{ to: rock + HOLE.mid }, { pose: 'peek', s: rand(4, 7) }],
      ...(swing === undefined ? [] : [() => [{ to: swing - 6 }, { doll: 'drop' as const }, { to: swing + 21 }, { pose: 'hang', s: rand(5, 8) }]]),
    ])()
  }
  function play(dt: number, hold: boolean) {
    if (hold && !punch.hop) return
    const act = acts[0] ??= (acts = plan())[0]!
    if ('doll' in act) {
      doll.held = act.doll === 'take'
      if (!doll.held) { doll.x = punch.x - punch.dir * 5; doll.h = punch.h }
      acts.shift()
    } else if ('pose' in act) {
      if (!left) left = act.s
      pose = act.pose
      if ((left -= dt) <= 0) { left = 0; pose = ''; acts.shift() }
    } else {
      if (!left) { left = 1; go(punch, act.to, act.ledge) }
      if (move(punch, doll.held ? 34 : 46, dt)) { left = 0; acts.shift() }
    }
  }

  let time = 0
  function update(now: number, dt: number, hold: boolean) {
    time += dt
    const t = clock(now), feeding = t !== undefined && t < out
    for (const [i, n] of npcs.entries()) {
      const eat = t !== undefined && t > 3 + i * .7 && t < out + EATING + i * 1.3
      if (eat !== n.eating) {
        n.eating = eat
        // 打開網頁時已經在吃了，就直接坐在水果旁邊
        if (eat && time < 1 && t > 30) { n.x = n.spot; n.h = 0 } else if (eat) go(n, n.spot); else go(n, ...n.home)
      }
      if (n.path.length && move(n, 21, dt)) n.dir = eat ? (i % 2 ? 1 : -1) : n.face
    }

    if (t !== undefined && t >= out) mood = 'away'
    else if (mood === 'away') { mood = 'play'; punch.x = -16; punch.h = 0; punch.dir = 1; punch.path = []; acts = []; left = 0 }
    if (feeding && mood === 'play' && t > 2.5) {
      mood = 'chase'; pose = ''; left = 0; acts = []
      if (doll.held) { doll.held = false; doll.x = punch.x; doll.h = punch.hop ? punch.path[0]![1] : punch.h }
    }
    if (mood === 'play') play(dt, hold)
    else if (mood === 'away') { if (doll.held) { doll.held = false; doll.x = rock - 24; doll.h = 0 } }
    else if (feeding) {
      const k = keeper(t), x = k.x - k.dir * 9
      if (mood === 'chase') {
        const to = punch.path.at(-1)
        if (!to || Math.abs(to[0] - x) > 4) go(punch, x)
        move(punch, 58, dt)
        if (!punch.h && !punch.hop && Math.abs(punch.x - x) < 5) mood = 'cling'
      }
      if (mood === 'cling') { punch.x = x; punch.h = 0; punch.dir = k.dir; punch.path = [] }
    }
    draw(t, hold)
  }

  // ---- 畫圖 ----
  const { size: S, ground: G, cols, frames } = sheet as unknown as { size: number, ground: number, cols: number, frames: Record<string, [number, number]> }
  function put(name: string, n: number, x: number, h: number, dir = 1, turn = 0) {
    const [first, count] = frames[name]!, f = first + ((Math.floor(n) % count) + count) % count
    ctx.save()
    ctx.translate(Math.round(x), BASE - Math.round(h))
    ctx.scale(dir, 1)
    if (turn) { ctx.translate(0, -9); ctx.rotate(turn * Math.PI / 2); ctx.translate(0, 9) }
    ctx.drawImage(img.zoo, f % cols * S, Math.floor(f / cols) * S, S, S, -S / 2, -G, S, S)
    ctx.restore()
  }
  const shade = (x: number, w: number) => { ctx.fillStyle = 'rgb(20 52 10 / .38)'; ctx.fillRect(Math.round(x - w / 2), BASE - 1, w, 2) }

  function drawPunch(hold: boolean) {
    const { x, h, dir, hop, path } = punch, still = hold || !path.length
    if (mood === 'cling') return put('pcling', time * 1.2, x, h, dir)
    if (pose === 'peek' && !hop) { // 從方洞探出頭
      ctx.save()
      ctx.beginPath(); ctx.rect(rock + HOLE.x, BASE - FLOOR + HOLE.y, HOLE.size, HOLE.size); ctx.clip()
      put('psit', time % 3 > 2.8 ? 1 : 0, rock + HOLE.mid, Math.min(1, left / .4) * 2 - 1)
      return ctx.restore()
    }
    if (pose === 'hang' && !hop) return put('phang', 0, x + Math.round(Math.sin(time * 3) * 2.4), 1, dir)
    if (hop) {
      if (doll.held) put('dolllie', 0, x - dir * 10, h - 2, dir)
      return put('pjump', 0, x, h, dir)
    }
    if (!h) shade(x, 16)
    if (pose === 'roll' && !hold) return put('phug', 0, x + Math.sin((2.4 - left) * 2.6) * 14, 0, 1, Math.floor((2.4 - left) * 5) % 4)
    if (still) return put(doll.held ? 'phug' : 'psit', time % 3.4 > 3.2 ? 1 : 0, x, h)
    put(doll.held ? 'pdrag' : 'prun', time * 14, x, h, dir)
  }
  function draw(t: number | undefined, hold: boolean) {
    ctx.clearRect(0, 0, W, TALL)
    if (swing !== undefined) {
      ctx.drawImage(img.swing, swing, BASE - 48)
      const sway = pose === 'hang' && mood === 'play' && !punch.path.length ? Math.round(Math.sin(time * 3) * 2.4) : 0
      for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#4d5057' : '#a9adb5'; ctx.fillRect(swing + 21 + Math.round(sway * i / 5), BASE - 42 + i, 1, 1) }
    }
    ctx.drawImage(img.mountain, rock, BASE - FLOOR)
    // 山腳的小瀑布和水池
    for (let y = 0; y < 13; y++) for (let x = 0; x < 3; x++) { ctx.fillStyle = (y - Math.floor(time * 9) + x * 2) % 4 ? '#8fd0f0' : '#e6f7ff'; ctx.fillRect(rock + 121 + x, BASE - 14 + y, 1, 1) }
    ctx.fillStyle = '#3f86b8'; ctx.fillRect(rock + 112, BASE - 1, 24, 3)
    ctx.fillStyle = '#8fd0f0'; ctx.fillRect(rock + 114 + Math.floor(time * 2) % 3, BASE - 1, 7, 1); ctx.fillRect(rock + 126 - Math.floor(time * 2) % 3, BASE, 6, 1)

    if (!doll.held) put(mood === 'play' ? 'dolllie' : 'dollsit', 0, doll.x, doll.h)
    for (const n of npcs) {
      if (!n.h) shade(n.x, 22)
      const beat = time + n.beat
      if (n.hop || n.path.length) put(n.fur + 'walk', beat * 9, n.x, n.h, n.dir)
      else if (n.eating) put(n.fur + 'eat', beat * 1.5, n.x, n.h, n.dir)
      else put(n.fur + n.pose, n.pose === 'groom' ? beat * 4 : n.pose === 'sit' ? (beat % 4 > 3.7 ? 1 : 0) : beat * .7, n.x, n.h, n.dir)
    }
    if (t !== undefined) {
      for (const f of foods) {
        const k = (t - f.t) / .5
        if (k < 0 || t > f.gone) continue
        const m = Math.min(1, k)
        put('food', f.kind, f.from + (f.to - f.from) * m, Math.sin(m * Math.PI) * 8 + 24 * (1 - m) - (f.kind % 2), 1)
      }
      if (t < out) {
        const k = keeper(t)
        shade(k.x, 18)
        if (k.toss >= 0) put('mantoss', Math.min(2, k.toss * 4), k.x, 0, k.dir); else put('manwalk', t * 7, k.x, 0, k.dir)
      }
    }
    if (mood !== 'away') drawPunch(hold)
  }

  return {
    update,
    /** パンチ現在的位置，不在就是 undefined */
    where: () => (mood === 'away' ? undefined : { x: punch.x, y: BASE - punch.h }),
  }
}
