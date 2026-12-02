// 全站介面狀態：目前語言（中 / EN）
import { createSlice } from '@reduxjs/toolkit';
import { store } from '../utils/storage';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    lang: store.get('catpedia-lang') === 'en' ? 'en' : 'zh',
  },
  reducers: {
    setLang(state, action) {
      state.lang = action.payload === 'en' ? 'en' : 'zh';
    },
    toggleLang(state) {
      state.lang = state.lang === 'zh' ? 'en' : 'zh';
    },
  },
});

export const { setLang, toggleLang } = uiSlice.actions;
export default uiSlice.reducer;
