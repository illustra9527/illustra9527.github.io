<script setup lang="ts">
import { GROUPS, WORKS } from '~/data/works'

const props = defineProps<{ group: string }>()
const { show } = useWindows()
const list = [
  ...GROUPS.filter(g => g.parent === props.group).map(g => ({ id: 'folder:' + g.id, name: g.name, icon: 'folder' })),
  ...WORKS.filter(w => w.group === props.group).map(w => ({ id: 'work:' + w.id, name: w.name, icon: w.icon })),
]
</script>

<template>
  <ul class="folder sunken">
    <li v-for="w in list" :key="w.id">
      <button class="ico" @click="show(w.id)">
        <PixelIcon :name="w.icon" /><span>{{ w.name }}</span>
      </button>
    </li>
  </ul>
  <p class="status-line">{{ list.length }} 個項目</p>
</template>
