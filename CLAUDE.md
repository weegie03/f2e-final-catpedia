# にゃにこれ Catpedia — 專案規範（組員與 Claude 都必須遵守）

> 這是本專案**唯一的規格書**，依照老師的《期末報告說明》技術要求撰寫（Vite + React）。
> 寫程式、請 AI 幫忙、送出 commit 之前，都以這份為準。使用 Claude Code 時，Claude 會自動讀取本檔。
> 規範有疑問或想改，先在群組討論、由組長更新這份文件，不要各自決定。
> 舊版（原生 HTML/CSS/JS，期中風格）整份放在 `legacy/`，只當作**移植參考**，不再修改。

---

## 1. 老師的要求與本專案的對應

| 老師要求 | 本專案做法 | 位置 |
|---|---|---|
| 用 Vite 建立專案 | Vite + React 19 | `vite.config.js` |
| 依範例的檔案結構，用 CSS Module 元件化 | 每個元件、每頁一個資料夾，樣式一律 `Xxx.module.css` | `src/components/`、`src/pages/` |
| 動態網頁（記錄操作或後台資料） | 會員登入、收藏品種、遊戲紀錄存到 Firebase（未設定時存瀏覽器） | `src/api/` |
| RWD（至少 Mobile / Desktop） | 電腦 3 欄（品種總覽 4 欄）、平板 2 欄、手機 1 欄，手機漢堡選單 | 見第 6.5 節 |
| React-Router-Dom 至少 4 個頁面網址 | 9 條路由（見第 4 節） | `src/App.jsx` |
| 任何動畫設計 | Framer Motion（篩選、換頁、進場）＋ CSS 動畫（載入、爪痕） | — |
| useState 與 Redux 管理前端狀態 | 語言、登入者、遊戲進度用 Redux；單一元件的小狀態用 useState | `src/store/` |
| react-query 管理後端狀態 | 品種 JSON、收藏、遊戲紀錄、登入動作 | `src/api/queries.js` |
| Git 管理版本 | 第 12 節流程 | — |
| 加分：帳號管理 | 登入 / 註冊 / 登出（Firebase Auth 或示範模式） | `src/pages/SignInPage/` |
| 加分：登入後的個人化 UI | 「我的貓窩」：收藏的品種＋遊戲紀錄 | `src/pages/ProfilePage/` |
| 加分：PWA 離線功能 | vite-plugin-pwa，離線也能開站、看品種資料 | `vite.config.js` |
| 加分：Framer Motion layout animation | 品種篩選、取消收藏時卡片滑動補位 | `BreedsPage`、`ProfilePage` |
| 設計：字級、字型、色相各不超過三種 | 見第 6 節 | `src/styles/tokens.css` |

## 2. 開發環境與指令

1. 安裝 **Node.js LTS**（https://nodejs.org，下載 LTS 版安裝檔，一路下一步）。
2. 第一次拿到專案：在專案資料夾開終端機，執行 `npm install`。
3. 常用指令：

| 指令 | 用途 |
|---|---|
| `npm run dev` | 本機開發，打開 http://localhost:5173/f2e-final-catpedia/ （終端機會顯示，按住 Ctrl 點網址），存檔會自動更新 |
| `npm run build` | 打包成正式版到 `dist/`，**發 PR 前一定要跑一次確認沒有錯誤** |
| `npm run preview` | 預覽打包後的正式版（測試 PWA 離線功能要用這個） |

- **不再使用** Live Server，也不要直接雙擊 HTML 檔。
- 部署：合併到 `main` 後，GitHub Actions 會自動 build 並發布到 GitHub Pages（`.github/workflows/deploy.yml`）。
- `package-lock.json` 要 commit；`node_modules/`、`dist/` 不要 commit（已寫在 `.gitignore`）。
- 新增套件前先在群組討論，不要各自 `npm install` 新東西。**整站不使用** Bootstrap、Tailwind、其他 UI 元件庫。

## 3. 資料夾結構

