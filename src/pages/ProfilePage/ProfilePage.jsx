// 我的貓窩 /profile（登入後才看得到的個人化頁面）
// ① 會員資訊（含進入聊天室）② 我收藏的品種 ③ 養成遊戲紀錄 ④ 我在聊天室的貼文
// 收藏和紀錄都是後端資料（Firestore / 示範模式的 localStorage），用 react-query 讀取
import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import BreedCard from '../../components/BreedCard/BreedCard';
import CatArt from '../../components/CatArt/CatArt';
import Icon from '../../components/Icon/Icon';
import PostCard from '../../components/PostCard/PostCard';
import Reveal from '../../components/Reveal/Reveal';
import { useToast } from '../../components/Toast/ToastProvider';
import { useI18n } from '../../i18n/useI18n';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useBreeds, useFavorites, useGameRecords, usePosts, useSignOut } from '../../api/queries';
import { isDemoMode } from '../../api/firebase';
import { selectUser } from '../../store/authSlice';
import { BREED_DETAIL_CONFIGS } from '../BreedDetailPage/breedDetailConfigs';
import styles from './ProfilePage.module.css';

function GameRecords() {
  const { t, L, lang } = useI18n();
  const { data: records = [], isPending, isError } = useGameRecords();
  const { data: breeds = [] } = useBreeds();
  // 紀錄是哪一隻貓的遊戲（舊紀錄沒有 breed，那時只有布偶貓遊戲）
  const breedName = (id = 'ragdoll') => L(breeds.find((b) => b.id === id), 'name');
  const dateFormat = useMemo(
    () => new Intl.DateTimeFormat(lang === 'en' ? 'en' : 'zh-TW', { dateStyle: 'medium', timeStyle: 'short' }),
    [lang],
  );

  if (isPending) return <p className="state-msg">{t('profile.loading')}</p>;
  if (isError) return <p className="state-msg" role="alert">{t('profile.error')}</p>;
  if (!records.length) {
    return (
      <div className={`sketch-card ${styles.empty}`}>
        <p>{t('profile.gameEmpty')}</p>
        <Link className="btn btn--paper" to="/game/ragdoll">{t('profile.goGame')}</Link>
      </div>
    );
  }
  return (
    <ol className={styles.records}>
      {records.map((r, i) => (
        <Reveal as="li" key={r.id} delay={Math.min(i, 5) * 0.05} className={`sketch-card ${styles.record}`}>
          <span className={`tag ${styles.badge} ${r.grown ? styles.isGrown : ''}`}>
            {t(r.grown ? 'profile.gameGrown' : 'profile.gameEarly')}
          </span>
          <div>
            {breedName(r.breed) && <p className={styles.recordBreed}>{breedName(r.breed)}</p>}
            <p>{t('profile.gameScore', { good: r.goodChoices ?? 0, total: r.total ?? 6 })}</p>
            {r.stats && <p className={styles.muted}>{t('profile.stats', r.stats)}</p>}
          </div>
          <time className={styles.muted} dateTime={new Date(r.playedAt).toISOString()}>
            {dateFormat.format(new Date(r.playedAt))}
          </time>
        </Reveal>
      ))}
    </ol>
  );
}

