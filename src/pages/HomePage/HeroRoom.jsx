// 首頁主視覺：貓咪房間大圖，上面疊著搜尋框＋品種標籤（左上）、「逛逛貓咪房間」（左下）、「了解更多」（右下）
// 搜尋或勾選標籤時，符合的貓在房間裡亮起來，房間下方同時列出結果（手機、螢幕閱讀器、還沒進房間的貓都看得到）
// 第一次進站時，三個區塊依序亮起做導覽（HomeTour.jsx）
// 搜尋區可以收成左上角的放大鏡，讓整間房間露出來，滑鼠移到貓身上看名字
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import CatArt from '../../components/CatArt/CatArt';
import CatScene from '../../components/CatScene/CatScene';
import Icon from '../../components/Icon/Icon';
import { Html, useI18n } from '../../i18n/useI18n';
import { tourEnd, tourPause } from '../../store/uiSlice';
import { reduceMotion } from '../../utils/storage';
import SearchBox from './SearchBox';
import SuggestFilters from './SuggestFilters';
import { TourBubble, TourResume } from './HomeTour';
import styles from './HeroRoom.module.css';

// 搜尋和標籤都有條件時取交集；只有一邊有條件就用那一邊；都沒有 = null（全部貓正常顯示）
const combine = (a, b) => (a && b ? a.filter((id) => b.includes(id)) : a ?? b);

