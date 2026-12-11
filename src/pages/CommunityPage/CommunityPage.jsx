// 貓咪聊天室 /community：大家的貼文都在這裡（沒登入也能看，登入才能發文、按肉球）
// 發文時可以標一個品種 → 那篇也會出現在那個品種介紹頁的「貓奴們在聊」
// 網址 ?breed=ragdoll 記住目前篩選的品種（從品種頁點「看更多」會帶過來）
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import PostCard from '../../components/PostCard/PostCard';
import Reveal from '../../components/Reveal/Reveal';
import { Html, useI18n } from '../../i18n/useI18n';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useBreeds, usePosts } from '../../api/queries';
import { isDemoMode } from '../../api/firebase';
import PostComposer from './PostComposer';
import styles from './CommunityPage.module.css';

const PAGE = 10; // 一次顯示幾篇，按「載入更多」再多 10 篇
const SORTS = ['new', 'paws'];

export default function CommunityPage() {
  usePageTitle('community.pageTitle');
  const { t, L } = useI18n();
  const [params, setParams] = useSearchParams();
  const breedId = params.get('breed') || '';
  const [sort, setSort] = useState('new');
  const [shown, setShown] = useState(PAGE);
  const { data: breeds = [] } = useBreeds();
  const { data: posts = [], isPending, isError } = usePosts();

  // 手機上標籤是一排橫向滑動：選中的標籤（例如從品種頁帶過來的）自動滑到看得到的地方
  const activeChip = useRef(null);
  useEffect(() => {
    activeChip.current?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [breedId, breeds.length]);

  const current = breeds.find((b) => b.id === breedId);
  const list = useMemo(() => {
    const filtered = breedId ? posts.filter((p) => p.breed === breedId) : posts;
    return sort === 'paws'
      ? [...filtered].sort((a, b) => b.paws.length - a.paws.length || b.createdAt - a.createdAt)
      : filtered;
  }, [posts, breedId, sort]);

  const pickBreed = (id) => {
    setParams(id ? { breed: id } : {}, { replace: true });
    setShown(PAGE);
  };

  return (
    <>
      <section className={styles.hero}>
        <div className="container">
          <nav className="breadcrumb" aria-label={t('breadcrumb')}>
            <Link to="/">{t('nav.home')}</Link> <span aria-hidden="true">›</span>{' '}
            <span aria-current="page">{t('community.crumb')}</span>
          </nav>
          <span className="eyebrow">Community</span>
          <Html as="h1" k="community.title" />
          <p>{t('community.desc')}</p>
          {isDemoMode && <p className={styles.muted}>{t('community.demo')}</p>}
        </div>
      </section>

      <section className="section" aria-labelledby="postsTitle">
        <div className="container">
          <div className={styles.inner}>
          {/* key：換篩選時，發文框的品種預設值跟著換 */}
          <Reveal><PostComposer key={breedId} breeds={breeds} defaultBreed={breedId} /></Reveal>

          <h2 id="postsTitle" className="sr-only">{t('community.listTitle')}</h2>
          <div className={styles.toolbar}>
            <div className={styles.chips} role="group" aria-label={t('community.filterLabel')}>
              <button type="button" className={`tag ${!breedId ? styles.isOn : ''}`} aria-pressed={!breedId} onClick={() => pickBreed('')}>
                {t('community.all')}
              </button>
              {breeds.map((b) => (
                <button key={b.id} ref={breedId === b.id ? activeChip : undefined} type="button" className={`tag ${breedId === b.id ? styles.isOn : ''}`} aria-pressed={breedId === b.id} onClick={() => pickBreed(b.id)}>
                  #{L(b, 'name')}
                </button>
              ))}
            </div>
            <div className={styles.sort} role="group" aria-label={t('community.sortLabel')}>
              {SORTS.map((s) => (
                <button key={s} type="button" className={`text-btn ${sort === s ? styles.sortOn : ''}`} aria-pressed={sort === s} onClick={() => setSort(s)}>
                  {t(`community.sort.${s}`)}
                </button>
              ))}
            </div>
          </div>

          {isPending && <p className="state-msg">{t('community.loading')}</p>}
          {isError && <p className="state-msg" role="alert">{t('community.loadError')}</p>}
          {!isPending && !isError && list.length === 0 && (
            <p className="state-msg">
              {current ? t('community.emptyBreed', { name: L(current, 'name') }) : t('community.empty')}
            </p>
          )}

          {/* 新貼文從上面滑進來、刪掉的貼文縮小淡出，其他卡片滑動補位 */}
          <ul className={styles.list}>
            <AnimatePresence mode="popLayout" initial={false}>
              {list.slice(0, shown).map((post) => (
                <motion.li
                  key={post.id}
                  layout
                  initial={{ opacity: 0, y: -16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.18 } }}
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                >
                  <PostCard post={post} breeds={breeds} />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>

          {list.length > shown && (
            <button type="button" className={`btn btn--paper ${styles.more}`} onClick={() => setShown((n) => n + PAGE)}>
              {t('community.more', { n: list.length - shown })}
            </button>
          )}
          </div>
        </div>
      </section>
    </>
  );
}
