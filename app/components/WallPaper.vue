<script setup lang="ts">
// 桌布：天空、貓、地面三層。--p 是一格像素在畫面上的大小，永遠是整數
const cat = useTemplateRef('cat')
const look = ref([0, 0])
const hidden = ref(false)

function follow(e: PointerEvent) {
  const r = cat.value!.getBoundingClientRect()
  const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2)
  const far = Math.hypot(dx, dy) || 1
  look.value = far < r.width / 2 ? [0, 0] : [Math.round(dx / far * 2), Math.round(dy / far * 2)]
}
function duck() {
  hidden.value = true
  setTimeout(() => { hidden.value = false }, 1800)
}

onMounted(() => window.addEventListener('pointermove', follow))
onUnmounted(() => window.removeEventListener('pointermove', follow))
</script>

<template>
  <div class="wall">
    <div class="wall-in">
      <img src="/wallpaper/sky.png" alt="" width="480" height="270">
      <button ref="cat" class="cat" :class="{ hidden }" aria-label="躲在山後面的貓" @click="duck">
        <img src="/wallpaper/cat.png" alt="" width="35" height="24">
        <i v-for="n in 2" :key="n" class="eye" :style="{ '--n': n - 1, '--dx': look[0], '--dy': look[1] }" />
        <i v-for="n in 2" :key="'lid' + n" class="lid" :style="{ '--n': n - 1 }" />
      </button>
      <img class="land" src="/wallpaper/land.png" alt="" width="480" height="270">
    </div>
  </div>
</template>

<style>
.wall { position: absolute; inset: 0; overflow: hidden; background: #5c9bee }
.wall-in {
  --p: max(100vw / 480, 100dvh / 270);
  --p: round(up, max(100vw / 480, 100dvh / 270), 1px);
  position: absolute; right: 0; top: 50%; width: calc(var(--p) * 480); height: calc(var(--p) * 270); transform: translateY(-50%);
}
.wall img { position: absolute; left: 0; top: 0; width: 100%; height: 100%; image-rendering: pixelated; pointer-events: none }
.cat {
  position: absolute; left: calc(var(--p) * 410); top: calc(var(--p) * 131); width: calc(var(--p) * 35); height: calc(var(--p) * 24);
  padding: 0; border: 0; background: none; cursor: pointer;
}
.cat.hidden { translate: 0 calc(var(--p) * 28) }
.cat:focus-visible { outline: 2px dotted #000 }
.eye, .lid { position: absolute; left: calc(var(--p) * (var(--ox) + var(--n) * 15)) }
.eye { --ox: 10; top: calc(var(--p) * 12); width: calc(var(--p) * 3); height: calc(var(--p) * 4); background: #1b1b1b;
  translate: calc(var(--p) * var(--dx)) calc(var(--p) * var(--dy)) }
.eye::after { content: ""; position: absolute; left: 0; top: 0; width: var(--p); height: var(--p); background: #fff }
.lid { --ox: 7; top: calc(var(--p) * 10); width: calc(var(--p) * 9); height: calc(var(--p) * 8); background: linear-gradient(#f0993a 75%, #2a211c 0); opacity: 0 }
@media (prefers-reduced-motion: no-preference) {
  .cat { transition: translate .35s steps(6) }
  .lid { animation: blink 5.5s steps(1) infinite }
}
@keyframes blink { 0% { opacity: 0 } 92% { opacity: 1 } 95% { opacity: 0 } }
@media (max-width: 760px) {
  .wall-in { top: 0; transform: none }
}
</style>
