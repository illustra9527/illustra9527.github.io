<script setup lang="ts">
import { PICS } from '~/data/pics'

const props = defineProps<{ id: string }>()
const pic = PICS.find(p => p.id === props.id)!
const open = ref(false) // 啵啵貓的嘴巴
</script>

<template>
  <button v-if="pic.click" class="picture sunken" :aria-label="pic.name + '，按一下會張嘴'" @pointerdown="open = true" @pointerup="open = false" @pointerleave="open = false" @keydown.space="open = true" @keyup.space="open = false">
    <img v-show="!open" :src="`/pics/${pic.id}.png`" alt="" width="64" :height="pic.h">
    <img v-show="open" :src="`/pics/${pic.click}.png`" alt="" width="64" :height="pic.h">
  </button>
  <div v-else class="picture sunken"><img :src="`/pics/${pic.id}.png`" :alt="pic.name" width="64" :height="pic.h"></div>
</template>
