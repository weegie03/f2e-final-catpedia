// 品種總覽頁 /breeds：① 貓咪房間 ② 篩選 ③ 全部品種卡片
// 篩選時卡片用 Framer Motion 的 layout 動畫：留下來的卡片滑到新位置，被篩掉的縮小淡出
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import CatScene from '../../components/CatScene/CatScene';
import BreedFilter from '../../components/BreedFilter/BreedFilter';
import BreedCard from '../../components/BreedCard/BreedCard';
import { useI18n, Html } from '../../i18n/useI18n';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useBreeds, useFavorites } from '../../api/queries';
import { selectUser } from '../../store/authSlice';
import { emptySelection, matchesFilters } from '../../utils/breedFilters';
import { BREED_DETAIL_CONFIGS } from '../BreedDetailPage/breedDetailConfigs';
import styles from './BreedsPage.module.css';

// 卡片進場、退場的樣子（layout 動畫負責「移動到新位置」）
const cardMotion = {
  initial: { opacity: 0, scale: 0.85 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.85, transition: { duration: 0.18 } },
  transition: { type: 'spring', stiffness: 380, damping: 32 },
};

export default function BreedsPage() {
  const { t } = useI18n();
  usePageTitle('breeds.pageTitle');
  const user = useSelector(selectUser);
  const { data: breeds = [], isPending, isError } = useBreeds();
  const { data: favorites = [] } = useFavorites();

  // 篩選條件是這一頁自己的狀態，用 useState
  const [selection, setSelection] = useState(emptySelection);
  const [favOnly, setFavOnly] = useState(false);

  const shown = useMemo(
    () => breeds.filter((b) => matchesFilters(b, selection) && (!favOnly || favorites.includes(b.id))),
    [breeds, selection, favOnly, favorites],
  );

  return (
    <>
      {/* ① 貓咪房間 */}
      <section className={styles.hero} aria-labelledby="breedsTitle">
        <div className="container">
          <nav className="breadcrumb" aria-label={t('breadcrumb')}>
            <Link to="/">{t('nav.home')}</Link> <span aria-hidden="true">›</span>{' '}
            <span aria-current="page">{t('breeds.crumb')}</span>
          </nav>
          <span className="eyebrow">Breeds</span>
          <Html as="h1" id="breedsTitle" k="breeds.title" />
          <p className={styles.desc}>{t('breeds.desc')}</p>
          <div className={styles.scene}><CatScene breeds={breeds} /></div>
        </div>
      </section>

      {/* ② ③ 篩選 + 全部品種 */}
      <section className="section" aria-labelledby="breedsListTitle">
        <div className="container">
          <header className="section-head">
            <span className="eyebrow">All breeds</span>
            <h2 id="breedsListTitle">{t('breeds.listTitle')}</h2>
            <p>{t('breeds.listDesc', { n: breeds.length })}</p>
          </header>

          <BreedFilter
            selection={selection}
            onChange={setSelection}
            favOnly={favOnly}
            onFavOnlyChange={setFavOnly}
            showFavOnly={Boolean(user)}
          />

          {isPending && <p className="state-msg">{t('room.loading')}</p>}
          {isError && <p className="state-msg" role="alert">{t('error.load')}</p>}

          {!isPending && !isError && (
            <>
              <p className={styles.count} aria-live="polite">{t('filter.result', { n: shown.length })}</p>
              <LayoutGroup>
                <motion.ul className={styles.grid} layout>
                  <AnimatePresence mode="popLayout" initial={false}>
                    {shown.map((b) => (
                      <motion.li key={b.id} layout {...cardMotion}>
                        <BreedCard breed={b} hasFullPage={Boolean(BREED_DETAIL_CONFIGS[b.id])} />
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </motion.ul>
              </LayoutGroup>
              {shown.length === 0 && <p className="state-msg">{t('filter.none')}</p>}
            </>
          )}
        </div>
      </section>
    </>
  );
}
