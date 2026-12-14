// 安全的 localStorage / sessionStorage：無痕模式或被封鎖時不會丟錯
// key 一律用 catpedia- 開頭
const makeStore = (type) => ({
  get(key, fallback = null) {
    try {
      const value = window[type].getItem(key);
      return value === null ? fallback : JSON.parse(value);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try { window[type].setItem(key, JSON.stringify(value)); } catch { /* 忽略 */ }
  },
  remove(key) {
    try { window[type].removeItem(key); } catch { /* 忽略 */ }
  },
});

export const store = makeStore('localStorage');
export const session = makeStore('sessionStorage');

// 使用者是否偏好減少動態（JS 動畫執行前先檢查）
export const reduceMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// public/ 裡的檔案路徑：開發時是 /，部署到 GitHub Pages 時是 /f2e-final-catpedia/
// 用法：asset('assets/images/cat-room-2.jpg')
export const asset = (path) => `${import.meta.env.BASE_URL}${String(path).replace(/^\.?\//, '')}`;
