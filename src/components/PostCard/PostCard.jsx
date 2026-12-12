// 聊天室的一篇貼文：頭貼、作者、時間、品種標籤、內文、肉球、回覆、刪除（只有自己的貼文有）
//   <PostCard post={post} breeds={breeds} />
// 聊天室、品種介紹頁的「貓奴們在聊」、我的貓窩都用這張卡片
// 按「回覆」展開回覆區（PostReplies），展開時才去讀回覆；點品種標籤跳到品種總覽頁的那張卡片
import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { AnimatePresence } from 'framer-motion';
import Icon from '../Icon/Icon';
import { useToast } from '../Toast/ToastProvider';
import UserAvatar, { resolveAvatarId } from '../UserAvatar/UserAvatar';
import { useI18n } from '../../i18n/useI18n';
import { useAvatar, useDeletePost, useTogglePaw } from '../../api/queries';
import { selectUser } from '../../store/authSlice';
import ConfirmDelete from './ConfirmDelete';
import PawButton from './PawButton';
import PostReplies from './PostReplies';
import { timeAgo } from './timeAgo';
import styles from './PostCard.module.css';

export default function PostCard({ post, breeds = [], className = '' }) {
  const { t, L, lang } = useI18n();
  const toast = useToast();
  const user = useSelector(selectUser);
  const me = user?.uid || user?.email;
  const togglePaw = useTogglePaw();
  const deletePost = useDeletePost();
  const [open, setOpen] = useState(false);
  const repliesId = useId();

  const breed = post.breed ? breeds.find((b) => b.id === post.breed) : null;
  const mine = Boolean(me) && post.uid === me;
  const replyCount = post.replyCount || 0;
  // 頭貼：發文者目前選的頭貼（舊貼文也一樣）；沒選過就用 uid 算出固定的隨機貓
  const { data: chosenAvatar } = useAvatar(post.uid);
  const avatarId = resolveAvatarId(chosenAvatar, post.uid, breeds);
  const avatarBreed = breeds.find((b) => b.id === avatarId);

  const onPaw = (on) => {
    togglePaw.mutate({ id: post.id, on }, { onError: () => toast(t('community.error'), 'error') });
  };

  const onDelete = (close) => {
    deletePost.mutate(post.id, {
      onSuccess: () => toast(t('community.deleted'), 'info'),
      onError: () => { close(); toast(t('community.error'), 'error'); },
    });
  };

  return (
    <article className={`sketch-card ${styles.card} ${className}`}>
      <header className={styles.head}>
        {avatarBreed
          ? <UserAvatar breed={avatarBreed} className={styles.avatarArt} />
          : <span className={styles.avatar} aria-hidden="true"><Icon name="cat" /></span>}
        <div className={styles.who}>
          <strong>{post.name}</strong>
          <time dateTime={new Date(post.createdAt).toISOString()}>{timeAgo(post.createdAt, lang)}</time>
        </div>
        {breed && (
          // 點品種標籤 → 到品種總覽頁，捲到這隻貓的卡片並閃一下（BreedsPage 讀 state.focusBreed）
          <Link
            className={`tag ${styles.breedTag}`}
            to="/breeds"
            state={{ focusBreed: breed.id }}
            aria-label={t('community.breedTagLabel', { name: L(breed, 'name') })}
          >
            #{L(breed, 'name')}
          </Link>
        )}
      </header>

      <p className={styles.text}>{post.text}</p>

      <footer className={styles.foot}>
        <div className={styles.actions}>
          <PawButton paws={post.paws} onToggle={onPaw} />
          <button
            type="button"
            className={`${styles.pill} ${open ? styles.isOpen : ''}`}
            aria-expanded={open}
            aria-controls={open ? repliesId : undefined}
            aria-label={t(open ? 'community.hideReplies' : 'community.showReplies', { n: replyCount })}
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name="chat" />
            <span>{replyCount}</span>
          </button>
        </div>

        {mine && <ConfirmDelete ask={t('community.deleteAsk')} pending={deletePost.isPending} onConfirm={onDelete} />}
      </footer>

      <AnimatePresence initial={false}>
        {open && <PostReplies key="replies" id={repliesId} post={post} />}
      </AnimatePresence>
    </article>
  );
}
