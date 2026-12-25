// 「新資料夾1」裡的圖，檔案在 app/assets/pics/，由 tools/memes.mjs 畫的。檔名故意亂取，alt 才是圖的內容
const files = import.meta.glob<string>('../assets/pics/*.png', { eager: true, import: 'default' })

export const PICS = [
  { id: 'polite', name: '111', alt: '禮貌貓' },
  { id: 'huh', name: '222', alt: 'Huh貓' },
  { id: 'shock', name: '333', alt: '嚇到貓跟難過貓' },
  { id: 'cosmic', name: '123', alt: '宇宙貓' },
  { id: 'scream', name: '1234', alt: '尖叫貓' },
  { id: 'table', name: '321', alt: '不想吃菜貓' },
  { id: 'banana', name: '555', alt: '香蕉貓' },
  { id: 'bad', name: '111(1)', alt: '我就爛' },
].map(p => ({ ...p, src: files[`../assets/pics/${p.id}.png`]! }))
