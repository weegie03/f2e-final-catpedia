// 全站介面狀態：目前語言（中 / EN）、第一次進站的載入動畫、首頁三步驟導覽
import { createSlice } from '@reduxjs/toolkit';
import { store, reduceMotion } from '../utils/storage';

export const TOUR_STEPS = 3;

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    lang: store.get('catpedia-lang') === 'en' ? 'en' : 'zh',
    // 只有「這個瀏覽器第一次進站」才播放載入動畫；偏好減少動態的人不播
    intro: !store.get('catpedia-visited') && !reduceMotion() ? 'playing' : 'done',
    // 首頁導覽：step 是 0～2，看完或略過後變成 null（之後不再出現）
    tour: { step: store.get('catpedia-tour-done') ? null : 0, paused: false },
  },
  reducers: {
    setLang(state, action) {
      state.lang = action.payload === 'en' ? 'en' : 'zh';
    },
    toggleLang(state) {
      state.lang = state.lang === 'zh' ? 'en' : 'zh';
    },
    finishIntro(state) {
      state.intro = 'done';
    },
    tourNext(state) {
      if (state.tour.step === null) return;
      state.tour.step = state.tour.step + 1 >= TOUR_STEPS ? null : state.tour.step + 1;
      state.tour.paused = false;
    },
    // 使用者在導覽中直接去操作（搜尋、進貓咪房間）：先暫停，畫面角落留一顆「繼續導覽」
    tourPause(state) {
      if (state.tour.step !== null) state.tour.paused = true;
    },
    tourResume(state) {
      state.tour.paused = false;
    },
    tourEnd(state) {
      state.tour = { step: null, paused: false };
    },
    tourRestart(state) {
      state.tour = { step: 0, paused: false };
    },
  },
});

export const {
  setLang, toggleLang, finishIntro, tourNext, tourPause, tourResume, tourEnd, tourRestart,
} = uiSlice.actions;
export default uiSlice.reducer;
