/* =========================================================
   community.js — 貓咪聊天室的貼文（大家都看得到，登入才能發文、按肉球）
   ▶ Firebase 模式：存在 Firestore
       posts/{自動id} → { uid, name, text, breed, paws: [uid, ...], createdAt }
       breed：品種 id（例如 'ragdoll'），沒標品種是 null
       paws：按過肉球的會員 uid（數量就是肉球數）
   ▶ 示範模式：存在 localStorage 的 catpedia-demo-posts（只有這台電腦看得到）
   ▶ 一次讀最新的 MAX_POSTS 篇，品種篩選、排序都在畫面上做
     （這樣 Firestore 不用另外建複合索引，期末專案的貼文量也夠用）
   ※ 畫面不要直接呼叫這裡，請用 api/queries.js 的 hooks
   ========================================================= */
import { isDemoMode, loadFirebase } from './firebase';
import { store } from '../utils/storage';
import { wait } from './auth';

export const MAX_TEXT = 300;
const MAX_POSTS = 100;
const uidOf = (user) => user.uid || user.email;

const clean = ({ text, breed }) => ({
  text: String(text).trim().slice(0, MAX_TEXT),
  breed: breed || null,
});

/* ---------- 示範模式 ---------- */
const DEMO_POSTS_KEY = 'catpedia-demo-posts';
const HOUR = 3600 * 1000;
// 第一次打開時放幾篇範例，聊天室才不會空空的
const seedPosts = () => {
  const now = Date.now();
  return [
    { id: 'seed-1', uid: 'seed-a', name: '小咪媽', breed: 'ragdoll', text: '我家布偶今天第一次自己走進外出籠！！看醫生終於不用追著跑了', paws: ['seed-b', 'seed-c'], createdAt: now - 3 * HOUR },
    { id: 'seed-2', uid: 'seed-b', name: 'Leo', breed: 'maine-coon', text: '請問緬因貓一天要梳毛幾次？最近換毛季，家裡地板都是毛…', paws: ['seed-a'], createdAt: now - 20 * HOUR },
    { id: 'seed-3', uid: 'seed-c', name: '阿橘', breed: null, text: '有人知道貓為什麼這麼喜歡紙箱嗎？買了貓窩牠都不睡，紙箱倒是天天睡', paws: ['seed-a', 'seed-b', 'seed-d'], createdAt: now - 46 * HOUR },
    { id: 'seed-4', uid: 'seed-d', name: 'Mia', breed: 'british-shorthair', text: '英短真的很愛睡，一天大概醒著四小時，醒著的時候都在吃 😂', paws: [], createdAt: now - 70 * HOUR },
  ];
};
const readDemo = () => store.get(DEMO_POSTS_KEY, null) ?? seedPosts();
const writeDemo = (posts) => store.set(DEMO_POSTS_KEY, posts.slice(0, MAX_POSTS));

const demoCommunity = {
  async getPosts() {
    await wait(250);
    return readDemo();
  },
  async addPost(user, post) {
    await wait(300);
    const saved = { id: String(Date.now()), uid: uidOf(user), name: user.name, ...clean(post), paws: [], createdAt: Date.now() };
    writeDemo([saved, ...readDemo()]);
    return saved;
  },
  async deletePost(user, id) {
    await wait(250);
    writeDemo(readDemo().filter((p) => !(p.id === id && p.uid === uidOf(user))));
  },
  async setPaw(user, id, on) {
    await wait(200);
    const me = uidOf(user);
    writeDemo(readDemo().map((p) => (p.id !== id ? p : {
      ...p,
      paws: on ? [...new Set([...p.paws, me])] : p.paws.filter((u) => u !== me),
    })));
  },
};

/* ---------- Firebase 模式（Firestore） ---------- */
const firestoreCommunity = {
  async getPosts() {
    const { db, fsMod } = await loadFirebase();
    const q = fsMod.query(fsMod.collection(db, 'posts'), fsMod.orderBy('createdAt', 'desc'), fsMod.limit(MAX_POSTS));
    const snap = await fsMod.getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      // createdAt 是伺服器時間（Timestamp）；剛發出、還沒寫進伺服器時可能是 null
      return { id: d.id, ...data, paws: data.paws || [], createdAt: data.createdAt?.toMillis?.() ?? Date.now() };
    });
  },
  async addPost(user, post) {
    const { db, fsMod } = await loadFirebase();
    const data = { uid: uidOf(user), name: user.name, ...clean(post), paws: [], createdAt: fsMod.serverTimestamp() };
    const ref = await fsMod.addDoc(fsMod.collection(db, 'posts'), data);
    return { id: ref.id, ...data, createdAt: Date.now() };
  },
  async deletePost(_user, id) {
    const { db, fsMod } = await loadFirebase();
    await fsMod.deleteDoc(fsMod.doc(db, 'posts', id));
  },
  async setPaw(user, id, on) {
    const { db, fsMod } = await loadFirebase();
    await fsMod.updateDoc(fsMod.doc(db, 'posts', id), {
      paws: on ? fsMod.arrayUnion(uidOf(user)) : fsMod.arrayRemove(uidOf(user)),
    });
  },
};

export const community = isDemoMode ? demoCommunity : firestoreCommunity;
