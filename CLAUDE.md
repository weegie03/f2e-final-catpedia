# にゃにこれ Catpedia — 專案規範（組員與 Claude 都必須遵守）

> 這是本專案**唯一的規格書**（舊的《專案開發規格書》已停用並刪除）。寫程式、請 AI 幫忙、送出 commit 之前，都以這份為準。
> 使用 Claude Code 時，Claude 會自動讀取本檔並照著做。
> 規範有疑問或想改，先在群組討論、由組長更新這份文件，不要各自決定。

---

## 1. 專案基本條件

- 期末課程作業：貓咪百科網站，部署在 **GitHub Pages**（`main` 分支）。
- 技術：原生 **HTML5 + CSS3 + JavaScript（ES6+）**，HTML / CSS / JS 分開檔案。
- **禁止**：npm、Webpack、Vite 或任何建置工具。外部資源（字型、Firebase）一律用 CDN 引入。
- 所有路徑一律用 `./` 開頭的**相對路徑**（例如 `./assets/images/xxx.svg`），上線才不會破圖。
- 本機預覽用 VS Code 的 **Live Server**。直接雙擊 HTML 檔會讀不到 JSON 和模組。

## 2. 檔案分工（只改自己負責的檔案）

| 檔案 | 負責 | 備註 |
|---|---|---|
| `index.html`、`css/home.css`、`js/home.js` | 組員 A | 首頁 |
| `knowledge.html`、`css/knowledge.css`、`js/knowledge.js` | 組員 A | 冷知識 |
| `about.html`、`css/about.css` | 組員 A | 關於 |
| `signin.html`、`css/signin.css`、`js/signin.js` | 組員 A | 登入 |
| `breeds.html`、`css/breeds.css`、`js/breeds.js` | 組員 A | 品種總覽（貓咪房間＋全部品種列表），是所有品種頁的入口 |
| 各品種介紹頁（`ragdoll.html`、`css/ragdoll.css`、`js/ragdoll.js`…） | 組員 B | 每個品種一組檔案，檔名用品種 id |
| `cat_game.html`、`css/cat_game.css`、`js/cat_game.js` | 組員 B | 養成遊戲 |
| `css/common.css`、`js/common.js`、`js/i18n.js` | **共用** | 修改前先在群組說，避免衝突 |
| `js/firebase-init.js` | **共用** | Firebase 設定與共用讀寫 |
| `data/breeds.json`、`data/knowledge.json` | **共用** | 欄位規則見第 8 節 |
| `assets/images/` | 共用 | 檔名用英文小寫加連字號，例如 `maine-coon.jpg` |

- 自己頁面專屬的樣式和程式，只寫在自己的 `xxx.css` / `xxx.js`。
- **不要**為了自己的頁面去改 `common.css`。真的需要共用元件，先提出來討論。

## 3. 每一頁的標準範本（照抄，不要漏）

全站的背景、肉球游標、導覽列、頁尾、載入動畫、中英文切換，都來自 `common.css` + `common.js`。**少了任何一行，頁面就會和其他頁不一樣。**

```html
<!DOCTYPE html>
<html lang="zh-Hant-TW">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title data-i18n="breeds.pageTitle">貓咪品種｜にゃにこれ Catpedia</title>
  <link rel="icon" type="image/svg+xml" href="./assets/images/favicon.svg">

  <!-- 字型（只用這兩套） -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Patrick+Hand&family=Zen+Maru+Gothic:wght@400;700&display=swap" rel="stylesheet">

  <!-- 順序固定：common.css 一定在自己的 css 前面，而且後面不能再載入 Bootstrap / Tailwind -->
  <link rel="stylesheet" href="./css/common.css">
  <link rel="stylesheet" href="./css/breeds.css">

  <!-- 順序固定：i18n.js → common.js → 自己的 js，全部加 defer -->
  <script src="./js/i18n.js" defer></script>
  <script src="./js/common.js" defer></script>
  <script src="./js/breeds.js" defer></script>
</head>
<body data-page="breeds">          <!-- index | breeds | knowledge | about | signin；各品種介紹頁也用 breeds -->
  <div class="loader" id="loader"></div>   <!-- 第一次進站的載入動畫 -->
  <div id="site-header"></div>             <!-- 導覽列（common.js 自動產生） -->

  <main id="main">
    <!-- 自己的內容放這裡，用 <section class="section"><div class="container">…</div></section> -->
  </main>

  <div id="site-footer"></div>             <!-- 頁尾（common.js 自動產生） -->
</body>
</html>
```