```
index.html                 Vite 入口（只有字型和 <div id="root">，不要放內容）
public/                    不經過打包、原樣複製的檔案
  assets/images/           圖片（檔名英文小寫加連字號，例如 ragdoll-seal.jpg）
  data/breeds.json         品種資料
  data/knowledge.json      冷知識資料
src/
  main.jsx                 進入點：掛上 Redux、react-query、Toast、PWA
  App.jsx                  路由表
  styles/                  全站共用樣式（tokens / base / ui），只有組長改
  i18n/                    中英文字典 dictionary.js、useI18n()
  store/                   Redux（前端狀態）
  api/                     Firebase、登入、會員資料、react-query hooks（後端狀態）
  hooks/                   共用 hook（usePageTitle、useOnlineStatus、useScratch）
  utils/                   小工具（storage、asset()、breedFilters）
  components/元件名/        共用元件：元件名.jsx ＋ 元件名.module.css
  pages/頁面名/             頁面：頁面名.jsx ＋ 頁面名.module.css
  pages/BreedDetailPage/breedDetailConfigs.js   有完整介紹頁的品種設定
  pages/GamePage/gameConfigs.js                 各品種養成遊戲的題目設定
legacy/                    舊版網站（移植參考用，不要修改）
```

- 元件和頁面的檔名、資料夾名用 **PascalCase**（`BreedCard/BreedCard.jsx`）；hook 用 `useXxx`。
- 一個頁面太大時，把區塊拆成同一個資料夾裡的小元件（例如 `pages/HomePage/SearchBox.jsx`）；兩頁以上會用到的才放 `components/`。

## 4. 分工與路由（只改自己負責的檔案）

網址用 HashRouter（GitHub Pages 才不會重新整理就 404），所以實際網址長這樣：`…/f2e-final-catpedia/#/breeds`。

| 網址 | 頁面元件 | 負責 | 舊版參考 | 狀態 |
|---|---|---|---|---|
| `/` | `pages/HomePage` | 組員 A | `legacy/index.html`、`home.css`、`home.js` | ✅ 完成（搜尋、建議標籤篩選、貓咪房間、冷知識卡片、聊天室最新貼文） |
| `/breeds` | `pages/BreedsPage` | 組員 A | `legacy/breeds.html` | ✅ 完成（篩選＋收藏＋layout 動畫；貓咪房間只放首頁） |
| `/breeds/:breedId` | `pages/BreedDetailPage` | 組員 A | — | ✅ 完成（沒有完整頁的品種自動產生基本頁） |
| `/breeds/品種id`（16 個品種都有完整頁，見下方） | `pages/BreedDetailPage/FullBreedView`（設定在 `breedDetailConfigs.js`） | 組員 B | `legacy/ragdoll.html`、`ragdoll.css`、`ragdoll.js` | ✅ 16 隻完成（毛色切換、部位介紹、分頁、迷思視窗、收藏、相似品種推薦） |
| `/game/品種id`（16 個品種） | `pages/GamePage`（設定在 `gameConfigs.js`） | 組員 B | `legacy/ragdoll_game.html`、`.css`、`.js` | ✅ 完成（6 關選擇、四項數值、多種結局，結束時存紀錄到我的貓窩） |
| `/knowledge` | `pages/KnowledgePage` | 組員 A | `legacy/knowledge.html` | ✅ 完成（分類頁籤、文章、表格、翻牌測驗；網址記住分類） |
| `/about` | `pages/AboutPage` | 組員 A | `legacy/about.html` | ✅ 完成 |
| `/signin` | `pages/SignInPage` | 組員 A | `legacy/signin.html` | ✅ 完成（不顯示頁尾；每次隨機一隻手繪貓） |
| `/profile` | `pages/ProfilePage` | 組員 A | — | ✅ 完成（要登入） |
| 其他 | `pages/NotFoundPage` | — | — | ✅ |

