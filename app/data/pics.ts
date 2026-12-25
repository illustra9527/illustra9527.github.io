// 「新資料夾1」裡的圖，檔案在 public/pics/，由 tools/memes.mjs 畫的
export const PICS: { id: string, name: string, h: number, /** 點一下會換成另一張 */ click?: string }[] = [
  { id: 'cry', name: '哭哭貓', h: 48 },
  { id: 'pop', name: '啵啵貓', h: 48, click: 'pop-open' },
  { id: 'table', name: '不想吃菜貓', h: 48 },
  { id: 'banana', name: '香蕉貓', h: 48 },
  { id: 'bread', name: '吐司貓', h: 48 },
  { id: 'bad', name: '我就爛', h: 48 },
  { id: 'long', name: '長長貓', h: 200 },
]