要用 Firebase 的頁面，自己的 JS 改成 `<script src="./js/xxx.js" type="module"></script>`，再從 `./firebase-init.js` 匯入。

## 4. 視覺規範（Sketch 手繪風 × 奶茶色）

### 4.1 顏色：只能用 CSS 變數
所有顏色都寫成 `var(--變數)`，**禁止**在自己的 CSS 裡寫色碼。全站都是同一個暖棕色相，符合「不超過三種色相」的評分標準。

| 變數 | 色碼 | 用途 |
|---|---|---|
| `--bg-main` | `#FFF8F1` | 網頁主背景 |
| `--bg-alt` | `#F4E6D8` | 分區底色、頁尾 |
| `--surface-paper` | `#FFFDF9` | 卡片、輸入框 |
| `--surface-inset` | `#E6CCB2` | 螢光筆、選取、凹陷區 |
| `--text-primary` | `#4A392D` | 文字、外框線、主要按鈕底 |
| `--text-secondary` | `#6E5848` | 次要文字 |
| `--accent-primary` | `#A57C55` | 重點、選中狀態、強調陰影 |
| `--accent-secondary` | `#C49B84` | 次要裝飾 |
| `--rule` | `#D2BFAC` | 分隔線、一般陰影 |
| `--text-on-accent` | `#FFF8F0` | 深色按鈕上的文字 |

### 4.2 字型與字級
- 字型只有兩套：**Patrick Hand**（英數）＋ **Zen Maru Gothic**（中文），已經設定在 `body`，不用自己再設。
- 字級**全站只能用三種**：`var(--fs-title)` 標題、`var(--fs-sub)` 副標、`var(--fs-body)` 內文。**禁止**另外寫 `font-size: 14px` 這類數值。
- 內文行高 `1.7`（已設定在 `body`）。

### 4.3 線條、圓角、陰影
- 外框：`border: var(--line);`（1.5px 深咖啡實線）
- 圓角：卡片 `var(--radius-card)`，按鈕與標籤 `var(--radius-btn)`
- 陰影：`var(--shadow)`，hover 用 `var(--shadow-hover)`，按下用 `var(--shadow-press)`，主要按鈕用 `var(--shadow-accent)`
- **禁止模糊陰影**（例如 `box-shadow: 0 4px 12px rgba(...)`），只能用硬邊偏移陰影。

### 4.4 直接拿來用的共用元件（不要自己重做一套）
| class | 效果 |
|---|---|
| `.container` | 內容最大寬度 1140px＋左右留白 |
| `.section` | 區塊上下間距 |
| `.section-head` + `.eyebrow` | 區塊標題（小英文眉標＋大標題） |
| `.sketch-card` | 手繪卡片（米白底＋細框＋陰影） |
| `.is-pressable` | 加在可點的卡片上：hover 浮起、按下壓下 |
| `.btn`、`.btn--paper` | 主要按鈕、次要按鈕 |
| `.tag` | 標籤 |
| `.highlight` | 螢光筆底色 |
| `.reveal` | 捲動到畫面時淡入（動態產生的元素要呼叫 `Catpedia.observeReveal(容器)`） |
| `.sr-only` | 只給螢幕閱讀器讀的文字 |

### 4.5 RWD 斷點（必做）
- 電腦 `≥1024px`：卡片 3 欄
- 平板 `768–1023px`：卡片 2 欄
- 手機 `≤767px`：單欄，導覽列自動變成漢堡選單（common 已處理）
- 寫法統一用 `@media (max-width: 1023px)` 和 `@media (max-width: 767px)`。完成後要用 DevTools 的手機模式檢查，**畫面不能左右滑動、不能跑版**。

## 5. 禁止或避免事項（最常出錯的地方）

