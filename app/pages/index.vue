<script setup lang="ts">
import { FEATURED, GROUPS, WORKS } from '~/data/works'

const { wins, top, show, raise } = useWindows()
const menu = ref(false)
const start = useTemplateRef('start')
const time = ref('')

const work = (id: string) => WORKS.find(w => w.id === id)!
const icons = [
  { id: 'about', name: '讀我', icon: 'cat' },
  ...FEATURED.map(id => ({ id: 'work:' + id, name: work(id).name, icon: work(id).icon })),
  { id: 'paint', name: '塗鴉板', icon: 'paint' },
  { id: 'calc', name: '計算機', icon: 'calc' },
  ...GROUPS.filter(g => !g.parent).map(g => ({ id: 'folder:' + g.id, name: g.name, icon: 'folder' })),
]
// 視窗編號 → 標題和圖示
function face(id: string) {
  const [kind, key] = id.split(':') as [string, string]
  if (kind === 'work') return work(key)
  if (kind === 'folder') return { name: GROUPS.find(g => g.id === key)!.name, icon: 'folder' }
  return icons.find(i => i.id === id)!
}

function tick() {
  const d = new Date(), h = d.getHours()
  time.value = `${h < 12 ? '上午' : '下午'} ${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`
}
let clock: ReturnType<typeof setInterval>
onMounted(() => {
  tick()
  clock = setInterval(tick, 5000)
  if (!isPhone() && !wins.value.length) show('work:sketch', [Math.min(330, window.innerWidth - 700), 70])
})
onUnmounted(() => clearInterval(clock))

const title = 'illustra9527 的桌面'
const description = '我做的網頁和小工具：素描光影觀察台、抹茶保存指南、猜數字，還有 2019 年以來的練習和歷年作品集。'
useSeoMeta({
  title, description, ogTitle: title, ogDescription: description, ogType: 'website', ogLocale: 'zh_TW',
  ogUrl: 'https://illustra9527.github.io/', ogImage: 'https://illustra9527.github.io/og.png', twitterCard: 'summary_large_image',
})
</script>

<template>
  <main class="desk" @pointerdown="menu = false">
    <WallPaper />
    <h1>illustra9527 的桌面</h1>
    <ZooStage />
    <ul class="icons">
      <li v-for="i in icons" :key="i.id" :class="{ next: i.id === 'folder:' + GROUPS[0]!.id }">
        <button class="ico" @click="show(i.id)"><PixelIcon :name="i.icon" /><span>{{ i.name }}</span></button>
      </li>
    </ul>

    <div class="wins">
      <DeskWindow v-for="w in wins" :key="w.id" :win="w" :title="face(w.id).name" :icon="face(w.id).icon" :class="'is-' + w.id.split(':')[0]">
        <WorkInfo v-if="w.id.startsWith('work:')" :work="work(w.id.slice(5))" />
        <FolderView v-else-if="w.id.startsWith('folder:')" :group="w.id.slice(7)" />
        <PaintPad v-else-if="w.id === 'paint'" />
        <CalcPad v-else-if="w.id === 'calc'" />
        <AboutInfo v-else />
      </DeskWindow>
    </div>

    <div class="bar" @pointerdown.stop @keydown.esc="menu = false; start!.focus()">
      <button ref="start" class="btn start" :class="{ on: menu }" :aria-expanded="menu" @click="menu = !menu"><PixelIcon name="cat" />開始</button>
      <StartMenu v-show="menu" @close="menu = false" />
      <div class="tasks">
        <button v-for="w in wins" :key="w.id" class="btn" :class="{ on: top === w.id }" @click="raise(w.id)">
          <PixelIcon :name="face(w.id).icon" /><span>{{ face(w.id).name }}</span>
        </button>
      </div>
      <time>{{ time }}</time>
    </div>
  </main>
</template>
