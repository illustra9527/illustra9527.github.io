# illustra9527 的桌面

我做的網頁和小工具都放在這裡：[打開桌面](https://illustra9527.github.io/)

作品都在左下角的「開始」裡，依分類放好。點一個會打開視窗，看說明、用了什麼技術，再決定要不要打開網頁或去看原始碼。動一下滑鼠，山後面會有一隻貓探頭，可以摸。

畫面下方是紀念日本猴子パンチ的小猿山，每天 11 點和 14 點（台灣時間）飼育員會來餵食。想直接看餵食，在網址後面加 `?feed`。

## 加一個作品

1. 在 `app/data/works.ts` 的清單加一筆，開始選單會跟著出現。
2. 圖示畫在 `app/data/icons.ts`，16×16，一個字是一格像素。也可以用現有的。
3. 拍網頁畫面：`node tools/shots.mjs 作品編號`

要在這個網站裡加新的一頁，在 `app/pages/` 新增檔案就好，檔名就是網址。

## 在自己的電腦上跑

需要 Node.js 22 和 pnpm。

```
pnpm install
pnpm dev
```

## 資料夾

| 位置 | 放什麼 |
|---|---|
| `app/data/` | 作品清單和圖示 |
| `app/components/` | 視窗、開始選單、桌布、塗鴉板 |
| `public/exercise/` | 2019 年起的舊練習，網址維持不變 |
| `tools/` | 畫桌布、貓和猴子、取字型、拍作品畫面的程式 |
| `docs/` | 改版前的企劃，和當時做的七種風格預覽 |

桌布、貓、猴子和「新資料夾1」裡的圖都是程式畫的。改了 `tools/` 裡的 `wallpaper.mjs`、`cat.mjs`、`zoo.mjs` 或 `memes.mjs`，用 `node` 執行那個檔案就會重畫。猴子的動作寫在 `app/composables/useZoo.ts`。

## 使用的素材

字型是[俐方體 11 號](https://github.com/ACh-K/Cubic-11)，採用 SIL Open Font License 1.1，授權全文在 `tools/font/OFL.txt`。