**品種清單（確定 16 個，全部都有手繪圖）**
- **完整介紹頁＋養成遊戲（16）**：`ragdoll` 布偶貓、`british-shorthair` 英國短毛貓、`maine-coon` 緬因貓、`norwegian-forest` 挪威森林貓、`bengal` 孟加拉貓、`sphynx` 無毛貓、`selkirk-rex` 塞爾凱克捲毛貓、`munchkin` 曼赤肯貓、`scottish-fold` 蘇格蘭摺耳貓、`american-shorthair` 美國短毛貓、`siamese` 暹羅貓、`russian-blue` 俄羅斯藍貓、`turkish-angora` 土耳其安哥拉貓、`asian` 亞洲貓、`javanese` 爪哇貓（又稱東方長毛貓，早期曾被稱為「安哥拉貓」，和土耳其安哥拉貓是不同品種）、`japanese-bobtail` 日本短尾貓（2026-12 新增）。
- 新增品種的步驟：`breeds.json` 加一筆 → 字典加上同前綴的文字 → `breedDetailConfigs.js` 加設定（照片放 `public/assets/images/`，`img` 留空會顯示向量貓）→ 要遊戲就在 `gameConfigs.js` 加設定，再到 `breedDetailConfigs.js` 補 `gameTo`。相似品種推薦用 `reasonKey`。
- **貓咪房間手繪圖**：放在 `public/assets/images/scene/品種id.png`（去背、裁掉透明邊、長邊 400px），位置寫在 `breeds.json` 的 `scene`；同一張圖也會放在品種卡片、相似品種推薦（`BreedThumb`），登入頁也會隨機挑一張。16 隻都已經有手繪圖（原圖、房間位置參考圖由組長保管，不放進 repo；參考圖壓縮版放在 `public/cover.jpg` 當作報告封面圖）；房間底圖是 `public/assets/images/cat-room-2.jpg`（圖片快取是 CacheFirst，換圖要換檔名）。
- 待補：照片要確認來源與授權；俄羅斯藍貓有 3 張照片超過 1 MB，要壓到 300 KB 以下。

| 共用檔案 | 修改規則 |
|---|---|
| `src/styles/`、`src/components/Layout`、`Header`、`Footer`、`Loader` | **只有組長改**，需要調整先在群組提 |
| `src/i18n/dictionary.js` | 兩人都會加字，**只加自己頁面開頭的 key**，PR 說明要寫 |
| `src/store/`、`src/api/` | 共用，修改前先在群組說 |
| `public/data/*.json` | 共用，規則見第 9 節 |
| `BreedDetailPage/breedDetailConfigs.js`、`GamePage/gameConfigs.js` | 組員 B 新增品種介紹頁、遊戲時加一段設定 |

- 自己頁面專屬的樣式和程式，只寫在自己的資料夾。**不要**為了自己的頁面去改 `src/styles/`。

## 5. 狀態管理：什麼東西放哪裡（評分重點，一定要照做）

| 狀態種類 | 用什麼 | 例子 |
|---|---|---|
| 只有一個元件用、離開頁面就不要了 | `useState` | 篩選條件、選單開關、彈跳視窗開關、表單內容、目前分頁 |
| 很多元件都要用、要記住的**前端**狀態 | **Redux**（`src/store/`） | 語言 `ui.lang`、登入者 `auth.user`、遊戲進度 `game` |
| 從**後端**（JSON 檔、Firebase）來的資料 | **react-query**（`src/api/queries.js`） | 品種、冷知識、收藏清單、遊戲紀錄、登入動作 |

### 5.1 Redux 用法
```jsx
import { useDispatch, useSelector } from 'react-redux';
import { applyChoice } from '../../store/gameSlice';

const game = useSelector((state) => state.game);
const dispatch = useDispatch();
dispatch(applyChoice({ effects: { health: 4, hunger: 18, bond: 6, happy: 5 }, good: true }));
```
- 新增全站狀態：在 `src/store/` 新增 `xxxSlice.js`（用 `createSlice`），再到 `store/index.js` 註冊。
- Redux 狀態會自動存到 localStorage（`store/index.js` 統一處理），元件裡**不要**自己再存一次。

### 5.2 react-query 用法
```jsx
import { useBreeds, useFavorites, useToggleFavorite, useSaveGameRecord } from '../../api/queries';

const { data: breeds = [], isPending, isError } = useBreeds();
```
| hook | 用途 |
|---|---|
| `useBreeds()`、`useKnowledge()` | 讀 `public/data` 的 JSON（有快取，全站只抓一次） |
| `useSignIn()`、`useSignUp()`、`useSignOut()` | 登入、註冊、登出（成功後自動更新 Redux 的 `auth.user`） |
| `useFavorites()`、`useToggleFavorite()` | 收藏清單、切換收藏（按下去畫面立刻變，失敗會還原） |
| `useGameRecords()`、`useSaveGameRecord()` | 遊戲紀錄、遊戲結束時存一筆紀錄 |

