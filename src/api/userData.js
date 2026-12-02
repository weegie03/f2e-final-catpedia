/* =========================================================
   userData.js — 會員的個人資料（收藏的品種、養成遊戲紀錄）
   ▶ Firebase 模式：存在 Firestore
       users/{uid}                    → { favorites: ['ragdoll', ...] }
       users/{uid}/gameRecords/{自動id} → { grown, goodChoices, total, stats, playedAt }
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
};

export const userData = isDemoMode ? demoData : firestoreData;
