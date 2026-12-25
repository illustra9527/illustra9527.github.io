<script setup lang="ts">
const KEYS = ['C', '±', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '←', '=']
const SPOKEN: Record<string, string> = { 'C': '清除', '±': '變號', '%': '百分比', '÷': '除', '×': '乘', '−': '減', '+': '加', '←': '刪一個字', '=': '等於', '.': '小數點' }
const FROM: Record<string, string> = { '/': '÷', '*': '×', '-': '−', 'Enter': '=', 'Backspace': '←', 'Delete': 'C', 'c': 'C' }

const shown = ref('0')
let left: number | undefined // 運算符號左邊的數
let sign = ''
let again: [string, number] | undefined // 一直按等於，就重複上一次的運算
let fresh = true // 下一個數字要重新開始打

// 小數運算會有很小的誤差（0.1 + 0.2），留 12 位就好
const tidy = (n: number) => {
  if (!Number.isFinite(n)) return '不能除以零'
  const s = String(Number(n.toPrecision(12)))
  return s.length > 14 ? n.toExponential(7) : s
}
const count = (a: number, op: string, b: number) => (op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b)

function press(k: string) {
  if (k === 'C' || Number.isNaN(Number(shown.value))) {
    shown.value = '0'; left = undefined; sign = ''; again = undefined; fresh = true
    if (k === 'C') return
  }
  const n = Number(shown.value)
  if (/[\d.]/.test(k)) {
    if (fresh) shown.value = '0'
    fresh = false
    if (k === '.' ? shown.value.includes('.') : shown.value.replace(/\D/g, '').length >= 12) return
    shown.value = shown.value === '0' && k !== '.' ? k : shown.value + k
  } else if (k === '←') {
    if (!fresh) shown.value = shown.value.replace(/^-?.$|.$/, '') || '0'
  } else if (k === '±') shown.value = tidy(-n || 0)
  else if (k === '%') shown.value = tidy(n / 100)
  else if (k === '=') {
    if (sign && left !== undefined) again = [sign, n]
    if (again) shown.value = tidy(count(sign && left !== undefined ? left : n, ...again))
    left = undefined; sign = ''; fresh = true
  } else {
    if (sign && left !== undefined && !fresh) shown.value = tidy(count(left, sign, n))
    left = Number(shown.value); sign = k; fresh = true
  }
}

// 視窗在最上面時可以直接用鍵盤打
const { top } = useWindows()
function type(e: KeyboardEvent) {
  const k = FROM[e.key] ?? e.key
  const el = document.activeElement
  if (el && el !== document.body && !el.closest('.is-calc')) return // 正在操作別的東西
  if (top.value !== 'calc' || e.metaKey || e.ctrlKey || e.altKey || !KEYS.includes(k)) return
  e.preventDefault()
  press(k)
}
onMounted(() => window.addEventListener('keydown', type))
onUnmounted(() => window.removeEventListener('keydown', type))
</script>

<template>
  <div class="calc">
    <output class="sunken">{{ shown }}</output>
    <button v-for="k in KEYS" :key="k" class="btn" :class="{ op: '÷×−+='.includes(k) }" :aria-label="SPOKEN[k]" @click="press(k)">{{ k }}</button>
  </div>
</template>
