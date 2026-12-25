<script setup lang="ts">
import { PICS } from '~/data/pics'

const { show } = useWindows()
</script>

<template>
  <ul class="folder sunken">
    <li v-for="p in PICS" :key="p.id">
      <button class="ico" @click="show('pic:' + p.id)">
        <img :src="`/pics/${p.id}.png`" alt="" width="128" height="96"><span>{{ p.name }}.png</span>
      </button>
    </li>
  </ul>
  <p class="status-line">{{ PICS.length }} 個項目</p>
</template>
