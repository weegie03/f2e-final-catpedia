// Redux store：管理「前端狀態」（語言、登入者、遊戲進度）
// 後端來的資料（品種 JSON、收藏、遊戲紀錄）不放這裡，交給 react-query（見 api/queries.js）
import { configureStore } from '@reduxjs/toolkit';
import uiReducer from './uiSlice';
import authReducer from './authSlice';
import gameReducer from './gameSlice';
import { store as storage } from '../utils/storage';

export const store = configureStore({
  reducer: {
    ui: uiReducer,
    auth: authReducer,
    game: gameReducer,
  },
});

// 狀態有變就存到 localStorage，重新整理後還在
let last = {};
store.subscribe(() => {
  const { ui, auth, game } = store.getState();
  if (ui.lang !== last.lang) storage.set('catpedia-lang', ui.lang);
  if (auth.user !== last.user) {
    if (auth.user) storage.set('catpedia-user', auth.user);
    else storage.remove('catpedia-user');
  }
  if (game !== last.game) storage.set('catpedia-game-save', game);
  last = { lang: ui.lang, user: auth.user, game };
});
