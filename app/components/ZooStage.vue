<script setup lang="ts">
// 桌面最下面的猿山：パンチ和娃娃、其他猴子、餵食時間的飼育員
import mountainPng from '~/assets/wallpaper/mountain.png'
import swingPng from '~/assets/wallpaper/swing.png'
import zooPng from '~/assets/wallpaper/zoo.png'
import { TALL, createZoo } from '~/composables/useZoo'

const stage = useTemplateRef('stage')
const canvas = useTemplateRef('canvas')
const spot = useTemplateRef('spot')
const note = ref(false)
let stop = () => {}

const load = (src: string) => new Promise<HTMLImageElement>((done) => {
  const i = new Image()
  i.onload = () => done(i)
  i.src = src
})

onMounted(async () => {
  const [zoo, mountain, swing] = await Promise.all([load(zooPng), load(mountainPng), load(swingPng)])
  if (!canvas.value) return
  const ctx = canvas.value.getContext('2d')!
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  // 網址加 ?feed 可以直接看餵食，不用等到時間
  const ahead = new URLSearchParams(location.search).has('feed') ? (11 * 3600 - (Date.now() / 1000 + 8 * 3600) % 86400) * 1000 : 0
  let scene: ReturnType<typeof createZoo>, scale = 3, before = 0, id = 0

  function build() {
    const width = stage.value!.clientWidth
    scale = width < 760 ? 2 : 3
    canvas.value!.width = Math.ceil(width / scale)
    canvas.value!.height = TALL
    stage.value!.style.setProperty('--s', scale + 'px')
    scene = createZoo(ctx, { zoo, mountain, swing }, canvas.value!.width)
    step(0)
  }
  function step(dt: number) {
    scene.update(Date.now() + ahead, dt, note.value)
    const at = scene.where()
    spot.value!.hidden = !at
    if (!at) { note.value = false; return }
    const x = at.x * scale, w = stage.value!.clientWidth
    spot.value!.style.transform = `translate(${Math.round(x)}px, ${at.y * scale}px)`
    spot.value!.style.setProperty('--shift', Math.round(Math.min(Math.max(0, 150 - x), 150) - Math.max(0, x + 150 - w)) + 'px')
  }
  function loop(now: number) {
    id = requestAnimationFrame(loop)
    if (now - before < 45) return // 一秒約 20 格就好
    const dt = Math.min(.1, (now - before) / 1000)
    before = now
    if (!calm.matches) step(dt)
  }
  build()
  const leave = (e: PointerEvent) => { if (!spot.value!.contains(e.target as Node)) note.value = false } // 手機點別的地方就收起來
  window.addEventListener('resize', build)
  window.addEventListener('pointerdown', leave)
  id = requestAnimationFrame(loop)
  stop = () => { cancelAnimationFrame(id); window.removeEventListener('resize', build); window.removeEventListener('pointerdown', leave) }
})
onUnmounted(() => stop())
</script>

<template>
  <div ref="stage" class="zoo">
    <canvas ref="canvas" aria-hidden="true" />
    <button
      ref="spot" class="punch" :class="{ on: note }" hidden aria-label="日本猴子パンチ"
      @pointerenter="note = true" @pointerleave="note = false" @focus="note = true" @blur="note = false" @click="note = true"
    >
      <span v-show="note" class="bubble">僅此紀念世界的小天使 パンチ<br>2025.7-2026.12</span>
    </button>
  </div>
</template>

<style>
.zoo { position: absolute; inset: auto 0 var(--bar); height: calc(96 * var(--s, 3px)); pointer-events: none }
.zoo canvas { position: absolute; left: 0; bottom: 0; width: auto; height: 100%; image-rendering: pixelated }
.punch { position: absolute; left: 0; top: 0; pointer-events: auto }
.punch.on { z-index: 1 }
.punch::before { content: ""; position: absolute; left: calc(var(--s) * -12); bottom: 0; width: calc(var(--s) * 24); height: calc(var(--s) * 20) }
.punch:focus-visible { outline: none }
.punch:focus-visible::before { outline: 2px dotted #000 }
.punch .bubble { bottom: calc(var(--s) * 24); width: max-content; max-width: none; white-space: nowrap; translate: calc(-50% + var(--shift, 0px)) 0 }
.punch .bubble::after { left: calc(50% - var(--shift, 0px)) }
</style>
