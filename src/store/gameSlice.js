// 布偶貓養成遊戲「進行中」的狀態（前端狀態，用 Redux 管理，重新整理也會保留）
// ※ 組員 B 移植遊戲時：把舊版 ragdoll_game.js 的 state 搬到這裡，畫面用 useSelector 讀、用 dispatch 改
//   遊戲結束時，用 api/queries.js 的 useSaveGameRecord() 把結果存到會員資料（後端狀態）
import { createSlice } from '@reduxjs/toolkit';
import { store } from '../utils/storage';

export const INITIAL_STATS = { health: 88, hunger: 72, bond: 58, happy: 78 };

const freshState = () => ({
  stage: 0,                 // 目前第幾題（0 開始）
  stats: { ...INITIAL_STATS },
  goodChoices: 0,           // 選了幾個好選項
  finished: false,
});

const saved = store.get('catpedia-game-save');

const gameSlice = createSlice({
  name: 'game',
  initialState: saved && Number.isInteger(saved.stage) && saved.stats ? { ...freshState(), ...saved } : freshState(),
  reducers: {
    // 選了一個選項：effects 例如 { health: 4, hunger: 18, bond: 6, happy: 5 }
    applyChoice(state, action) {
      const { effects, good } = action.payload;
      Object.keys(state.stats).forEach((key) => {
        state.stats[key] = Math.max(0, Math.min(100, state.stats[key] + (effects[key] || 0)));
      });
      if (good) state.goodChoices += 1;
    },
    nextStage(state) {
      state.stage += 1;
    },
    finishGame(state) {
      state.finished = true;
    },
    resetGame() {
      return freshState();
    },
  },
});

export const { applyChoice, nextStage, finishGame, resetGame } = gameSlice.actions;
export default gameSlice.reducer;
