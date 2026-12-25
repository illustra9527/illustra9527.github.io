<script setup lang="ts">
import { PICS } from '~/data/pics'

const props = defineProps<{ id: string }>()
const pic = PICS.find(p => p.id === props.id)!
</script>

<template>
  <div class="picture sunken"><img :src="pic.src" :alt="pic.name" width="128" height="96"></div>
</template>
