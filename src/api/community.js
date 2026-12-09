/* =========================================================
   community.js — 貓咪聊天室的貼文與回覆（大家都看得到，登入才能發文、回覆、按肉球）
   ▶ Firebase 模式：存在 Firestore
       posts/{自動id} → { uid, name, text, breed, paws: [uid, ...], createdAt, replyCount }
       breed：品種 id（例如 'ragdoll'），沒標品種是 null
       paws：按過肉球的會員 uid（數量就是肉球數）
       replyCount：回覆數（舊貼文沒有這個欄位 = 0）
     posts/{貼文id}/replies/{自動id} → { uid, name, text, paws, createdAt }
       回覆只有一層（不能回覆回覆）；新增、刪除回覆時，貼文的 replyCount 一起 +1 / -1
   ▶ 示範模式：存在 localStorage 的 catpedia-demo-posts、catpedia-demo-replies（只有這台電腦看得到）
   ▶ 一次讀最新的 MAX_POSTS 篇，品種篩選、排序都在畫面上做
     （這樣 Firestore 不用另外建複合索引，期末專案的貼文量也夠用）
   ▶ 回覆要展開時才讀，不會一次把所有貼文的回覆都抓下來
   ※ 畫面不要直接呼叫這裡，請用 api/queries.js 的 hooks
   ========================================================= */
import { isDemoMode, loadFirebase } from './firebase';
import { store } from '../utils/storage';
import { wait } from './auth';

export const MAX_TEXT = 300;
const MAX_POSTS = 100;
const MAX_REPLIES = 100;
const uidOf = (user) => user.uid || user.email;

const cleanText = (text) => String(text).trim().slice(0, MAX_TEXT);
const clean = ({ text, breed }) => ({
  text: cleanText(text),
  breed: breed || null,
});
const togglePaws = (paws, me, on) => (on ? [...new Set([...paws, me])] : paws.filter((u) => u !== me));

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

// 回覆：{ 貼文id: [回覆, ...] }，舊的在前面
const DEMO_REPLIES_KEY = 'catpedia-demo-replies';
const seedReplies = () => {
  const now = Date.now();
  return {
    'seed-2': [
      { id: 'seed-r1', uid: 'seed-c', name: '阿橘', text: '換毛季我每天梳一次，先用排梳梳底毛，地板真的乾淨很多！', paws: ['seed-b'], createdAt: now - 18 * HOUR },
      { id: 'seed-r2', uid: 'seed-d', name: 'Mia', text: '也可以試試橡膠手套，摸一摸毛就黏起來了，貓也比較不會抗拒', paws: [], createdAt: now - 15 * HOUR },
    ],
  };
};
const readReplies = () => store.get(DEMO_REPLIES_KEY, null) ?? seedReplies();
const writeReplies = (all) => store.set(DEMO_REPLIES_KEY, all);
const updateReplies = (postId, fn) => {
  const all = readReplies();
  writeReplies({ ...all, [postId]: fn(all[postId] || []) });
};

const demoCommunity = {
  async getPosts() {
    await wait(250);
    const replies = readReplies();
    return readDemo().map((p) => ({ ...p, replyCount: (replies[p.id] || []).length }));
  },
  async addPost(user, post) {
    await wait(300);
    const saved = { id: String(Date.now()), uid: uidOf(user), name: user.name, ...clean(post), paws: [], replyCount: 0, createdAt: Date.now() };
    writeDemo([saved, ...readDemo()]);
    return saved;
  },
  async deletePost(user, id) {
    await wait(250);
    const posts = readDemo();
    if (!posts.some((p) => p.id === id && p.uid === uidOf(user))) return;
    writeDemo(posts.filter((p) => p.id !== id));
    const { [id]: _gone, ...rest } = readReplies(); // 貼文底下的回覆一起刪掉
    writeReplies(rest);
  },
  async setPaw(user, id, on) {
    await wait(200);
    writeDemo(readDemo().map((p) => (p.id !== id ? p : { ...p, paws: togglePaws(p.paws, uidOf(user), on) })));
  },
  async getReplies(postId) {
    await wait(200);
    return readReplies()[postId] || [];
  },
  async addReply(user, postId, text) {
    await wait(250);
    const saved = { id: String(Date.now()), uid: uidOf(user), name: user.name, text: cleanText(text), paws: [], createdAt: Date.now() };
    updateReplies(postId, (list) => [...list, saved]);
    return saved;
  },
  async deleteReply(user, postId, replyId) {
    await wait(200);
    updateReplies(postId, (list) => list.filter((r) => !(r.id === replyId && r.uid === uidOf(user))));
  },
  async setReplyPaw(user, postId, replyId, on) {
    await wait(200);
    updateReplies(postId, (list) => list.map((r) => (r.id !== replyId ? r : { ...r, paws: togglePaws(r.paws, uidOf(user), on) })));
  },
};

