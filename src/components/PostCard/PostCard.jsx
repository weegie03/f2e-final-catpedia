// 聊天室的一篇貼文：作者、時間、品種標籤、內文、肉球、刪除（只有自己的貼文有）
//   <PostCard post={post} breeds={breeds} />
// 聊天室、品種介紹頁的「貓奴們在聊」、我的貓窩都用這張卡片
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import Icon from '../Icon/Icon';
import { useToast } from '../Toast/ToastProvider';
import { useI18n } from '../../i18n/useI18n';
import { useDeletePost, useTogglePaw } from '../../api/queries';
import { selectUser } from '../../store/authSlice';
import styles from './PostCard.module.css';

// 「3 小時前」這種相對時間；超過一週就顯示日期
const UNITS = [['minute', 60], ['hour', 24], ['day', 7]];
function timeAgo(ms, lang) {
  const locale = lang === 'en' ? 'en' : 'zh-TW';
  let diff = Math.round((ms - Date.now()) / 60000); // 分鐘，負數 = 過去
  if (diff > -1) return new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(0, 'minute');
  for (const [unit, next] of UNITS) {
    if (Math.abs(diff) < next) return new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(diff, unit);
    diff = Math.round(diff / next);
  }
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(ms));
}

export default function PostCard({ post, breeds = [], className = '' }) {
  const { t, L, lang } = useI18n();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector(selectUser);
  const me = user?.uid || user?.email;
  const togglePaw = useTogglePaw();
  const deletePost = useDeletePost();
  const [confirming, setConfirming] = useState(false);

  const breed = post.breed ? breeds.find((b) => b.id === post.breed) : null;
  const mine = Boolean(me) && post.uid === me;
  const pawed = Boolean(me) && post.paws.includes(me);

  const onPaw = () => {
    if (!user) {
      toast(t('community.needLogin'));
      navigate('/signin', { state: { from: location.pathname + location.search } });
      return;
    }
    togglePaw.mutate({ id: post.id, on: !pawed }, { onError: () => toast(t('community.error'), 'error') });
  };

  const onDelete = () => {
    deletePost.mutate(post.id, {
      onSuccess: () => toast(t('community.deleted'), 'info'),
      onError: () => { setConfirming(false); toast(t('community.error'), 'error'); },
    });
  };

  return (
    <article className={`sketch-card ${styles.card} ${className}`}>
      <header className={styles.head}>
        <span className={styles.avatar} aria-hidden="true"><Icon name="cat" /></span>
        <div className={styles.who}>
          <strong>{post.name}</strong>
          <time dateTime={new Date(post.createdAt).toISOString()}>{timeAgo(post.createdAt, lang)}</time>
        </div>
        {breed && (
          <Link className={`tag ${styles.breedTag}`} to={`/community?breed=${breed.id}`}>#{L(breed, 'name')}</Link>
        )}
      </header>

      <p className={styles.text}>{post.text}</p>

      <footer className={styles.foot}>
        <motion.button
          type="button"
          className={`${styles.paw} ${pawed ? styles.isOn : ''}`}
          aria-pressed={pawed}
          aria-label={t(pawed ? 'community.unpaw' : 'community.paw', { n: post.paws.length })}
          onClick={onPaw}
          whileTap={{ scale: 0.85 }}
        >
          <Icon name="paw" />
          <span>{post.paws.length}</span>
        </motion.button>

        {mine && (confirming ? (
          <span className={styles.confirm} role="group" aria-label={t('community.deleteAsk')}>
            <span>{t('community.deleteAsk')}</span>
            <button type="button" className={`text-btn ${styles.danger}`} onClick={onDelete} disabled={deletePost.isPending}>
              {t('community.deleteYes')}
            </button>
            <button type="button" className="text-btn" onClick={() => setConfirming(false)}>{t('community.deleteNo')}</button>
          </span>
        ) : (
          <button type="button" className="text-btn" onClick={() => setConfirming(true)}>{t('community.delete')}</button>
        ))}
      </footer>
    </article>
  );
}
