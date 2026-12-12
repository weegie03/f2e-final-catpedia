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
import { community } from './community';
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

/* ---------- 頭貼（選一隻手繪貓，存品種 id；沒選過是 null，畫面會用 UserAvatar 給一隻固定的隨機貓） ---------- */
// useAvatar()     → 目前登入者的頭貼
// useAvatar(uid)  → 某個會員的頭貼（聊天室貼文用；同一個人的多篇貼文只會讀一次）
export const useAvatar = (uid) => {
  const user = useSelector(selectUser);
  const who = uid === undefined ? user?.uid || user?.email : uid;
  return useQuery({
    queryKey: ['avatar', who],
    queryFn: () => userData.getAvatar(who),
    enabled: Boolean(who),
    staleTime: 5 * 60 * 1000, // 別人換頭貼不用馬上更新，5 分鐘內不重複讀
  });
};

// 換頭貼：先樂觀更新畫面，失敗再還原
export const useSetAvatar = () => {
  const user = useSelector(selectUser);
  const queryClient = useQueryClient();
  const key = ['avatar', user?.uid || user?.email];
  return useMutation({
    mutationFn: (breedId) => userData.setAvatar(user, breedId),
    onMutate: async (breedId) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData(key) ?? null;
      queryClient.setQueryData(key, breedId);
      return { previous };
    },
    onError: (_err, _vars, context) => queryClient.setQueryData(key, context?.previous ?? null),
    onSuccess: (breedId) => queryClient.setQueryData(key, breedId),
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

/* ---------- 貓咪聊天室 ---------- */
// 最新的貼文（大家都看得到，沒登入也能讀）；要篩品種用 select：
//   usePosts((posts) => posts.filter((p) => p.breed === 'ragdoll'))
export const usePosts = (select) => useQuery({
  queryKey: ['posts'],
  queryFn: () => community.getPosts(),
  staleTime: 30 * 1000,
  select,
});

// 發文：成功後重新讀一次貼文列表
//   createPost.mutate({ text, breed })
export const useCreatePost = () => {
  const user = useSelector(selectUser);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (post) => community.addPost(user, post),
    onSuccess: (saved) => queryClient.setQueryData(['posts'], (old = []) => [saved, ...old]),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['posts'] }),
  });
};

// 刪除自己的貼文：先從畫面拿掉（卡片滑走補位），失敗再還原
export const useDeletePost = () => {
  const user = useSelector(selectUser);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => community.deletePost(user, id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['posts'] });
      const previous = queryClient.getQueryData(['posts']);
      queryClient.setQueryData(['posts'], (old = []) => old.filter((p) => p.id !== id));
      return { previous };
    },
    onError: (_err, _id, context) => queryClient.setQueryData(['posts'], context?.previous),
    onSuccess: (_data, id) => queryClient.removeQueries({ queryKey: ['replies', id] }),
  });
};

// 按肉球：按下去數字馬上變，失敗再還原
//   togglePaw.mutate({ id, on: true })
export const useTogglePaw = () => {
  const user = useSelector(selectUser);
  const queryClient = useQueryClient();
  const me = user?.uid || user?.email;
  return useMutation({
    mutationFn: ({ id, on }) => community.setPaw(user, id, on),
    onMutate: async ({ id, on }) => {
      await queryClient.cancelQueries({ queryKey: ['posts'] });
      const previous = queryClient.getQueryData(['posts']);
      queryClient.setQueryData(['posts'], (old = []) => old.map((p) => (p.id !== id ? p : {
        ...p,
        paws: on ? [...new Set([...p.paws, me])] : p.paws.filter((u) => u !== me),
      })));
      return { previous };
    },
    onError: (_err, _vars, context) => queryClient.setQueryData(['posts'], context?.previous),
  });
};

/* ---------- 聊天室的回覆（只有一層，不能回覆回覆） ---------- */
// 一篇貼文的回覆，舊的在上面；open = false 時先不讀（展開回覆區才讀）
//   const { data: replies = [] } = useReplies(post.id, open);
export const useReplies = (postId, enabled = true) => useQuery({
  queryKey: ['replies', postId],
  queryFn: () => community.getReplies(postId),
  staleTime: 30 * 1000,
  enabled,
});

// 貼文卡片上的回覆數 +n（貼文列表有讀過才改）
const bumpReplyCount = (queryClient, postId, n) => queryClient.setQueryData(['posts'], (old) => old?.map((p) => (
  p.id !== postId ? p : { ...p, replyCount: Math.max(0, (p.replyCount || 0) + n) }
)));

// 回覆一篇貼文：成功後接在最後面，貼文的回覆數 +1
//   const addReply = useAddReply(post.id);
//   addReply.mutate(text)
export const useAddReply = (postId) => {
  const user = useSelector(selectUser);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (text) => community.addReply(user, postId, text),
    onSuccess: (saved) => {
      queryClient.setQueryData(['replies', postId], (old = []) => [...old, saved]);
      bumpReplyCount(queryClient, postId, 1);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['replies', postId] }),
  });
};

// 刪除自己的回覆：先從畫面拿掉、回覆數 -1，失敗再還原
//   deleteReply.mutate(reply.id)
export const useDeleteReply = (postId) => {
  const user = useSelector(selectUser);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (replyId) => community.deleteReply(user, postId, replyId),
    onMutate: async (replyId) => {
      await queryClient.cancelQueries({ queryKey: ['replies', postId] });
      const previous = queryClient.getQueryData(['replies', postId]);
      queryClient.setQueryData(['replies', postId], (old = []) => old.filter((r) => r.id !== replyId));
      bumpReplyCount(queryClient, postId, -1);
      return { previous };
    },
    onError: (_err, _id, context) => {
      queryClient.setQueryData(['replies', postId], context?.previous);
      bumpReplyCount(queryClient, postId, 1);
    },
  });
};

// 幫回覆按肉球：按下去數字馬上變，失敗再還原
//   toggleReplyPaw.mutate({ id: reply.id, on: true })
export const useToggleReplyPaw = (postId) => {
  const user = useSelector(selectUser);
  const queryClient = useQueryClient();
  const me = user?.uid || user?.email;
  return useMutation({
    mutationFn: ({ id, on }) => community.setReplyPaw(user, postId, id, on),
    onMutate: async ({ id, on }) => {
      await queryClient.cancelQueries({ queryKey: ['replies', postId] });
      const previous = queryClient.getQueryData(['replies', postId]);
      queryClient.setQueryData(['replies', postId], (old = []) => old.map((r) => (r.id !== id ? r : {
        ...r,
        paws: on ? [...new Set([...r.paws, me])] : r.paws.filter((u) => u !== me),
      })));
      return { previous };
    },
    onError: (_err, _vars, context) => queryClient.setQueryData(['replies', postId], context?.previous),
  });
};
