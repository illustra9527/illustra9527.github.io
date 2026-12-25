import sheet from '~/data/zoo.json'

// 畫面最下面的猿山。單位都是像素格，h 是離地面多高。畫圖的程式在 tools/zoo.mjs
export const TALL = 96 // 畫布高度
const BASE = TALL - 5 // 地面在第幾列
const LEDGES: [number, number][] = [[-6, 0], [14, 11], [27, 24], [34, 37], [50, 53], [70, 30], [93, 60], [103, 41], [113, 28], [124, 15], [140, 6], [158, 0]] // 岩山上能站的地方，從左到右，頭尾是地面
const HOLE = { x: 69, y: 41, w: 21, mid: 80 } // 岩山的方洞
const FLOOR = 62 // 岩山圖裡地面的位置
const CHAIN = 26 // 吊著橘球的鐵鍊多長，上面那頭離地 42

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
type Act = { to: number, ledge?: number } | { hop: Point } | { pose: string, s: number } | { doll: 'take' | 'drop' | 'lean' | 'sit' } | { branch: 'up' | 'drag' | 'drop' }
interface Food { kind: number, t: number, from: number, to: number, gone: number }

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const any = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)]!
const hash = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v) }

export function createZoo(ctx: CanvasRenderingContext2D, img: Record<'zoo' | 'mountain' | 'swing', HTMLImageElement>, W: number) {
  const small = W < 300
  const rock = small ? W - 156 : Math.round(W * .4)
  const swing = small ? undefined : rock - 62
  const roomy = rock + 200 < W
  const box = rock + (roomy ? 160 : 52) // 水泥塊
  const ledge = (i: number): Point => [rock + LEDGES[i]![0], LEDGES[i]![1]]
  const last = LEDGES.length - 1

  // ---- 移動：地面用走的，高度不同就用跳的 ----
  function go(a: Monkey, x: number, to = 0) {
    const from: Point = a.hop ? a.path[0]! : [a.x, a.h]
    a.path = a.hop ? [from] : []
    if (from[1] && !LEDGES.some((_, n) => ledge(n)[0] === from[0] && ledge(n)[1] === from[1])) a.path.push([from[0] + 14, 0]) // 從球上或水泥塊裡跳下來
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
    ['b', 'groom', rock + 228, 0, -1], ['a', 'lie', rock + 203, 0, -1], ['a', 'back', rock + 268, 0, -1], ...(small ? [] : [['b', 'sit', 0, 2, -1]]),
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
  const punch: Monkey = { x: rock - (small ? 24 : 80), h: 0, dir: 1, path: [], hop: undefined }
  const doll = { x: rock - 24, h: 0, held: true, as: 'dolllie' }
  const [west, east] = roomy ? [rock - 4, rock + 126] : [rock + 20, rock + 108] // 樹枝放的兩個空地，每次從一邊搬到另一邊
  const branch: { x: number, dir: number, held?: 'up' | 'drag' } = { x: east, dir: 1 }
  const ball = { a: 0, v: 0 } // 橘球晃的角度和速度
  let mood: 'play' | 'chase' | 'cling' | 'away' = 'play'
  let acts: Act[] = [{ to: rock + (small ? 30 : -10) }, { pose: 'nap', s: 7 }] // 一打開就是最有名的那一幕：拖著娃娃走，再趴在牠身上睡
  let left = 0 // 目前這個動作還剩幾秒
  let pose = ''
  let kick = 0 // 剛推完球，手還伸著
  const near = (d: number) => Math.min(W - 16, Math.max(16, punch.x + d))
  const carry = (how: 'up' | 'drag') => (): Act[] => [{ doll: 'drop' }, { to: branch.x }, { branch: how }, { to: branch.x < (west + east) / 2 ? east : west }, { pose: 'show', s: 1.6 }, { branch: 'drop' }]
  const plans: (() => Act[])[] = [
    () => [{ to: rand(24, W - 24) }, { pose: 'nap', s: rand(7, 11) }],
    () => [{ to: rand(24, W - 24) }, { pose: 'hug', s: rand(3, 6) }],
    () => [{ to: near(rand(-60, 60)) }, { pose: 'roll', s: 2.4 }, { pose: 'hug', s: 3 }],
    () => [{ to: 0, ledge: any([4, 6]) }, { pose: 'hug', s: rand(3, 6) }, { to: near(40) }],
    () => [{ to: rock + HOLE.mid }, { pose: 'nook', s: rand(7, 11) }],
    () => [{ to: box + 14 }, { doll: 'lean' }, { hop: [box, 4] }, { pose: 'box', s: any([9.9, 14.9]) }], // 躲進水泥塊，娃娃靠在旁邊等
    carry('up'), // 撿樹枝，扛在肩膀上走
    carry('drag'), // 拖在身後走
    ...(swing === undefined ? [] : [
      () => [{ to: swing - 8 }, { doll: 'sit' }, { to: swing + 8 }, { pose: 'push', s: 7 }, { hop: [swing + 21, 11] }, { pose: 'ride', s: rand(8, 11) }] as Act[],
    ]),
  ]
  // 像發牌一樣，全部玩過一輪才重新洗牌。洗完的第一張不能和剛玩的一樣，不然會在同一個地方待太久，看起來像卡住
  let deck: (() => Act[])[] = [], done: (() => Act[]) | undefined
  function plan(): Act[] {
    if (!doll.held) return [{ to: doll.x }, { doll: 'take' }, { pose: 'hug', s: rand(2, 4) }]
    if (!deck.length) {
      deck = plans.map(p => [Math.random(), p] as const).sort((a, b) => a[0] - b[0]).map(p => p[1])
      if (deck.at(-1) === done) deck.reverse()
    }
    done = deck.pop()!
    return done()
  }
  function letGo(as = 'dolllie') {
    if (doll.held) { doll.held = false; doll.as = as; doll.x = as === 'dolllie' ? punch.x - punch.dir * 8 : punch.x; doll.h = punch.hop ? punch.path[0]![1] : punch.h }
    if (branch.held) { branch.x = punch.x - (branch.held === 'drag' ? punch.dir * 18 : 0); branch.dir = -punch.dir; branch.held = undefined }
  }
  function play(dt: number, hold: boolean) {
    if (hold && !punch.hop) return
    const act = acts[0] ??= (acts = plan())[0]!
    if ('doll' in act) {
      if (act.doll === 'take') doll.held = true; else letGo(act.doll === 'drop' ? undefined : `doll${act.doll}`)
      acts.shift()
    } else if ('branch' in act) {
      if (act.branch === 'drop') letGo(); else branch.held = act.branch
      acts.shift()
    } else if ('pose' in act) {
      if (!left) { left = act.s; if (act.pose === 'ride') ball.v = .55 }
      pose = act.pose
      punch.dir = pose === 'push' ? 1 : punch.dir
      if ((left -= dt) <= 0) { left = 0; pose = ''; acts.shift() }
    } else {
      if (!left) { left = 1; if ('hop' in act) punch.path = [act.hop]; else go(punch, act.to, act.ledge) }
      if (move(punch, doll.held || branch.held ? 20 : 46, dt)) { left = 0; acts.shift() }
    }
  }
  // 橘球：吊在鐵鍊上的鐘擺
  const ballAt = () => ({ x: swing! + 21 + Math.sin(ball.a) * CHAIN, h: 42 - Math.cos(ball.a) * CHAIN })
  function swingBall(dt: number) {
    kick = Math.max(0, kick - dt)
    if (pose === 'push' && ball.a <= 0 && ball.v <= .02) { ball.v = .72; kick = .3 }
    if (pose === 'ride' && Math.abs(ball.a) < .2) ball.v += Math.sign(ball.v) * .3 * dt
    ball.v -= (ball.a * 7 + ball.v * .4) * dt
    ball.a += ball.v * dt
    if (Math.abs(ball.a) + Math.abs(ball.v) < .01) ball.a = ball.v = 0
    if (pose === 'ride') { const b = ballAt(); punch.x = b.x; punch.h = b.h - 5 }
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
      letGo()
    }
    if (swing !== undefined && !(hold && pose === 'ride')) swingBall(dt)
    if (mood === 'play') play(dt, hold)
    else if (mood === 'away') { if (doll.held) { doll.held = false; doll.x = rock - 24; doll.h = 0; doll.as = 'dollsit' } }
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
    if (turn) { ctx.translate(0, -7); ctx.rotate(turn * Math.PI / 2); ctx.translate(0, 7) }
    ctx.drawImage(img.zoo, f % cols * S, Math.floor(f / cols) * S, S, S, -S / 2, -G, S, S)
    ctx.restore()
  }
  const shade = (x: number, w: number) => { ctx.fillStyle = 'rgb(20 52 10 / .38)'; ctx.fillRect(Math.round(x - w / 2), BASE - 1, w, 2) }

  function drawPunch(hold: boolean) {
    const { x, h, dir, hop, path } = punch, blink = time % 3.4 > 3.2 ? 1 : 0
    if (mood === 'cling') return put('pcling', time * 1.2, x, h, dir)
    if (hop) {
      if (doll.held) put('dolllie', 0, x - dir * 10, h - 2, dir)
      return put('pjump', 0, x, h, dir)
    }
    if (pose === 'nook') { // 坐在方洞口，娃娃掛在外面
      ctx.save()
      ctx.beginPath(); ctx.rect(rock + HOLE.x, BASE - FLOOR + HOLE.y, HOLE.w, BASE); ctx.clip()
      put('pnook', blink, rock + HOLE.mid, 0)
      return ctx.restore()
    }
    if (pose === 'box') { // 每五秒縮進水泥塊一次，再探出頭
      const k = left % 5
      put('pbox', k < 1.5 ? 3 : k < 2 || k > 4.6 ? 2 : blink, box, 0)
      return put(doll.as, 0, doll.x, doll.h) // 娃娃靠在水泥塊前面，要最後畫
    }
    if (pose === 'ride') return put('pride', 1 + (Math.abs(ball.v) < .25 ? 0 : Math.sign(ball.v)), Math.round(x), h)
    if (!h) shade(x, 13)
    if (pose === 'push') return put('ppush', kick ? 1 : 0, x, 0)
    if (pose === 'nap') return put('pnap', time * .8, x, h, dir)
    if (pose === 'roll' && !hold) return put('phug', 0, x + Math.sin((2.4 - left) * 2.6) * 14, 0, 1, Math.floor((2.4 - left) * 5) % 4)
    const still = hold || !path.length
    if (branch.held === 'drag') put('branchdrag', still ? 0 : time * 6, x - dir * 18, h, dir)
    if (branch.held) return put(branch.held === 'drag' ? 'pbdrag' : 'pbranch', still ? 0 : time * 8, x, h, dir)
    if (still) return put(doll.held ? 'phug' : 'psit', blink, x, h)
    put(doll.held ? 'pdrag' : 'prun', time * (doll.held ? 8 : 14), x, h, dir)
  }
  function draw(t: number | undefined, hold: boolean) {
    ctx.clearRect(0, 0, W, TALL)
    if (swing !== undefined) {
      ctx.drawImage(img.swing, swing, BASE - 48)
      const b = ballAt()
      for (let i = 0; i < CHAIN - 4; i++) { ctx.fillStyle = i % 3 ? '#a9adb5' : '#4d5057'; ctx.fillRect(Math.round(swing + 21 + (b.x - swing - 21) * i / CHAIN), BASE - 42 + i, 1, 1) }
      put('ball', 0, b.x, b.h - 5)
    }
    ctx.drawImage(img.mountain, rock, BASE - FLOOR)
    // 山腳的小瀑布和水池
    for (let y = 0; y < 13; y++) for (let x = 0; x < 3; x++) { ctx.fillStyle = (y - Math.floor(time * 9) + x * 2) % 4 ? '#8fd0f0' : '#e6f7ff'; ctx.fillRect(rock + 121 + x, BASE - 14 + y, 1, 1) }
    ctx.fillStyle = '#3f86b8'; ctx.fillRect(rock + 112, BASE - 1, 24, 3)
    ctx.fillStyle = '#8fd0f0'; ctx.fillRect(rock + 114 + Math.floor(time * 2) % 3, BASE - 1, 7, 1); ctx.fillRect(rock + 126 - Math.floor(time * 2) % 3, BASE, 6, 1)

    for (const n of npcs) {
      if (!n.h) shade(n.x, 22)
      const beat = time + n.beat
      if (n.hop || n.path.length) put(n.fur + 'walk', beat * 9, n.x, n.h, n.dir)
      else if (n.eating) put(n.fur + 'eat', beat * 1.5, n.x, n.h, n.dir)
      else put(n.fur + n.pose, n.pose === 'groom' ? beat * 4 : n.pose === 'sit' ? (beat % 4 > 3.7 ? 1 : 0) : beat * .7, n.x, n.h, n.dir)
    }
    put('box', 0, box, 0)
    if (!branch.held) put('branch', 0, branch.x, 0, branch.dir)
    if (!doll.held) put(doll.as, 0, doll.x, doll.h)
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
