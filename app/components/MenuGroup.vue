<script setup lang="ts">
import { GROUPS, WORKS } from '~/data/works'

// 一層選單：先列子分類，再列作品。不給 group 就是最外層
const props = defineProps<{ group?: string }>()
const emit = defineEmits<{ go: [id: string] }>()
const groups = GROUPS.filter(g => g.parent === props.group)
const works = WORKS.filter(w => w.group === props.group)
const open = ref('')
let byMouse = false

// 滑鼠移過去就展開；手機沒有滑鼠，改用點的
function hover(e: PointerEvent, id: string) {
  byMouse = e.pointerType === 'mouse'
  if (byMouse) open.value = id
}
// 用滑鼠點的時候，滑過去就已經展開了，不要又收起來
function toggle(e: MouseEvent, id: string) {
  open.value = open.value === id && !(byMouse && e.detail) ? '' : id // detail 是 0 代表用鍵盤按的
}
</script>

<template>
  <li v-for="g in groups" :key="g.id" class="group" @pointerenter="hover($event, g.id)">
    <button :aria-expanded="open === g.id" @click="toggle($event, g.id)">
      <PixelIcon name="folder" />{{ g.name }}<i class="more" />
    </button>
    <ul v-show="open === g.id" class="sub bevel">
      <MenuGroup :group="g.id" @go="emit('go', $event)" />
    </ul>
  </li>
  <!-- 沒有 JavaScript 時、給搜尋引擎看時，這裡都是一般的連結 -->
  <li v-for="w in works" :key="w.id" @pointerenter="hover($event, '')">
    <a :href="w.url ?? w.code ?? '#'" @click.prevent="emit('go', 'work:' + w.id)"><PixelIcon :name="w.icon" />{{ w.name }}</a>
  </li>
</template>