export default function HeroRoom({ breeds, knowledge, initialQuery, onClearQuery, onMore }) {
  const { t, L } = useI18n();
  const dispatch = useDispatch();
  const introDone = useSelector((state) => state.ui.intro === 'done');
  const tour = useSelector((state) => state.ui.tour);
  const showTour = introDone && tour.step !== null;
  const step = showTour && !tour.paused ? tour.step : null; // 目前亮起的導覽步驟

  const [searchIds, setSearchIds] = useState(null);
  const [filterIds, setFilterIds] = useState(null);
  const [resetKey, setResetKey] = useState(0);
  const lit = combine(searchIds, filterIds);
  const litBreeds = lit ? breeds.filter((b) => lit.includes(b.id)) : [];

  // 搜尋區收起來（放大鏡）；導覽第 1 步、從 Nav 搜尋過來時一定展開
  const [collapsed, setCollapsed] = useState(false);
  const open = !collapsed || step === 0;
  const toggleRef = useRef(null);
  const inputRef = useRef(null);
  const userToggled = useRef(false);
  useEffect(() => { if (initialQuery) setCollapsed(false); }, [initialQuery]);
  // 使用者按了收起／展開之後，焦點移到另一顆按鈕或搜尋框，鍵盤使用者才不會迷路
  useEffect(() => {
    if (!userToggled.current) return;
    userToggled.current = false;
    (open ? inputRef : toggleRef).current?.focus();
  }, [open]);
  const toggle = (next) => { userToggled.current = true; setCollapsed(next); };

  const searchRef = useRef(null);
  const roomBtnRef = useRef(null);
  const moreRef = useRef(null);

  // 導覽換步驟時，把亮起的元件捲到畫面中間；按 Esc 關閉導覽
  useEffect(() => {
    if (step === null) return undefined;
    const target = [searchRef, roomBtnRef, moreRef][step].current;
    target?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'center' });
    const onKey = (e) => { if (e.key === 'Escape') dispatch(tourEnd()); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [step, dispatch]);

  // 導覽第 1 步時使用者直接點搜尋框 → 先暫停，讓他搜尋
  const pauseOnSearch = () => { if (step === 0) dispatch(tourPause()); };

  const clearAll = useCallback(() => {
    setSearchIds(null);
    setFilterIds(null);
    setResetKey((k) => k + 1);
    onClearQuery();
  }, [onClearQuery]);

  const spot = (n) => (step === n ? styles.isSpot : '');

  return (
    <section className={styles.hero} aria-labelledby="heroTitle">
      <div className="container">
        <div className={styles.room}>
          <CatScene breeds={breeds} highlight={lit} />

          <div className={`${styles.searchArea} ${step === 0 ? styles.areaSpot : ''}`}>
            {/* 收起時：左上角一顆放大鏡（有亮起的貓時顯示數字） */}
            <AnimatePresence>
              {!open && (
                <motion.div
                  key="lens"
                  className={styles.lensRow}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.1 } }}
                >
                  <button
                    ref={toggleRef}
                    type="button"
                    className={styles.lens}
                    aria-expanded="false"
                    aria-controls="heroSearch"
                    aria-label={t('home.searchOpen')}
                    onClick={() => toggle(false)}
                  >
                    <Icon name="search" />
                    {lit && <span className={styles.lensBadge}>{litBreeds.length}</span>}
                  </button>
                  <span className={styles.lensHint}>{t('home.roomHint')}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 展開時：霧面搜尋區。收起時只是藏起來不拆掉，輸入的字和勾的標籤都還在 */}
            <motion.div
              id="heroSearch"
              ref={searchRef}
              className={`${styles.panel} ${spot(0)}`}
              onFocusCapture={pauseOnSearch}
              onPointerDown={pauseOnSearch}
              initial={false}
              animate={open
                ? { display: 'block', opacity: 1, scale: 1 }
                : { opacity: 0, scale: 0.4, transitionEnd: { display: 'none' } }}
              transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <button
                type="button"
                className={styles.collapse}
                aria-expanded="true"
                aria-controls="heroSearch"
                aria-label={t('home.searchClose')}
                title={t('home.searchClose')}
                onClick={() => toggle(true)}
              >
                <Icon name="chevronLeft" />
              </button>
              <Html as="h1" id="heroTitle" k="search.title" className={styles.title} />
              <SearchBox key={`s-${initialQuery}-${resetKey}`} breeds={breeds} knowledge={knowledge} initialQuery={initialQuery} onMatch={setSearchIds} inputRef={inputRef} />
              <SuggestFilters key={`f-${resetKey}`} breeds={breeds} onMatch={setFilterIds} />
            </motion.div>
            {step === 0 && <TourBubble step={0} placement="right" />}
          </div>

          <div className={styles.actions}>
            <div className={`${styles.actionArea} ${step === 1 ? styles.areaSpot : ''}`}>
              <Link
                ref={roomBtnRef}
                to="/breeds"
                className={`${styles.roomBtn} ${spot(1)}`}
                onClick={() => { if (step === 1) dispatch(tourPause()); }}
              >
                <span>{t('home.roomBtn')}</span>
                <span className={styles.arrow} aria-hidden="true"><Icon name="arrow" /></span>
              </Link>
              {step === 1 && <TourBubble step={1} placement="above" />}
            </div>
            <div className={`${styles.actionArea} ${step === 2 ? styles.areaSpot : ''}`}>
              <button
                ref={moreRef}
                type="button"
                className={`${styles.moreBtn} ${spot(2)}`}
                onClick={() => { if (step === 2) dispatch(tourEnd()); onMore(); }}
              >
                <span>{t('search.seeMore')}</span>
                <span className={styles.down} aria-hidden="true"><Icon name="arrow" /></span>
              </button>
              {step === 2 && <TourBubble step={2} placement="aboveRight" />}
            </div>
          </div>
        </div>

        {/* 房間下方的結果列：亮起幾隻、是哪幾隻、清除 */}
        <div className={styles.litBar} aria-live="polite">
          {lit && (
            <>
              <p>{litBreeds.length ? t('home.lit', { n: litBreeds.length }) : t('home.litNone')}</p>
              {litBreeds.length > 0 && (
                <ul className={styles.litList}>
                  {litBreeds.map((b) => (
                    <li key={b.id}>
                      <Link className={styles.miniCat} to={`/breeds/${b.id}`}>
                        <CatArt look={b.look} className={styles.miniArt} />
                        <span>{L(b, 'name')}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <button type="button" className="text-btn" onClick={clearAll}>{t('home.litClear')}</button>
            </>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showTour && tour.paused && <TourResume step={tour.step} />}
      </AnimatePresence>
    </section>
  );
}
