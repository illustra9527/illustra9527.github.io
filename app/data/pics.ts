// 「新資料夾1」裡的圖，檔案在 app/assets/pics/，由 tools/memes.mjs 畫的
const files = import.meta.glob<string>('../assets/pics/*.png', { eager: true, import: 'default' })

export const PICS = [
  { id: 'polite', name: '禮貌貓' },
  { id: 'huh', name: 'Huh貓' },
  { id: 'shock', name: '嚇到貓跟難過貓' },
  { id: 'cosmic', name: '宇宙貓' },
  { id: 'scream', name: '尖叫貓' },
  { id: 'table', name: '不想吃菜貓' },
  { id: 'banana', name: '香蕉貓' },
  { id: 'bad', name: '我就爛' },
].map(p => ({ ...p, src: files[`../assets/pics/${p.id}.png`]! }))
