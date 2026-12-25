<script setup lang="ts">
import type { Win } from '~/composables/useWindows'

const props = defineProps<{ win: Win, title: string, icon: string }>()
const { top, raise, close } = useWindows()
const box = useTemplateRef('box')

// 抓標題列移動，標題列不會跑出畫面
function drag(e: PointerEvent) {
  const bar = e.currentTarget as HTMLElement, w = props.win
  const x0 = e.clientX - w.x, y0 = e.clientY - w.y, desk = box.value!.parentElement!
  bar.setPointerCapture(e.pointerId)
  const move = (e: PointerEvent) => {
    w.x = Math.min(desk.clientWidth - 80, Math.max(80 - box.value!.offsetWidth, e.clientX - x0))
    w.y = Math.min(desk.clientHeight - 40, Math.max(0, e.clientY - y0))
  }
  bar.addEventListener('pointermove', move)
  for (const end of ['pointerup', 'pointercancel']) bar.addEventListener(end, () => bar.removeEventListener('pointermove', move), { once: true })
}

onMounted(() => box.value!.focus({ preventScroll: true }))
</script>

<template>
  <section
    ref="box" class="win bevel" :class="{ top: top === win.id }" :aria-label="title" tabindex="-1"
    :style="{ transform: `translate(${win.x}px, ${win.y}px)`, zIndex: win.z }"
    @pointerdown.capture="raise(win.id)" @focusin="raise(win.id)" @keydown.esc="close(win.id)"
  >
    <header @pointerdown="drag">
      <PixelIcon :name="icon" />
      <h2>{{ title }}</h2>
      <button class="btn" aria-label="關閉" @pointerdown.stop @click="close(win.id)">×</button>
    </header>
    <div class="win-body">
      <slot />
    </div>
  </section>
</template>
