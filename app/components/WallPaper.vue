<script setup lang="ts">
// 桌布：天空、貓、地面三層。--p 是一格像素在畫面上的大小，永遠是整數
// 貓的手伸到山前面時畫在最上層，所以貓有前後兩張畫布。畫布蓋住桌布上 (LEFT, TOP) 開始的一塊
import catPng from '~/assets/wallpaper/cat.png'

const LEFT = 366, TOP = 92, W = 114, H = 92
const HEAD = [428, 145] as const // 頭的中心
const RIDGE = 154 // 貓前面那座山的山頂
const CELL = 52

const wall = useTemplateRef('wall')
const back = useTemplateRef('back')
const front = useTemplateRef('front')
const cat = useTemplateRef('cat')
const petting = ref(false)
let stop = () => {}

onMounted(() => {
  const img = new Image()
  img.src = catPng
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const [far, near] = [back.value!, front.value!].map(c => c.getContext('2d')!) as [CanvasRenderingContext2D, CanvasRenderingContext2D]
  let mouse: [number, number] | undefined // 滑鼠在桌布上的位置
  let touch = false
  let up = 0 // 0 躲在山後面，1 完全出來
  let since = 0 // 滑鼠第一次移動的時間
  let before = 0, id = 0

  function follow(e: PointerEvent) {
    const r = wall.value!.getBoundingClientRect(), p = r.width / 480
    mouse = [(e.clientX - r.left) / p, (e.clientY - r.top) / p]
    touch = e.pointerType === 'touch'
    since ||= performance.now()
  }

  const leave = (e: PointerEvent) => { if (!cat.value!.contains(e.target as Node)) petting.value = false } // 手機點別的地方就收起來

  const dot = (c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) => {
    c.fillStyle = color
    for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) if ((i - x) ** 2 + (j - y) ** 2 <= r * r) c.fillRect(i - LEFT, j - TOP, 1, 1)
  }
  // 出手打：從山後面伸出來，往滑鼠的方向揮
  function swat(now: number) {
    const [mx, my] = mouse!, sx = HEAD[0] + (mx < HEAD[0] ? -15 : 15), over = my > RIDGE
    const sy = over ? RIDGE : RIDGE + 6, c = over ? near : far
    const beat = (now / 620) % 1, reach = calm.matches ? .9 : beat < .3 ? .45 + beat / .3 * .55 : beat < .5 ? 1 : 1 - (beat - .5) * 1.1
    const dx = mx - sx, dy = my - sy, far1 = Math.hypot(dx, dy) || 1, len = Math.min(36, far1) * reach
    const x = Math.round(sx + dx / far1 * len), y = Math.round(sy + dy / far1 * len)
    for (const [r, color] of [[4.3, '#2b1d16'], [3.3, '#f4efe8']] as const) {
      for (let k = 0; k <= 1; k += .04) dot(c, sx + (x - sx) * k, sy + (y - sy) * k, r, color)
      dot(c, x, y, r + 1.4, color)
    }
    dot(c, x, y - 1, 2.6, '#ffffff')
    c.fillStyle = '#2b1d16' // 腳趾的縫
    const [ux, uy] = [dx / far1, dy / far1]
    for (const s of [-1.6, 1.6]) for (const d of [3, 4]) c.fillRect(Math.round(x + ux * d - uy * s) - LEFT, Math.round(y + uy * d + ux * s) - TOP, 1, 1)
  }

  function draw(now: number) {
    far.clearRect(0, 0, W, H)
    near.clearRect(0, 0, W, H)
    if (!up || !mouse) return
    const pet = petting.value, d = Math.hypot(mouse[0] - HEAD[0], mouse[1] - HEAD[1])
    const awake = up === 1 && !touch
    const hunt = pet || (awake && d < 66) // 狩獵狀態：飛機耳、瞳孔放大
    const rub = pet && !calm.matches ? Math.sin(now / 170) : 0
    const x = HEAD[0] - CELL / 2, y = HEAD[1] - 27 + Math.round((1 - up) * 38) + (rub > .3 ? 1 : 0)
    if (awake && !pet && d < 42) swat(now)

    const shut = !hunt && now % 5200 > 5030
    far.drawImage(img, ((hunt ? 2 : 0) + (shut ? 1 : 0)) * CELL, 0, CELL, CELL, x - LEFT, y - TOP, CELL, CELL)
    // 摸頭時手跟著滑鼠；手機沒有滑鼠，手自己在頭上來回摸
    const hand = touch || !d ? [HEAD[0] + Math.sin(now / 340) * 9, HEAD[1] - 11] as const : mouse
    if (!shut) for (const side of [-7.5, 7.5]) {
      const ex = x + 26 + side, ey = y + 25, to = pet ? hand : mouse
      const vx = to[0] - ex, vy = to[1] - ey, v = Math.hypot(vx, vy) || 1, far2 = Math.min(1, v / 9)
      const r = hunt ? 1 : 2, px = Math.round(ex + vx / v * far2 * r), py = Math.round(ey + vy / v * far2 * r)
      far.fillStyle = '#17110d'
      if (hunt) { far.fillRect(px - 2 - LEFT, py - 1 - TOP, 5, 4); far.fillRect(px - 1 - LEFT, py - 2 - TOP, 3, 6) } else { far.fillRect(px - LEFT, py - 2 - TOP, 1, 5); far.fillRect(px - 1 - LEFT, py - 1 - TOP, 2, 3) }
      far.fillStyle = '#fff'
      far.fillRect(px - 1 - LEFT, py - 1 - TOP, 1, 1)
      if (hunt) far.fillRect(px - LEFT, py - 1 - TOP, 1, 1)
    }
    if (pet) near.drawImage(img, 4 * CELL, 0, CELL, CELL, Math.round(hand[0] + rub * 2 - 18 - LEFT), Math.round(hand[1] - 28 - TOP), CELL, CELL)
  }
  function loop(now: number) {
    id = requestAnimationFrame(loop)
    if (now - before < 60) return
    before = now
    // 動了滑鼠之後等一下，再花三秒多慢慢探頭
    if (since && up < 1) up = calm.matches ? 1 : Math.min(1, Math.max(0, (now - since - 700) / 3400))
    draw(now)
  }
  window.addEventListener('pointermove', follow)
  window.addEventListener('pointerdown', follow)
  window.addEventListener('pointerdown', leave)
  id = requestAnimationFrame(loop)
  stop = () => { cancelAnimationFrame(id); window.removeEventListener('pointermove', follow); window.removeEventListener('pointerdown', follow); window.removeEventListener('pointerdown', leave) }
})
onUnmounted(() => stop())