- 畫面元件**不要**直接 `fetch()`，也不要直接呼叫 `api/auth.js`、`api/userData.js`，一律透過 `queries.js` 的 hook。
- 需要新的後端資料：在 `queries.js` 加一個 hook，再在 `userData.js` 加讀寫函式（示範模式和 Firestore 兩邊都要寫）。

## 6. 視覺規範（Sketch 手繪風 × 奶茶色）

### 6.1 顏色：只能用 CSS 變數
所有顏色都寫成 `var(--變數)`，**禁止**在自己的 CSS 寫色碼。全站都是同一個暖棕色相，符合「不超過三種色相」。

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

### 6.2 字型與字級
- 字型只有兩套：**Patrick Hand**（英數）＋ **Zen Maru Gothic**（中文），已在 `index.html` 引入、設定在 `body`。
- 字級**全站只能用三種**：`var(--fs-title)` 標題、`var(--fs-sub)` 副標、`var(--fs-body)` 內文。**禁止**另外寫 `font-size: 14px`。
- 內文行高 `1.7`（已設定在 `body`）。

### 6.3 線條、圓角、陰影
- 外框 `border: var(--line);`；圓角：卡片 `var(--radius-card)`、按鈕與標籤 `var(--radius-btn)`。
- 陰影：`var(--shadow)`，hover `var(--shadow-hover)`，按下 `var(--shadow-press)`，主要按鈕 `var(--shadow-accent)`。
- **禁止模糊陰影**（例如 `0 4px 12px rgba(...)`），只能用硬邊偏移陰影。

### 6.4 CSS Module 寫法
```jsx
import styles from './BreedCard.module.css';

<article className={`sketch-card is-pressable ${styles.card}`}>   {/* 共用 class 直接寫字串 */}
  <span className={`${styles.chip} ${on ? styles.isOn : ''}`}>…</span>
</article>
```
- class 名稱用 **camelCase**（`.heroText`、`.isOn`），JSX 才能寫 `styles.heroText`。
- 要選到別的元件或全域的 class，用 `:global(.cat-svg__tail)`，盡量少用。
- 共用的 Sketch class（第 7.1 節）直接用字串，不要在自己的 module 重做一份。

### 6.5 RWD 斷點（必做）
- 電腦 `≥1024px`：卡片 3 欄（品種總覽 16 隻排成 4×4，用 `<BreedCard stacked />` 圖上文下）；平板 `768–1023px`：2 欄；手機 `≤767px`：1 欄（導覽列已自動變成漢堡選單）。
- 寫法統一用 `@media (max-width: 1023px)` 和 `@media (max-width: 767px)`。
- 用 DevTools 手機模式檢查，**畫面不能左右滑動、不能跑版**；手機上可點的東西至少 44×44px。

## 7. 共用元件與工具（直接用，不要自己再做一套）

### 7.1 全域 class（`src/styles/ui.css`）
| class | 效果 |
|---|---|
| `.container` / `.section` | 內容最大寬度＋左右留白 / 區塊上下間距 |
| `.section-head` + `.eyebrow` | 區塊標題（小英文眉標＋大標題） |
| `.sketch-card` | 手繪卡片（米白底＋細框＋陰影） |
| `.is-pressable` | 可點的卡片：hover 浮起、按下壓下 |
| `.btn`、`.btn--paper`、`.is-loading` | 主要按鈕、次要按鈕、按鈕載入中 |
| `.tag`、`.text-btn` | 標籤、像連結的文字按鈕 |
| `.highlight` | 螢光筆底色 |
| `.breadcrumb` | 麵包屑：放在頁面第一個區塊 `.container` 的最上面，一律靠左；那個區塊上方留白 `32px`（不要用 `.section`，它上方留白太大） |
| `.state-msg` | 載入中、空狀態、錯誤訊息的文字 |
| `.sr-only` | 只給螢幕閱讀器讀的文字 |