**禁止**
- ❌ 在自己的 CSS 改 `html`、`body` 的 `background`、`cursor`、`font-family`。這會讓背景和肉球游標消失。
- ❌ 在頁面最外層加有底色的 `div` 把背景蓋住。區塊需要底色時用 `var(--bg-alt)`，而且不要整頁滿版。
- ❌ 寫 `* { cursor: … }` 或在大範圍元素上改游標。
- ❌ 在自己的 CSS 重新定義 `:root` 變數，或新增顏色。
- ❌ 在 `common.css` 後面載入 **Bootstrap 或 Tailwind**：它們會重設背景、字型和按鈕樣式。目前規定**整站不使用** Bootstrap / Tailwind。
- ❌ 寫死色碼、自訂字級、模糊陰影、第三套字型。
- ❌ 使用 `alert()`、`confirm()` 給使用者回饋。改用 `Catpedia.toast('訊息')`。
- ❌ 直接在 HTML 寫中文或英文介面文字卻不加 `data-i18n`（見第 6 節）。
- ❌ 修改不是自己負責的檔案、直接 push 到 `main`。
- ❌ 把 API 金鑰以外的密碼、個人資料、`wireframe稿` 照片 commit 上去。

**避免**
- ⚠️ `!important`：除非是為了蓋掉第三方程式碼，而且要加註解說明。
- ⚠️ 行內樣式 `style="…"`：只在設定 CSS 變數時使用（例如 `style="--delay:.1s"`）。
- ⚠️ 用 `id` 寫樣式：樣式用 class，`id` 留給 JS 和錨點。
- ⚠️ 動畫太長或太花：hover 回饋 0.1–0.2 秒，用 `var(--ease)`。

## 6. 中英文切換（i18n）

- 介面文字一律寫在 `js/i18n.js` 的字典裡，`zh` 和 `en` **兩邊都要加**。key 用頁面當開頭，例如 `breeds.title`、`game.feed`。
- HTML 寫法：
  - 純文字：`<h1 data-i18n="breeds.title">貓咪品種</h1>`
  - 內含標籤：`<h1 data-i18n-html="breeds.titleHtml">…</h1>`
  - 屬性：`<input data-i18n-attr="placeholder:breeds.search|aria-label:breeds.searchLabel">`
- JS 寫法：`Catpedia.t('key', { n: 3 })` 取文字；`Catpedia.L(資料物件, 'summary')` 取資料欄位的目前語言版本（英文版會自動讀 `summary_en`）。
- JS 產生的內容要監聽語言切換，然後重新產生：
  ```js
  document.addEventListener('catpedia:langchange', renderAll);
  ```

## 7. JavaScript 規範

- 每支 JS 用 `(() => { 'use strict'; … })();` 包起來，**不要產生全域變數**。
- 共用工具都在 `window.Catpedia`，直接用，不要自己再寫一套：

| 工具 | 用途 |
|---|---|
| `Catpedia.loadJSON(url)` | 讀 JSON（有快取） |
| `Catpedia.toast(msg, 'success' \| 'error')` | 提示訊息 |
| `Catpedia.t()`、`Catpedia.L()`、`Catpedia.lang` | 多語系 |
| `Catpedia.catSVG(look)` | 畫手繪貓咪（用 breeds.json 的 `look` 欄位） |
| `Catpedia.escapeHTML(str)` | 把資料放進 `innerHTML` 前**一定要先跳脫** |
| `Catpedia.store.get/set/remove` | 安全的 localStorage（無痕模式不會出錯） |
| `Catpedia.observeReveal(el)` | 讓動態產生的 `.reveal` 元素有進場動畫 |
| `Catpedia.reduceMotion()` | 使用者是否偏好減少動態 |

- localStorage 的 key 一律用 `catpedia-` 開頭，例如 `catpedia-game-save`。
- 註解用**繁體中文**，說明「這段在做什麼、為什麼」。
- 讀取資料失敗時要在畫面上告訴使用者，可以用 `Catpedia.loadErrorText()` 的文字，不可以只寫 `console.log`。

## 8. 資料格式（共用 JSON）

### `data/breeds.json`
- 一筆品種的欄位：`id`、`name_zh`、`name_en`、`origin`、`size`、`coat`、`energy`、`shedding`、`summary`、`look`，英文版欄位一律加 `_en`。
- 欄位值只能用以下這些，首頁的篩選選單靠它們運作：
  - `size`：`小型`／`中型`／`中大型`／`大型`
  - `coat`：`短毛`／`長毛`／`無毛`，可以用 `／` 寫多種
  - `energy`：`低`／`中`／`高`
  - `shedding`：`少`／`中`／`多`