const box = { left: `calc(var(--p) * ${LEFT})`, top: `calc(var(--p) * ${TOP})`, width: `calc(var(--p) * ${W})`, height: `calc(var(--p) * ${H})` }
</script>

<template>
  <div class="wall">
    <div ref="wall" class="wall-in">
      <img src="~/assets/wallpaper/sky.png" alt="" width="480" height="270">
      <canvas ref="back" :width="W" :height="H" :style="box" aria-hidden="true" />
      <img src="~/assets/wallpaper/land.png" alt="" width="480" height="270">
      <canvas ref="front" :width="W" :height="H" :style="box" aria-hidden="true" />
      <button
        ref="cat" class="cat" aria-label="躲在山後面的貓，摸摸牠"
        @pointerenter="petting = true" @pointerleave="petting = false" @focus="petting = true" @blur="petting = false" @click="petting = true"
      >
        <span v-show="petting" class="bubble tomb">
          <PixelIcon name="tomb" />
          <span>僅此紀念我的貓<br>名字：哈士奇，字阿肥。喵<br>乳名：拉屎奇<br>2010~2023.3</span>
        </span>
      </button>
    </div>
  </div>
</template>

<style>
.wall { position: absolute; inset: 0; overflow: hidden; background: #5c9bee }
.wall-in {
  --p: max(100vw / 480, 100dvh / 270);
  --p: round(up, max(100vw / 480, 100dvh / 270), 1px);
  position: absolute; right: 0; top: calc(50% - var(--p) * 135); width: calc(var(--p) * 480); height: calc(var(--p) * 270);
}
.wall img, .wall canvas { position: absolute; image-rendering: pixelated; pointer-events: none }
.wall img { left: 0; top: 0; width: 100%; height: 100% }
.cat {
  position: absolute; left: calc(var(--p) * 412); top: calc(var(--p) * 131); width: calc(var(--p) * 32); height: calc(var(--p) * 23);
  cursor: none; -webkit-tap-highlight-color: transparent;
}
.cat:focus-visible { outline: 2px dotted #000 }
.tomb { z-index: 1; display: flex; align-items: center; gap: 14px; bottom: calc(100% + var(--p) * 9); left: 50%; width: max-content; translate: -50% 0; line-height: 1.5 }
.tomb .pixel-icon { width: 64px; height: 64px }

/* 像素泡泡 */
.bubble {
  position: absolute; padding: 9px 14px; background: #fff; color: var(--ink); text-align: left; cursor: default; pointer-events: none;
  box-shadow: 0 -3px #1b1b1b, 0 3px #1b1b1b, -3px 0 #1b1b1b, 3px 0 #1b1b1b;
}
.bubble::after {
  content: ""; position: absolute; left: 50%; top: 100%; width: 15px; height: 12px; margin-left: -7px;
  background: linear-gradient(#fff, #fff) 3px 0 / 9px 3px, linear-gradient(#fff, #fff) 6px 3px / 3px 3px, linear-gradient(#1b1b1b, #1b1b1b) 0 0 / 15px 6px, linear-gradient(#1b1b1b, #1b1b1b) 3px 6px / 9px 3px, linear-gradient(#1b1b1b, #1b1b1b) 6px 9px / 3px 3px;
  background-repeat: no-repeat;
}
@media (max-width: 760px) {
  .wall-in { top: 0 }
}
</style>
