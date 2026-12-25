// 桌面上打開的視窗。編號：作品是 work:<id>，資料夾是 folder:<id>，另外有 paint、calc 和 about
export interface Win { id: string, x: number, y: number, z: number }

const wins = ref<Win[]>([])
let z = 0
let opened = 0

export const isPhone = () => window.matchMedia('(max-width: 760px)').matches

const top = computed(() => wins.value.reduce<Win | undefined>((a, b) => (!a || b.z > a.z ? b : a), undefined)?.id)

function raise(id: string) {
  const w = wins.value.find(w => w.id === id)
  if (w && w.id !== top.value) w.z = ++z
}

function show(id: string, at?: [number, number]) {
  if (wins.value.some(w => w.id === id)) return raise(id)
  const n = at ? 0 : opened++ % 5
  const [x, y] = at ?? (isPhone() ? [0, 16 + n * 14] : [300 + n * 34, 56 + n * 34])
  wins.value.push({ id, x, y, z: ++z })
}

function close(id: string) {
  wins.value = wins.value.filter(w => w.id !== id)
}

export const useWindows = () => ({ wins, top, show, raise, close })