/* ---------- Firebase 模式（Firestore） ---------- */
// createdAt 是伺服器時間（Timestamp）；剛發出、還沒寫進伺服器時可能是 null
const fromDoc = (d) => {
  const data = d.data();
  return { id: d.id, ...data, paws: data.paws || [], createdAt: data.createdAt?.toMillis?.() ?? Date.now() };
};
const pawsUpdate = (fsMod, user, on) => ({
  paws: on ? fsMod.arrayUnion(uidOf(user)) : fsMod.arrayRemove(uidOf(user)),
});

const firestoreCommunity = {
  async getPosts() {
    const { db, fsMod } = await loadFirebase();
    const q = fsMod.query(fsMod.collection(db, 'posts'), fsMod.orderBy('createdAt', 'desc'), fsMod.limit(MAX_POSTS));
    const snap = await fsMod.getDocs(q);
    return snap.docs.map((d) => {
      const post = fromDoc(d);
      return { ...post, replyCount: post.replyCount || 0 };
    });
  },
  async addPost(user, post) {
    const { db, fsMod } = await loadFirebase();
    const data = { uid: uidOf(user), name: user.name, ...clean(post), paws: [], createdAt: fsMod.serverTimestamp() };
    const ref = await fsMod.addDoc(fsMod.collection(db, 'posts'), data);
    return { id: ref.id, ...data, replyCount: 0, createdAt: Date.now() };
  },
  // 貼文和底下的回覆一起刪（同一批寫入：要嘛全部成功，要嘛全部失敗）
  async deletePost(_user, id) {
    const { db, fsMod } = await loadFirebase();
    const replies = await fsMod.getDocs(fsMod.collection(db, 'posts', id, 'replies'));
    const batch = fsMod.writeBatch(db);
    replies.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(fsMod.doc(db, 'posts', id));
    await batch.commit();
  },
  async setPaw(user, id, on) {
    const { db, fsMod } = await loadFirebase();
    await fsMod.updateDoc(fsMod.doc(db, 'posts', id), pawsUpdate(fsMod, user, on));
  },
  async getReplies(postId) {
    const { db, fsMod } = await loadFirebase();
    const q = fsMod.query(fsMod.collection(db, 'posts', postId, 'replies'), fsMod.orderBy('createdAt', 'asc'), fsMod.limit(MAX_REPLIES));
    const snap = await fsMod.getDocs(q);
    return snap.docs.map(fromDoc);
  },
  // 新增回覆＋貼文的 replyCount +1 一起寫入（firestore.rules 會檢查兩件事同時發生）
  async addReply(user, postId, text) {
    const { db, fsMod } = await loadFirebase();
    const data = { uid: uidOf(user), name: user.name, text: cleanText(text), paws: [], createdAt: fsMod.serverTimestamp() };
    const ref = fsMod.doc(fsMod.collection(db, 'posts', postId, 'replies'));
    const batch = fsMod.writeBatch(db);
    batch.set(ref, data);
    batch.update(fsMod.doc(db, 'posts', postId), { replyCount: fsMod.increment(1) });
    await batch.commit();
    return { id: ref.id, ...data, createdAt: Date.now() };
  },
  async deleteReply(_user, postId, replyId) {
    const { db, fsMod } = await loadFirebase();
    const batch = fsMod.writeBatch(db);
    batch.delete(fsMod.doc(db, 'posts', postId, 'replies', replyId));
    batch.update(fsMod.doc(db, 'posts', postId), { replyCount: fsMod.increment(-1) });
    await batch.commit();
  },
  async setReplyPaw(user, postId, replyId, on) {
    const { db, fsMod } = await loadFirebase();
    await fsMod.updateDoc(fsMod.doc(db, 'posts', postId, 'replies', replyId), pawsUpdate(fsMod, user, on));
  },
};

export const community = isDemoMode ? demoCommunity : firestoreCommunity;