// ④ 我在聊天室發過的貼文（刪除時其他卡片滑動補位）
function MyPosts({ user, breeds }) {
  const { t } = useI18n();
  const me = user?.uid || user?.email;
  const { data: posts = [], isPending, isError } = usePosts();
  const mine = posts.filter((p) => p.uid === me);

  if (isPending) return <p className="state-msg">{t('profile.loading')}</p>;
  if (isError) return <p className="state-msg" role="alert">{t('community.loadError')}</p>;
  if (!mine.length) {
    return (
      <div className={`sketch-card ${styles.empty}`}>
        <p>{t('profile.postEmpty')}</p>
        <Link className="btn btn--paper" to="/community">{t('profile.goChat')}</Link>
      </div>
    );
  }
  return (
    <ul className={styles.posts}>
      <AnimatePresence mode="popLayout">
        {mine.map((post) => (
          <motion.li key={post.id} layout exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.18 } }}>
            <PostCard post={post} breeds={breeds} />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

export default function ProfilePage() {
  const { t } = useI18n();
  usePageTitle('profile.pageTitle');
  const toast = useToast();
  const navigate = useNavigate();
  const user = useSelector(selectUser);
  const signOut = useSignOut();
  const { data: breeds = [] } = useBreeds();
  const { data: favorites = [], isPending: favLoading, isError: favError } = useFavorites();

  // 照收藏的順序排；breeds.json 裡找不到的 id（例如品種被刪掉）就略過
  const favBreeds = useMemo(
    () => favorites.map((id) => breeds.find((b) => b.id === id)).filter(Boolean),
    [favorites, breeds],
  );

  // 登出後這一頁會被 RequireAuth 卸載，所以用 mutateAsync 等結果（mutate 的 callback 在卸載後不會執行）
  const logout = async () => {
    try {
      await signOut.mutateAsync();
      toast(t('signin.bye'));
      navigate('/', { replace: true });
    } catch {
      toast(t('auth/unknown'), 'error');
    }
  };

  return (
    <>
      {/* ① 會員資訊 */}
      <section className={styles.hero}>
        <div className="container">
          <nav className="breadcrumb" aria-label={t('breadcrumb')}>
            <Link to="/">{t('nav.home')}</Link> <span aria-hidden="true">›</span>{' '}
            <span aria-current="page">{t('nav.profile')}</span>
          </nav>
        </div>
        <div className={`container ${styles.heroInner}`}>
          <CatArt look={{ color: 'var(--surface-paper)', pattern: 'point', fluffy: true }} className={styles.avatar} />
          <div className={styles.heroText}>
            <span className="eyebrow">{t('profile.eyebrow')}</span>
            <h1>{t('profile.hi', { name: user?.name })}</h1>
            <p>{t('profile.desc')}</p>
            {isDemoMode && <p className={styles.muted}>{t('profile.demo')}</p>}
          </div>
          <div className={styles.heroActions}>
            <Link className="btn" to="/community">
              <Icon name="chat" className={styles.btnIcon} />
              {t('profile.goChat')}
            </Link>
            <button type="button" className={`btn btn--paper ${signOut.isPending ? 'is-loading' : ''}`} onClick={logout}>
              {t('profile.logout')}
            </button>
          </div>
        </div>
      </section>

      {/* ② 我收藏的品種 */}
      <section className="section" aria-labelledby="favTitle">
        <div className="container">
          <header className={styles.head}>
            <h2 id="favTitle">{t('profile.favTitle')}</h2>
            <span className={styles.muted}>{t('profile.favCount', { n: favBreeds.length })}</span>
            {/* 已經有收藏時，標題旁放一顆回品種頁的按鈕（沒收藏時下面的空狀態已經有按鈕） */}
            {favBreeds.length > 0 && (
              <Link className={`btn btn--paper ${styles.headBtn}`} to="/breeds">
                <Icon name="cat" className={styles.btnIcon} />
                {t('profile.moreBreeds')}
              </Link>
            )}
          </header>

          {favLoading && <p className="state-msg">{t('profile.loading')}</p>}
          {favError && <p className="state-msg" role="alert">{t('profile.error')}</p>}
          {!favLoading && !favError && favBreeds.length === 0 && (
            <div className={`sketch-card ${styles.empty}`}>
              <p>{t('profile.favEmpty')}</p>
              <Link className="btn btn--paper" to="/breeds">{t('profile.goBreeds')}</Link>
            </div>
          )}
          {/* 取消收藏時卡片會縮小淡出，其他卡片滑過去補位 */}
          <motion.ul className={styles.grid} layout>
            <AnimatePresence mode="popLayout">
              {favBreeds.map((b) => (
                <motion.li
                  key={b.id}
                  layout
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.18 } }}
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                >
                  <BreedCard breed={b} hasFullPage={Boolean(BREED_DETAIL_CONFIGS[b.id])} />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        </div>
      </section>

      {/* ③ 養成遊戲紀錄 */}
      <section className={`section ${styles.gameSection}`} aria-labelledby="gameTitle">
        <div className="container">
          <header className={styles.head}>
            <h2 id="gameTitle">{t('profile.gameTitle')}</h2>
          </header>
          <GameRecords />
        </div>
      </section>

      {/* ④ 我的貼文 */}
      <section className="section" aria-labelledby="postTitle">
        <div className="container">
          <header className={styles.head}>
            <h2 id="postTitle">{t('profile.postTitle')}</h2>
            <Link className="text-btn" to="/community">{t('profile.goChat')}</Link>
          </header>
          <MyPosts user={user} breeds={breeds} />
        </div>
      </section>
    </>
  );
}
