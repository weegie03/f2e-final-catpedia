// 目前登入的會員（導覽列、收藏按鈕、我的貓窩都讀這裡）
// user 格式：{ uid, name, email }；沒登入是 null
import { createSlice } from '@reduxjs/toolkit';
import { store } from '../utils/storage';

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: store.get('catpedia-user'),
  },
  reducers: {
    setUser(state, action) {
      state.user = action.payload;
    },
    clearUser(state) {
      state.user = null;
    },
  },
});

export const { setUser, clearUser } = authSlice.actions;
export const selectUser = (state) => state.auth.user;
export default authSlice.reducer;
