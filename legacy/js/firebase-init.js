/* =========================================================
   firebase-init.js — Firebase 連線設定與會員驗證（共用）
   ---------------------------------------------------------
   ▶ 還沒填 firebaseConfig 時：自動使用「示範模式」
     帳號資料存在瀏覽器 localStorage，只用來展示登入流程。
   ▶ 填好 firebaseConfig 後：自動改用 Firebase Authentication
     （Firebase 透過 CDN 引入，不需要 npm）

   設定步驟：
   1. 到 https://console.firebase.google.com 建立專案
   2. 專案設定 → 一般 → 「你的應用程式」新增網頁應用程式 → 複製 firebaseConfig 貼到下方
   3. Authentication → Sign-in method → 啟用「電子郵件/密碼」
   4. Authentication → 設定 → 授權網域，加入「你的帳號.github.io」
   ※ 示範帳號第一次登入時會自動在 Firebase 建立

   組員要用 Firestore（例如按讚）時：
     import { getFirebaseApp } from './firebase-init.js';
     const app = await getFirebaseApp();
   ========================================================= */

export const firebaseConfig = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: '',
};

// 示範帳號（老師或同學可以直接用這組登入）
export const DEMO_ACCOUNT = {
  name: '示範貓奴',
  email: 'demo@catpedia.tw',
  password: 'meow1234',
};

const FIREBASE_VERSION = '10.12.2';
const CDN = `https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}`;
const USER_KEY = 'catpedia-user';           // 導覽列顯示名稱用
const DEMO_USERS_KEY = 'catpedia-demo-users'; // 示範模式的帳號清單

export const isDemoMode = !firebaseConfig.apiKey;

/* ---------- Firebase（真正連線） ---------- */
let firebasePromise = null;

// 需要時才從 CDN 載入 Firebase，並且只載入一次
const loadFirebase = () => {
  if (!firebasePromise) {
    firebasePromise = Promise.all([
      import(`${CDN}/firebase-app.js`),
      import(`${CDN}/firebase-auth.js`),
    ]).then(([appMod, authMod]) => {
      const app = appMod.initializeApp(firebaseConfig);
      return { app, auth: authMod.getAuth(app), authMod };
    });
  }
  return firebasePromise;
};

export const getFirebaseApp = async () => (isDemoMode ? null : (await loadFirebase()).app);

/* ---------- 共用：記住目前登入者（給導覽列顯示） ---------- */
const saveUser = (user) => {
  try {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  } catch { /* 無痕模式可能不能存，忽略 */ }
};

export const getCurrentUser = () => {
  try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; }
};

/* ---------- 示範模式 ---------- */
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// 產生和 Firebase 相同格式的錯誤，介面就不用分兩套處理
const authError = (code) => Object.assign(new Error(code), { code });

const readDemoUsers = () => {
  let users = [];
  try { users = JSON.parse(localStorage.getItem(DEMO_USERS_KEY)) || []; } catch { /* 忽略 */ }
  if (!users.some((u) => u.email === DEMO_ACCOUNT.email)) users.push({ ...DEMO_ACCOUNT });
  return users;
};
const writeDemoUsers = (users) => {
  try { localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(users)); } catch { /* 忽略 */ }
};

const demoAuth = {
  async signIn(email, password) {
    await wait(600); // 模擬網路延遲，讓按鈕的「載入中」狀態看得到
    const user = readDemoUsers().find((u) => u.email === email.toLowerCase());
    if (!user || user.password !== password) throw authError('auth/invalid-credential');
    const profile = { name: user.name, email: user.email };
    saveUser(profile);
    return profile;
  },
  async signUp(name, email, password) {
    await wait(700);
    const users = readDemoUsers();
    if (users.some((u) => u.email === email.toLowerCase())) throw authError('auth/email-already-in-use');
    users.push({ name, email: email.toLowerCase(), password }); // 示範用，正式環境不可明碼保存密碼
    writeDemoUsers(users);
    const profile = { name, email: email.toLowerCase() };
    saveUser(profile);
    return profile;
  },
  async signOut() {
    await wait(300);
    saveUser(null);
  },
};

/* ---------- Firebase 模式 ---------- */
const firebaseAuth = {
  async signIn(email, password) {
    const { auth, authMod } = await loadFirebase();
    try {
      const cred = await authMod.signInWithEmailAndPassword(auth, email, password);
      const profile = { name: cred.user.displayName || email.split('@')[0], email: cred.user.email };
      saveUser(profile);
      return profile;
    } catch (err) {
      // 示範帳號還不存在時，自動幫忙建立
      if (email === DEMO_ACCOUNT.email && password === DEMO_ACCOUNT.password
          && ['auth/invalid-credential', 'auth/user-not-found'].includes(err.code)) {
        return firebaseAuth.signUp(DEMO_ACCOUNT.name, email, password);
      }
      throw err;
    }
  },
  async signUp(name, email, password) {
    const { auth, authMod } = await loadFirebase();
    const cred = await authMod.createUserWithEmailAndPassword(auth, email, password);
    await authMod.updateProfile(cred.user, { displayName: name });
    const profile = { name, email: cred.user.email };
    saveUser(profile);
    return profile;
  },
  async signOut() {
    const { auth, authMod } = await loadFirebase();
    await authMod.signOut(auth);
    saveUser(null);
  },
};

export const authService = isDemoMode ? demoAuth : firebaseAuth;

/* ---------- 錯誤代碼 → 字典的 key（中英文訊息寫在 js/i18n.js） ---------- */
const KNOWN_ERRORS = [
  'auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found', 'auth/email-already-in-use',
  'auth/invalid-email', 'auth/weak-password', 'auth/too-many-requests', 'auth/network-request-failed',
];
export const authErrorKey = (err) => (KNOWN_ERRORS.includes(err?.code) ? err.code : 'auth/unknown');
