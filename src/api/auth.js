/* =========================================================
   auth.js — 會員登入、註冊、登出
   兩種模式用同一套介面（authService），畫面不用分開處理：
   ▶ 示範模式：帳號存在 localStorage（示範帳號 demo@catpedia.tw / meow1234）
   ▶ Firebase 模式：Firebase Authentication
   回傳的會員資料格式：{ uid, name, email }
   ※ 畫面不要直接呼叫這裡，請用 api/queries.js 的 useSignIn / useSignUp / useSignOut
   ========================================================= */
import { isDemoMode, loadFirebase } from './firebase';
import { store } from '../utils/storage';

export const DEMO_ACCOUNT = {
  name: '示範貓奴',
  email: 'demo@catpedia.tw',
  password: 'meow1234',
};

const DEMO_USERS_KEY = 'catpedia-demo-users';
export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// 產生和 Firebase 一樣格式的錯誤（err.code），畫面只要處理一種
const authError = (code) => Object.assign(new Error(code), { code });

/* ---------- 示範模式 ---------- */
const readDemoUsers = () => {
  const users = store.get(DEMO_USERS_KEY, []);
  if (!users.some((u) => u.email === DEMO_ACCOUNT.email)) users.push({ ...DEMO_ACCOUNT });
  return users;
};

// 示範模式用 email 當作會員 id
const demoProfile = (u) => ({ uid: u.email, name: u.name, email: u.email });

const demoAuth = {
  async signIn(email, password) {
    await wait(600); // 模擬網路延遲，讓「登入中」的狀態看得到
    const user = readDemoUsers().find((u) => u.email === email.toLowerCase());
    if (!user || user.password !== password) throw authError('auth/invalid-credential');
    return demoProfile(user);
  },
  async signUp(name, email, password) {
    await wait(700);
    const users = readDemoUsers();
    const mail = email.toLowerCase();
    if (users.some((u) => u.email === mail)) throw authError('auth/email-already-in-use');
    users.push({ name, email: mail, password }); // 示範用，正式環境不可以明碼保存密碼
    store.set(DEMO_USERS_KEY, users);
    return demoProfile({ name, email: mail });
  },
  async signOut() {
    await wait(300);
  },
  // 示範模式沒有伺服器，不需要監聽登入狀態
  watch() {
    return () => {};
  },
};

/* ---------- Firebase 模式 ---------- */
const fbProfile = (u, name) => ({ uid: u.uid, name: name || u.displayName || u.email.split('@')[0], email: u.email });

const firebaseAuth = {
  async signIn(email, password) {
    const { auth, authMod } = await loadFirebase();
    try {
      const cred = await authMod.signInWithEmailAndPassword(auth, email, password);
      return fbProfile(cred.user);
    } catch (err) {
      // 示範帳號還不存在時，自動幫忙建立（老師可以直接用示範帳號登入）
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
    return fbProfile(cred.user, name);
  },
  async signOut() {
    const { auth, authMod } = await loadFirebase();
    await authMod.signOut(auth);
  },
  // 監聽 Firebase 的登入狀態（例如登入過期），變化時呼叫 callback(user 或 null)
  watch(callback) {
    let unsubscribe = () => {};
    let cancelled = false;
    loadFirebase().then(({ auth, authMod }) => {
      if (cancelled) return;
      unsubscribe = authMod.onAuthStateChanged(auth, (u) => callback(u ? fbProfile(u) : null));
    });
    return () => { cancelled = true; unsubscribe(); };
  },
};

export const authService = isDemoMode ? demoAuth : firebaseAuth;

/* ---------- 錯誤代碼 → 字典的 key（中英文訊息在 i18n/dictionary.js） ---------- */
const KNOWN_ERRORS = [
  'auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found', 'auth/email-already-in-use',
  'auth/invalid-email', 'auth/weak-password', 'auth/too-many-requests', 'auth/network-request-failed',
];
export const authErrorKey = (err) => (KNOWN_ERRORS.includes(err?.code) ? err.code : 'auth/unknown');
