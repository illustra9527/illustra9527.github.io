// 作品清單。新增作品只要在這裡加一筆，桌面、資料夾和開始選單都會跟著出現。
// 網頁畫面放 public/shots/<id>.webp，圖示畫在 icons.ts。
export interface Work {
  id: string
  name: string
  year: string
  group: string
  text: string
  tech: string[]
  /** 網頁網址，還沒做好的就不寫 */
  url?: string
  /** GitHub 網址，沒有公開的就不寫 */
  code?: string
  /** 過期、舊版本之類要先講的事 */
  note?: string
  icon: string
}

export interface Group { id: string, name: string, /** 放在哪個分類底下 */ parent?: string }

export const GROUPS: Group[] = [
  { id: 'me', name: '關於我' },
  { id: 'now', name: '現在的我', parent: 'me' },
  { id: 'past', name: '歷年的我', parent: 'me' },
  { id: 'tool', name: '工具' },
  { id: 'game', name: '遊戲' },
  { id: 'site', name: '幫人做的網站' },
  { id: 'note', name: '指南與筆記' },
  { id: 'practice', name: '練習與仿刻' },
]

const page = 'https://illustra9527.github.io/'
const repo = 'https://github.com/illustra9527/'

export const WORKS: Work[] = [
  {
    id: 'sketch', name: '素描光影觀察台', year: '2026', group: 'tool', icon: 'sketch',
    text: '練素描用的。轉動燈光，看石膏、水果和靜物的明暗怎麼變，還有五大調猜題和計時作畫。',
    tech: ['TypeScript', 'WebGPU', 'Vite'],
    url: page + 'sketch-light/', code: repo + 'sketch-light',
  },
  {
    id: 'figure', name: '人體構造觀察台', year: '2026', group: 'tool', icon: 'figure',
    text: '練人體速寫用的。選姿勢或手勢，把鏡頭繞到想看的角度，看動態、透視和明暗。也可以換成方塊，或讓它自動換姿勢連續畫。',
    tech: ['TypeScript', 'WebGPU', 'Vite', 'Blender'],
    url: page + 'figure-light/', code: repo + 'figure-light',
  },
  {
    id: 'status', name: 'Claude 用量狀態列', year: '2026', group: 'tool', icon: 'status',
    text: '在終端機裡看 Claude Code 的方案還剩多少可以用，不必另外開網頁查。',
    tech: ['JavaScript', 'Node.js'],
    code: repo + 'claude-usage-statusline',
  },
  {
    id: 'punch', name: 'パンチ的猿山', year: '2026', group: 'tool', icon: 'punch',
    text: '裝到電腦的 Chrome，小猴子パンチ就會在你打開的網頁底部走動。也有網頁版，還有他的年表。',
    note: '非官方的紀念作品，和市川市動植物園無關。',
    tech: ['TypeScript', 'Canvas 2D', 'Chrome 套件', 'Vite'],
    url: page + 'punch-monkey/', code: repo + 'punch-monkey',
  },
  {
    id: 'ou', name: '點點卡回饋試算', year: '2022', group: 'tool', icon: 'card',
    text: '填這個月的消費，算信用卡可以拿到多少回饋。',
    note: '這是 2022 年版本。銀行的回饋方案後來改過，算出來的數字只能當紀錄看。',
    tech: ['Nuxt 2', 'Vue 2', 'Element UI'],
    url: page + 'skbank-ou-offer/', code: repo + 'skbank-ou-offer',
  },
  {
    id: 'tdee', name: 'TDEE 計算', year: '2021', group: 'tool', icon: 'fire',
    text: '填身高體重，算一天大概要吃多少熱量。那時候網路上的計算機都不太方便，所以自己寫了一個。',
    tech: ['Vue 2', 'Element UI'],
    url: page + 'portfolio2021/#/tdee', code: repo + 'portfolio2021',
  },
  {
    id: 'guess', name: '猜數字（2021）', year: '2021', group: 'game', icon: 'guess',
    text: '從 0 到 100 猜一個數。簡單模式不限次數，困難模式只能猜五次。',
    tech: ['Vue 2', 'Element UI'],
    url: page + 'portfolio2021/#/game', code: repo + 'portfolio2021',
  },
  {
    id: 'guess2019', name: '猜數字（2019）', year: '2019', group: 'game', icon: 'guess',
    text: '猜數字的第一個版本，剛學 JavaScript 時寫的。',
    tech: ['HTML', 'CSS', 'JavaScript'],
    url: page + 'exercise/20191102_GuessNumberGame.html', code: repo + 'illustra9527.github.io',
  },
  {
    id: 'cingsin', name: '清新金屬', year: '2026', group: 'site', icon: 'metal',
    text: '幫朋友的公司做的官方網站，支援多語系。',
    note: '原始碼沒有公開。',
    tech: ['Nuxt 4', 'Element Plus', 'Tailwind CSS'],
    url: 'https://cingsin-metals.com/',
  },
  {
    id: 'food', name: '嘉惠美食', year: '2021', group: 'site', icon: 'bento',
    text: '疫情那年朋友開始賣手工料理，幫忙做的一頁式產品介紹，從零到上線大約一個小時。',
    note: '這是 2021 年的舊版本，品項和價格都不是現在的。',
    tech: ['Bootstrap 5', 'jQuery', 'Swiper'],
    url: page + 'food-page/', code: repo + 'food-page',
  },
  {
    id: 'matcha', name: '抹茶保存指南', year: '2026', group: 'note', icon: 'matcha',
    text: '抹茶粉怎麼保存、怎麼泡，才不會走味。',
    tech: ['Nuxt 4', 'Vue 3'],
    url: page + 'matcha-guide/', code: repo + 'matcha-guide',
  },
  {
    id: 'notes', name: '前端筆記', year: '2024', group: 'note', icon: 'notes',
    text: '學 Vue、TypeScript 和 VitePress 時記下來的筆記。',
    tech: ['VitePress'],
    url: page + 'notes_book/', code: repo + 'notes_book',
  },
  {
    id: 'todo', name: 'TodoList（2021）', year: '2021', group: 'practice', icon: 'todo',
    text: '待辦清單，可以新增、編輯、打勾和刪除，也能只看做完或沒做完的。資料用 Vuex 管理。',
    note: '沒有存檔，重新整理就會回到一開始的樣子。',
    tech: ['Vue 2', 'Vuex', 'Element UI'],
    url: page + 'portfolio2021/#/todo', code: repo + 'portfolio2021',
  },
  {
    id: 'burger', name: '丹丹漢堡購物網站', year: '2020', group: 'practice', icon: 'burger',
    text: '太喜歡丹丹漢堡，專題就做了它的購物網站。會員、購物車、綠界結帳到後台訂單管理都有。',
    note: '個人練習，和丹丹漢堡沒有關係。原本要有伺服器才能跑，現在放的是看得到、點得動的展示版，不會真的下單。',
    tech: ['Laravel 6', 'Bootstrap 4', 'SCSS', 'jQuery'],
    url: page + 'ddBuger/', code: repo + 'ddBuger',
  },
  {
    id: 'fluent', name: 'Fluent Design 仿刻', year: '2019', group: 'practice', icon: 'layers',
    text: '照著微軟 Fluent Design 的首頁做一遍，沒有用任何排版套件。',
    note: '仿刻練習，和微軟沒有關係。',
    tech: ['HTML', 'CSS', 'jQuery'],
    url: page + 'FluentDesign/', code: repo + 'FluentDesign',
  },
  {
    id: 'microsoft', name: '微軟官網仿刻', year: '2019', group: 'practice', icon: 'page',
    text: '照著 2019 年的微軟官網首頁做一遍，練習 Bootstrap 排版。',
    note: '仿刻練習，和微軟沒有關係。',
    tech: ['Bootstrap 4', 'SCSS', 'Swiper'],
    url: page + 'Microsoft-official-website/', code: repo + 'Microsoft-official-website',
  },
  {
    id: 'shark', name: '鯊魚介紹頁', year: '2019', group: 'practice', icon: 'shark',
    text: '介紹鯊魚和牠們的處境，希望大家一起保護快要消失的動物。用排版工具 Mobirise 做的。',
    tech: ['Mobirise', 'Bootstrap 4'],
    url: page + 'Shark/', code: repo + 'Shark',
  },
  {
    id: 'portfolio2026', name: '作品集 2026', year: '2026', group: 'now', icon: 'frame',
    text: '新版還在做，做好會放在這裡。',
    tech: [],
  },
  {
    id: 'portfolio2021', name: '作品集 2021', year: '2021', group: 'past', icon: 'frame',
    text: '第二版作品集。TDEE 計算、猜數字和待辦清單都在裡面。',
    tech: ['Vue 2', 'Vuex', 'Vue Router', 'Element UI'],
    url: page + 'portfolio2021/', code: repo + 'portfolio2021',
  },
  {
    id: 'portfolio2020', name: '作品集 2020', year: '2020', group: 'past', icon: 'frame',
    text: '第一版作品集，除了網頁也放了平面設計和海報。',
    tech: ['Bootstrap 4', 'SCSS', 'jQuery', 'Swiper'],
    url: page + 'portfolio/', code: repo + 'portfolio',
  },
]

/** 直接放在桌面上的作品，其他的收在資料夾裡 */
