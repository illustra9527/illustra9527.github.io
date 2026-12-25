<script setup lang="ts">
const INKS = [['黑', '#1b1b1b'], ['灰', '#7d7d7d'], ['紅', '#c92a1e'], ['橘', '#f28a1c'], ['黃', '#ffd94a'], ['綠', '#3f8a2e'], ['藍', '#2f6fd0'], ['白', '#ffffff']] as const
const W = 290, H = 210
const pad = useTemplateRef('pad')
const ink = ref<string>(INKS[0][1])
let pen: CanvasRenderingContext2D
let drawing = false

function clear() {
  pen.fillStyle = '#fff'
  pen.fillRect(0, 0, W, H)
}
function at(e: PointerEvent): [number, number] {
  const r = pad.value!.getBoundingClientRect()
  return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]
}
function down(e: PointerEvent) {
  drawing = true
  pad.value!.setPointerCapture(e.pointerId)
  const [x, y] = at(e)
  pen.strokeStyle = ink.value
  pen.beginPath()
  pen.moveTo(x, y)
  pen.lineTo(x + .1, y)
  pen.stroke()
}
function move(e: PointerEvent) {
  if (!drawing) return
  pen.lineTo(...at(e))
  pen.stroke()
}

onMounted(() => {
  pen = pad.value!.getContext('2d')!
  pen.lineWidth = 4
  pen.lineCap = pen.lineJoin = 'round'
  clear()
})
</script>

<template>
  <div class="paint">
    <div class="inks">
      <button v-for="[name, c] in INKS" :key="c" class="btn" :class="{ on: ink === c }" :style="{ background: c }" :aria-label="name" :aria-pressed="ink === c" @click="ink = c" />
      <button class="btn clear" @click="clear">清空</button>
    </div>
    <canvas ref="pad" class="sunken" :width="W" :height="H" aria-label="塗鴉板" @pointerdown="down" @pointermove="move" @pointerup="drawing = false" @pointercancel="drawing = false" />
  </div>
</template>
