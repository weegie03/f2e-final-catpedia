/* =========================================================
   userData.js — 會員的個人資料（收藏的品種、養成遊戲紀錄）
   ▶ Firebase 模式：存在 Firestore
       users/{uid}                    → { favorites: ['ragdoll', ...] }（只有自己能讀寫）
       users/{uid}/gameRecords/{自動id} → { grown, goodChoices, total, stats, playedAt }
       profiles/{uid}                 → { avatar: 'ragdoll' }（頭貼；大家都能讀，聊天室貼文顯示用；沒選過就沒有）
   ▶ 示範模式：存在 localStorage 的 catpedia-demo-data
   ※ 畫面不要直接呼叫這裡，請用 api/queries.js 的 hooks
   ========================================================= */
import { isDemoMode, loadFirebase } from './firebase';
import { store } from '../utils/storage';
import { wait } from './auth';

// 舊版存下來的會員沒有 uid，用 email 代替
const uidOf = (user) => user.uid || user.email;
const MAX_RECORDS = 20;

/* ---------- 示範模式 ---------- */
const DEMO_DATA_KEY = 'catpedia-demo-data';
const readDemo = (user) => {
  const all = store.get(DEMO_DATA_KEY, {});
  return { all, mine: all[uidOf(user)] || { favorites: [], gameRecords: [] } };
};
const writeDemo = (user, mine) => {
  const { all } = readDemo(user);
  store.set(DEMO_DATA_KEY, { ...all, [uidOf(user)]: mine });
};

const demoData = {
  async getFavorites(user) {
    await wait(250);
    return readDemo(user).mine.favorites;
  },
  async setFavorite(user, breedId, on) {
    await wait(300);
    const { mine } = readDemo(user);
    const set = new Set(mine.favorites);
    if (on) set.add(breedId); else set.delete(breedId);
    const favorites = [...set];
    writeDemo(user, { ...mine, favorites });
    return favorites;
  },
  async getGameRecords(user) {
    await wait(250);
    return readDemo(user).mine.gameRecords;
  },
  async addGameRecord(user, record) {
    await wait(300);
    const { mine } = readDemo(user);
    const saved = { id: String(Date.now()), playedAt: Date.now(), ...record };
    writeDemo(user, { ...mine, gameRecords: [saved, ...mine.gameRecords].slice(0, MAX_RECORDS) });
    return saved;
  },
  // 任何會員的頭貼（傳 uid；示範模式只有這台電腦的會員）
  async getAvatar(uid) {
    await wait(150);
    return store.get(DEMO_DATA_KEY, {})[uid]?.avatar ?? null;
  },
  async setAvatar(user, breedId) {
    await wait(250);
    const { mine } = readDemo(user);
    writeDemo(user, { ...mine, avatar: breedId });
    return breedId;
  },
};

/* ---------- Firebase 模式（Firestore） ---------- */
const firestoreData = {
  async getFavorites(user) {
    const { db, fsMod } = await loadFirebase();
    const snap = await fsMod.getDoc(fsMod.doc(db, 'users', uidOf(user)));
    return snap.exists() ? snap.data().favorites || [] : [];
  },
  async setFavorite(user, breedId, on) {
    const { db, fsMod } = await loadFirebase();
    await fsMod.setDoc(
      fsMod.doc(db, 'users', uidOf(user)),
      { favorites: on ? fsMod.arrayUnion(breedId) : fsMod.arrayRemove(breedId) },
      { merge: true },
    );
    return firestoreData.getFavorites(user);
  },
  async getGameRecords(user) {
    const { db, fsMod } = await loadFirebase();
    const q = fsMod.query(
      fsMod.collection(db, 'users', uidOf(user), 'gameRecords'),
      fsMod.orderBy('playedAt', 'desc'),
      fsMod.limit(MAX_RECORDS),
    );
    const snap = await fsMod.getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  },
  async addGameRecord(user, record) {
    const { db, fsMod } = await loadFirebase();
    const data = { ...record, playedAt: Date.now() };
    const ref = await fsMod.addDoc(fsMod.collection(db, 'users', uidOf(user), 'gameRecords'), data);
    return { id: ref.id, ...data };
  },
  async getAvatar(uid) {
    const { db, fsMod } = await loadFirebase();
    const snap = await fsMod.getDoc(fsMod.doc(db, 'profiles', uid));
    return snap.exists() ? snap.data().avatar ?? null : null;
  },
  async setAvatar(user, breedId) {
    const { db, fsMod } = await loadFirebase();
    await fsMod.setDoc(fsMod.doc(db, 'profiles', uidOf(user)), { avatar: breedId });
    return breedId;
  },
};

export const userData = isDemoMode ? demoData : firestoreData;
