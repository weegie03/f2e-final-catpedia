// 有「完整介紹頁」的品種：品種 id → 頁面元件
// ※ 組員 B 做好新的品種介紹頁時，在這裡加一行就好，網址會自動是 /breeds/品種id
//   沒有列在這裡的品種，會顯示用 breeds.json 資料產生的基本介紹頁
import { lazy } from 'react';

export const BREED_PAGES = {
  ragdoll: lazy(() => import('./RagdollPage/RagdollPage')),
  'british-shorthair': lazy(() => import('./BritishPage/BritishPage')),
};