- 可以自由**新增**欄位（例如照片、性格分數）；**不要刪除或改名**既有欄位。
- **網站結構**：首頁 → `breeds.html`（品種總覽：貓咪房間＋全部品種卡片）→ 各品種介紹頁（例如 `ragdoll.html`）。
- **做好一個品種介紹頁時，只要改 breeds.json，不用改任何 JS：**
  - 加上 `"page": "./xxx.html"`：首頁貓房間、搜尋、篩選、品種總覽的卡片都會自動連到這一頁。
  - 想讓牠出現在貓咪房間圖裡，再加上 `"scene": { "x": 36, "y": 84, "w": 11, "image": "" }`：`x`、`y` 是貓腳底在圖上的位置（百分比），`w` 是貓的寬度（百分比），`image` 是手繪圖路徑，留空會先用向量貓。
  - 範例見 breeds.json 裡的布偶貓。
- 還沒有介紹頁的品種，連結會指到 `./breeds.html#品種id`，自動捲到品種總覽頁上那張卡片（卡片的 `id` 就是品種 id）。

### `data/knowledge.json`
- `categories`（分類）和 `items`（題目），英文版一樣加 `_en`。

## 9. 互動、動畫與易用性（評分重點）

- 每個可以點的東西都要有 **hover、按下、鍵盤 focus** 三種回饋。用共用的 `.btn`、`.is-pressable` 就有。
- 動作之後要有結果回饋：成功或失敗用 `toast`，載入中顯示文字或轉圈，沒有資料時顯示空狀態說明。
- 使用語意化標籤：`header`、`nav`、`main`、`section`、`article`、`footer`。圖片都要有 `alt`，只有圖示的按鈕要有 `aria-label`。
- 所有功能都要能只用鍵盤操作（Tab、Enter、Esc），手機上的點擊區域至少 44×44px。
- 動畫要尊重系統的「減少動態」設定：`common.css` 已經統一處理，JS 動畫要先檢查 `Catpedia.reduceMotion()`。
- 已有的全站動畫（不要重做、不要關掉）：第一次進站的載入動畫、肉球游標、點擊爪痕、導覽列 hover 名稱、頁尾金句輪播與數字動畫、回頂部。

## 10. Firebase

- 設定和所有登入、讀寫功能都放在 `js/firebase-init.js`。還沒填 `firebaseConfig` 時會自動使用**示範模式**（示範帳號 `demo@catpedia.tw` / `meow1234`）。
- 需要 Firestore 的頁面：`import { getFirebaseApp } from './firebase-init.js';`，Firebase SDK 一樣用 CDN（版本跟 `firebase-init.js` 裡的一致）。
- 目前登入者用 `getCurrentUser()` 取得。

## 11. Git 協作流程

1. 開始工作前先 `git pull`，拿到最新的共用檔。
2. 在**自己的分支**上工作，不要直接改 `main`。
3. commit 訊息用中文寫清楚改了什麼，例如「品種頁：新增篩選與彈跳視窗」。
4. 完成後發 Pull Request 到 `main`，另一位組員看過再合併。
5. 改到共用檔（第 2 節標「共用」的檔案）時，PR 說明要特別寫出來。
6. **不要 commit**：`wireframe稿/` 照片、`.vscode/` 個人設定、測試用暫存檔。

## 12. 送出前的檢查清單

- [ ] 用 Live Server 打開，背景是筆記紙、滑鼠是肉球、導覽列和頁尾都有出現
- [ ] 切換「中 / EN」，所有文字都會變，沒有出現 `breeds.xxx` 這種 key
- [ ] 手機（375px）、平板（768px）、電腦（1280px）都不跑版，也不會左右滑
- [ ] 用 Tab 鍵可以操作所有按鈕，有看得到的焦點框
- [ ] 主控台（F12 → Console）沒有紅字錯誤
- [ ] 沒有寫死的色碼和自訂字級，沒有模糊陰影
- [ ] 只改了自己負責的檔案；有動到共用檔的話，已經通知組員
