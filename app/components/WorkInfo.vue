<script setup lang="ts">
import type { Work } from '~/data/works'

defineProps<{ work: Work }>()
</script>

<template>
  <div :class="{ work: work.url || work.code }">
    <a v-if="work.url" class="shot sunken" :href="work.url" target="_blank" rel="noopener" tabindex="-1">
      <img :src="`/shots/${work.id}.webp`" :alt="`${work.name}的畫面`" width="640" height="400">
    </a>
    <div v-else-if="work.code" class="shot sunken">
      <img :src="`/shots/${work.id}.webp`" :alt="`${work.name}的畫面`" width="640" height="400">
    </div>
    <div class="work-text">
      <p>{{ work.text }}</p>
      <p v-if="work.note" class="note">{{ work.note }}</p>
      <dl v-if="work.tech.length">
        <dt>年份</dt><dd>{{ work.year }}</dd>
        <dt>技術</dt><dd>{{ work.tech.join('、') }}</dd>
      </dl>
      <p v-if="work.url || work.code" class="acts">
        <a v-if="work.url" class="btn" :href="work.url" target="_blank" rel="noopener">打開網頁</a>
        <a v-if="work.code" class="btn" :href="work.code" target="_blank" rel="noopener">GitHub</a>
      </p>
    </div>
  </div>
</template>