### 7.2 元件（`src/components/`）
| 元件 | 用途 |
|---|---|
| `<CatArt look={breed.look} />` | 手繪向量貓（取代舊版 `catSVG()`） |
| `<Icon name="paw" />` | 線條圖示：paw、home、cat、book、info、user、arrow、search、clear、chevronDown、chevronLeft、chevronRight、flip、eye、eyeOff |
| `<CatScene breeds={breeds} />` | 貓咪房間（首頁主視覺） |
| `<BreedThumb breed={b} />` | 品種手繪小圖，照 `scene.cardPos`／`cardFocus` 裁切（品種卡片、相似品種推薦共用） |
| `<BreedCard breed={b} />` | 品種卡片（含收藏按鈕） |
| `<BreedFilter … />` | 品種篩選列 |
| `<FavoriteButton breed={b} />` | 收藏肉球按鈕 |
| `<Reveal>…</Reveal>` | 捲動到畫面時淡入（取代舊版 `.reveal`） |
| `<InkGap label="…" />` | 區塊之間隨捲動畫出的引導線，捲進畫面時有一排貓腳印隨機走過（首頁用，取代舊版 `.ink-gap`） |
| `<RequireAuth>…</RequireAuth>` | 包住需要登入的頁面 |
| `<PagePlaceholder … />` | 新增頁面還沒做好時先放（目前所有頁面都已移植完成） |

### 7.3 hook 與工具
| 工具 | 用途 |
|---|---|
| `useI18n()` → `t`、`L`、`lang` | 多語系（第 8 節） |
| `usePageTitle('key')` | 設定分頁標題，**每個頁面都要呼叫** |
| `useToast()` | 提示訊息：`toast('訊息', 'success' \| 'error')`，**禁止** `alert()`、`confirm()` |
| `asset('assets/images/x.jpg')` | 取得 `public/` 檔案的正確路徑（部署後才不會破圖） |
| `store.get/set/remove`（`utils/storage.js`） | 安全的 localStorage，key 一律 `catpedia-` 開頭 |
| `reduceMotion()` | 使用者是否偏好減少動態 |

## 8. 中英文切換（i18n）

- 介面文字一律寫在 `src/i18n/dictionary.js`，`zh` 和 `en` **兩邊都要加**。key 用頁面當開頭，例如 `breeds.title`、`game.feed`。
- 寫法：
  ```jsx
  const { t, L, lang } = useI18n();
  <h2>{t('breeds.listTitle')}</h2>
  <p>{t('breeds.listDesc', { n: breeds.length })}</p>     // {n} 會被替換
  <p>{L(breed, 'summary')}</p>                           // 英文版自動讀 summary_en
  <Html as="h1" k="breeds.title" />                      // 字典文字含 <span class="highlight"> 時
  ```
- 語言切換時，React 會自動重新畫，**不需要**監聽事件。
- **禁止**在 JSX 直接寫中文或英文介面文字（品種名這類資料除外）。
- `<Html>` 只能放字典文字，**絕對不能**放資料或使用者輸入（會有 XSS 風險）。一般文字用 `{}` 放，React 會自動跳脫。

## 9. 資料格式（`public/data/`）

### `breeds.json`
- 欄位：`id`、`name_zh`、`name_en`、`origin`、`size`、`coat`、`energy`、`shedding`、`summary`、`look`，英文版欄位一律加 `_en`。
- 欄位值只能用：`size` 小型／中型／中大型／大型；`coat` 短毛／長毛／無毛（可用 `／` 寫多種）；`energy` 低／中／高；`shedding` 少／中／多。篩選靠這些值運作。
- 可以自由**新增**欄位；**不要刪除或改名**既有欄位。
- 每個品種的網址固定是 `/breeds/品種id`。
- 做好完整介紹頁時，在 `src/pages/BreedDetailPage/breedDetailConfigs.js` 加一段設定（照抄 `ragdoll` 那段改 key 和圖片），字典加上同樣前綴的文字，品種卡片會自動標成「有完整介紹」。要有養成遊戲就在 `src/pages/GamePage/gameConfigs.js` 加一段，網址是 `/game/品種id`。
- 「相似品種推薦」（`recommendations`）的 `id` 只能用 `breeds.json` 裡有的品種，不然那張卡片不會出現。
- 品種照片放 `public/assets/images/`，檔名用 `品種-毛色.jpg`、`品種-baby.jpg`、`品種-mature.jpg`，單張盡量 300 KB 以下；要用可以免費使用的圖（例如 Unsplash、Pexels），並記下來源。
- 想讓牠出現在貓咪房間：加上 `"scene": { "x": 36, "y": 84, "w": 11, "image": "" }`（x、y 是貓腳底位置百分比，w 是寬度百分比，image 是 `public` 裡的圖片路徑，留空用向量貓）。趴姿這種很寬的圖，再加 `"cardPos": "100% 0%"`：品種卡片會裁成方形頭像、保留這一側（臉在右邊用 `100% 0%`、在左邊用 `0% 0%`）；沒寫就整隻貓縮放放進去。想讓臉在正中間又放大，改寫 `"cardFocus": "9% 23%", "cardHeight": 210`（臉在原圖的位置、圖要顯示幾 px 高，例如暹羅貓）。

