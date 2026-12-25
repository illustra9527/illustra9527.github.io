<script setup lang="ts">
const emit = defineEmits<{ close: [] }>()
const { show } = useWindows()

function go(id: string) {
  show(id)
  emit('close')
}
</script>

<template>
  <nav class="menu bevel" aria-label="開始選單">
    <p class="menu-side" aria-hidden="true">illustra9527</p>
    <ul>
      <MenuGroup @go="go" />
      <li class="line"><button @click="go('paint')"><PixelIcon name="paint" />塗鴉板</button></li>
      <li><button @click="go('calc')"><PixelIcon name="calc" />計算機</button></li>
      <li><button @click="go('about')"><PixelIcon name="cat" />讀我</button></li>
    </ul>
  </nav>
</template>
