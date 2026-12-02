/* =========================================================
   queries.js — 用 react-query 管理「後端狀態」
   畫面上需要後端資料（JSON、Firebase）時，一律從這裡拿 hook：
     const { data: breeds, isPending, isError } = useBreeds();
   好處：自動快取、載入中 / 錯誤狀態、資料更新後自動重新整理
   ========================================================= */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useDispatch, useSelector } from 'react-redux';
import { asset } from '../utils/storage';
import { authService } from './auth';
import { userData } from './userData';
import { setUser, clearUser, selectUser } from '../store/authSlice';

const fetchJSON = async (path) => {
  const res = await fetch(asset(path));
  if (!res.ok) throw new Error(`讀取 ${path} 失敗（${res.status}）`);
  return res.json();
};

/* ---------- 靜態資料（public/data） ---------- */
export const useBreeds = () => useQuery({
  queryKey: ['breeds'],
  queryFn: () => fetchJSON('data/breeds.json').then((d) => d.breeds || d),
  staleTime: Infinity,
});

export const useKnowledge = () => useQuery({
  queryKey: ['knowledge'],
  queryFn: () => fetchJSON('data/knowledge.json'),
  staleTime: Infinity,
});

/* ---------- 會員登入 ---------- */
export const useSignIn = () => {
  const dispatch = useDispatch();
  return useMutation({
    mutationFn: ({ email, password }) => authService.signIn(email.trim(), password),
    onSuccess: (user) => dispatch(setUser(user)),
  });
};

export const useSignUp = () => {
  const dispatch = useDispatch();
  return useMutation({
    mutationFn: ({ name, email, password }) => authService.signUp(name.trim(), email.trim(), password),
    onSuccess: (user) => dispatch(setUser(user)),
  });
};

export const useSignOut = () => {
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => authService.signOut(),
    onSuccess: () => {
      dispatch(clearUser());
      // 登出後把會員資料的快取清掉，下一個人登入才不會看到
      queryClient.removeQueries({ queryKey: ['favorites'] });
      queryClient.removeQueries({ queryKey: ['gameRecords'] });
    },
  });
};

/* ---------- 收藏的品種 ---------- */
export const useFavorites = () => {
  const user = useSelector(selectUser);
  return useQuery({
    queryKey: ['favorites', user?.uid || user?.email],
    queryFn: () => userData.getFavorites(user),
    enabled: Boolean(user),
  });
};

// 切換收藏：先樂觀更新畫面（按下去馬上變），失敗再還原
export const useToggleFavorite = () => {
  const user = useSelector(selectUser);
  const queryClient = useQueryClient();
  const key = ['favorites', user?.uid || user?.email];
  return useMutation({
    mutationFn: ({ breedId, on }) => userData.setFavorite(user, breedId, on),
    onMutate: async ({ breedId, on }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData(key) || [];
      const next = on ? [...new Set([...previous, breedId])] : previous.filter((id) => id !== breedId);
      queryClient.setQueryData(key, next);
      return { previous };
    },
    onError: (_err, _vars, context) => queryClient.setQueryData(key, context?.previous),
    onSuccess: (favorites) => queryClient.setQueryData(key, favorites),
  });
};

/* ---------- 養成遊戲紀錄 ---------- */
export const useGameRecords = () => {
  const user = useSelector(selectUser);
  return useQuery({
    queryKey: ['gameRecords', user?.uid || user?.email],
    queryFn: () => userData.getGameRecords(user),
    enabled: Boolean(user),
  });
};

// 遊戲結束時呼叫（組員 B 用）：
//   const saveRecord = useSaveGameRecord();
//   saveRecord.mutate({ grown: true, goodChoices: 5, total: 6, stats: { health, hunger, bond, happy } });
// 沒登入時不會存，也不會出錯
export const useSaveGameRecord = () => {
  const user = useSelector(selectUser);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (record) => (user ? userData.addGameRecord(user, record) : Promise.resolve(null)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['gameRecords'] }),
  });
};