### `knowledge.json`
- `categories`（分類）和 `items`（題目），英文版一樣加 `_en`。

## 10. Firebase、示範模式與 PWA

- **已接上 Firebase**（專案 `nyanikore-catpedia`）：正式站的帳號、收藏、遊戲紀錄、聊天室貼文都存在 Firestore，GitHub Actions Variables 已設好。
- **示範帳號** `demo@catpedia.tw` / `meow1234`：Firebase 模式也能用（登入頁「一鍵填入示範帳號」），是 Firebase 上的真實帳號，給老師和展示用，**不要改它的密碼**。
- 組員本機要連 Firebase：複製 `.env.example` 成 `.env.local`，向組長私下拿設定值填入（**不要 commit、不要貼在公開的地方**），改完要重開 `npm run dev`。沒有 `.env.local` 時本機自動是**示範模式**：資料只存在瀏覽器 localStorage，示範帳號一樣能用。
- Firestore 規則以根目錄 `firestore.rules` 為準，修改後要到 Firebase 主控台 → Firestore → 規則 貼上並發布。Actions Variables 改了之後要重新部署（Actions → Deploy to GitHub Pages → Run workflow）才會生效。
- 資料位置：`users/{uid}`（`favorites` 陣列）、`users/{uid}/gameRecords`（遊戲紀錄）。
- PWA：`vite-plugin-pwa` 已設定好，程式、樣式、JSON 會預先快取；圖片看過一次才快取。離線時畫面上方會出現提示。測試離線要用 `npm run build` + `npm run preview`，再到 DevTools → Application → Service Workers 勾 Offline。

## 11. 互動、動畫與易用性（評分重點）

- 每個可以點的東西都要有 **hover、按下、鍵盤 focus** 三種回饋（用 `.btn`、`.is-pressable`、`.tag` 就有）。
- 動作之後要有結果回饋：成功或失敗用 `toast`；載入中、沒有資料、讀取失敗都要在畫面上顯示 `.state-msg` 文字，**不可以**只寫 `console.log`。
- 語意化標籤：`header`、`nav`、`main`、`section`、`article`、`footer`；圖片都要有 `alt`；只有圖示的按鈕要有 `aria-label`；切換按鈕用 `aria-pressed`。
- 所有功能都要能只用鍵盤操作（Tab、Enter、Esc）。
- 動畫：
  - React 元件的動畫用 **Framer Motion**（`motion.div`、`AnimatePresence`、`layout`）；純裝飾的循環動畫可以用 CSS `@keyframes`。
  - hover 回饋 0.1–0.2 秒，用 `var(--ease)`。
  - `App.jsx` 已設定 `<MotionConfig reducedMotion="user">`，Framer Motion 會自動尊重「減少動態」；自己寫的 JS 動畫要先檢查 `reduceMotion()`。
- 已有的全站效果（不要重做、不要關掉）：第一次進站載入動畫、肉球游標、點擊爪痕、導覽列 hover 名稱、頁尾金句輪播與數字動畫、回頂部、換頁淡入、離線提示。

## 12. 禁止或避免事項

