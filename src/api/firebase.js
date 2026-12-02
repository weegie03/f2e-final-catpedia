/* =========================================================
   firebase.js — Firebase 連線設定
   ▶ 設定值寫在 .env.local（參考 .env.example），不要直接寫在程式裡
   ▶ 沒有設定時自動使用「示範模式」：帳號、收藏、遊戲紀錄都存在瀏覽器 localStorage
   ▶ Firebase 套件只有在真的需要時才載入（動態 import），示範模式不會下載
   設定步驟：
   1. https://console.firebase.google.com 建立專案 → 新增網頁應用程式 → 複製設定值到 .env.local
   2. Authentication → Sign-in method → 啟用「電子郵件/密碼」
   3. Authentication → 設定 → 授權網域，加入「帳號.github.io」
   4. Firestore Database → 建立資料庫 → 規則貼上 repo 根目錄的 firestore.rules
   ========================================================= */

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isDemoMode = !config.apiKey;

let firebasePromise = null;

// 需要時才載入 Firebase，而且只載入一次
export const loadFirebase = () => {
  if (!firebasePromise) {
    firebasePromise = Promise.all([
      import('firebase/app'),
      import('firebase/auth'),
      import('firebase/firestore'),
    ]).then(([appMod, authMod, fsMod]) => {
      const app = appMod.initializeApp(config);
      return { app, auth: authMod.getAuth(app), authMod, db: fsMod.getFirestore(app), fsMod };
    });
  }
  return firebasePromise;
};
