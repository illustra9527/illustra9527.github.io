<script setup lang="ts">
import { COLORS, ICONS } from '~/data/icons'

const props = defineProps<{ name: string }>()

// 同一列相鄰、同顏色的格子併成一條
const bars = computed(() => ICONS[props.name]!.split('|').flatMap((row, y) =>
  [...row.matchAll(/([^.])\1*/g)].map(m => ({ x: m.index, y, w: m[0].length, c: COLORS[m[1]!] }))))
</script>

<template>
  <svg class="pixel-icon" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
    <rect v-for="(b, i) in bars" :key="i" :x="b.x" :y="b.y" :width="b.w" height="1" :fill="b.c" />
  </svg>
</template>