**禁止**
- ❌ 在自己的 CSS 改 `html`、`body`、`#root` 的 `background`、`cursor`、`font-family`。
- ❌ 在頁面最外層加有底色的 `div` 把筆記紙背景蓋住。區塊需要底色時用 `var(--bg-alt)`，不要整頁滿版。
- ❌ 寫 `* { cursor: … }` 或在大範圍元素上改游標。
- ❌ 重新定義 `:root` 變數、新增顏色、寫死色碼、自訂字級、模糊陰影、第三套字型。
- ❌ 使用 Bootstrap、Tailwind、MUI 等 UI 套件。
- ❌ 使用 `alert()`、`confirm()`；直接操作 DOM（`document.querySelector` 改畫面）。要改畫面就改 state。
- ❌ 用 `dangerouslySetInnerHTML` 放資料或使用者輸入。
- ❌ 在 JSX 寫介面文字卻不經過 `t()`。
- ❌ 路徑寫死 `/assets/...`：public 裡的檔案一律用 `asset('assets/...')`。
- ❌ 修改不是自己負責的檔案、直接 push 到 `main`、修改 `legacy/`。
- ❌ commit `.env.local`、密碼、個人資料、`wireframe稿/` 照片、老師的 PDF。

**避免**
- ⚠️ `!important`：除非是為了蓋掉第三方程式碼，而且要加註解說明。
- ⚠️ 行內樣式 `style={{…}}`：只在設定 CSS 變數時使用（例如 `style={{ '--x': '36%' }}`）。
- ⚠️ 一個元件超過 200 行：把區塊拆成小元件。
- ⚠️ `useEffect` 裡 fetch 資料：改用 react-query。

## 13. 從 legacy 移植到 React 的步驟

1. 打開舊版的 HTML、CSS、JS 三個檔案，先把頁面切成幾個區塊（每個 `<section>` 大概就是一個區塊）。
2. HTML → JSX：`class` 改 `className`，`for` 改 `htmlFor`，`data-i18n="key"` 改成 `{t('key')}`，`data-i18n-html` 改成 `<Html k="key" />`。
3. CSS → `頁面名.module.css`：class 名稱改成 camelCase，共用 class（`.btn`、`.sketch-card`…）不用搬。
4. JS：
   - `document.getElementById(...).innerHTML = …` → 改成在 JSX 裡用 `.map()` 畫出來。
   - `addEventListener('click')` → 改成 `onClick`。
   - 會變動的值 → `useState`；要讀 JSON → `useBreeds()` / `useKnowledge()`。
   - `Catpedia.toast` → `useToast()`；`Catpedia.catSVG` → `<CatArt />`；`Catpedia.store` → `utils/storage.js`。
   - `catpedia:langchange` 監聽 → 不需要了，刪掉。
5. 圖片路徑：`./assets/images/x.jpg` → `asset('assets/images/x.jpg')`。
6. 頁面最上面呼叫 `usePageTitle('xxx.pageTitle')`，然後把 `<PagePlaceholder>` 拿掉。
7. `npm run dev` 檢查，`npm run build` 確認沒錯誤，再發 PR。

## 14. Git 協作流程

1. 開始工作前先 `git pull`，拿到最新的共用檔；`package.json` 有變時再跑一次 `npm install`。
2. 在**自己的分支**上工作（例如 `feature/home-page`），不要直接改 `main`。
3. commit 訊息用中文寫清楚改了什麼，例如「首頁：移植搜尋框與篩選」。
4. 完成後發 Pull Request 到 `main`，另一位組員看過再合併。合併後 GitHub Actions 會自動部署。
5. 改到共用檔（第 4 節）時，PR 說明要特別寫出來。

## 15. 送出前的檢查清單

- [ ] `npm run build` 成功，沒有錯誤
- [ ] `npm run dev` 打開，背景是筆記紙、滑鼠是肉球、導覽列和頁尾都有出現
- [ ] 切換「中 / EN」，所有文字都會變，沒有出現 `breeds.xxx` 這種 key
- [ ] 手機（375px）、平板（768px）、電腦（1280px）都不跑版，也不會左右滑
- [ ] 用 Tab 鍵可以操作所有按鈕，有看得到的焦點框
- [ ] 主控台（F12 → Console）沒有紅字錯誤或 React 警告
- [ ] 沒有寫死的色碼和自訂字級，沒有模糊陰影
- [ ] 狀態放對地方：前端共用 → Redux、後端資料 → react-query、元件自己的 → useState
- [ ] 只改了自己負責的檔案；有動到共用檔的話，已經通知組員
