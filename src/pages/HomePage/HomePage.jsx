// 首頁 /（從 legacy/index.html、legacy/css/home.css、legacy/js/home.js 移植）
// ① 搜尋＋建議標籤 ② 貓咪房間主視覺 ③ 貓房間輪播 ④ 冷知識分類卡片，區塊之間用 InkGap 引導線連起來
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import CatScene from '../../components/CatScene/CatScene';
import Icon from '../../components/Icon/Icon';
import InkGap from '../../components/InkGap/InkGap';
import Reveal from '../../components/Reveal/Reveal';
import { useBreeds, useKnowledge } from '../../api/queries';
import { usePageTitle } from '../../hooks/usePageTitle';
import { Html, useI18n } from '../../i18n/useI18n';
import { reduceMotion } from '../../utils/storage';
import SearchBox from './SearchBox';
import SuggestFilters from './SuggestFilters';
import RoomCarousel from './RoomCarousel';
import FeatureCards from './FeatureCards';
import styles from './HomePage.module.css';

export default function HomePage() {
  usePageTitle('home.title');
  const { t } = useI18n();
  const heroRef = useRef(null);
  const breedsQuery = useBreeds();
  const knowledgeQuery = useKnowledge();
  const breeds = breedsQuery.data ?? [];
  const knowledge = knowledgeQuery.data;
  const ready = breeds.length > 0 && Boolean(knowledge);
  const failed = breedsQuery.isError || knowledgeQuery.isError;

  // HashRouter 的網址 # 是路由用的，所以「了解更多」用按鈕捲動，不用 href="#heroVisual"
  const scrollToHero = () => heroRef.current?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth' });

  const stateMsg = failed
    ? <p className="state-msg" role="alert">{t('error.load')}</p>
    : <p className="state-msg">{t('room.loading')}</p>;

  return (
    <>
      {/* ① 搜尋 */}
      <section className={styles.searchHero} aria-labelledby="searchTitle">
        <div className="container">
          <Html as="h1" id="searchTitle" k="search.title" className={styles.title} />
          <button type="button" className={styles.seeMore} onClick={scrollToHero}>
            <span>{t('search.seeMore')}</span>
            <span className={styles.seeMoreArrow} aria-hidden="true"><Icon name="arrow" /></span>
          </button>
          {ready ? (
            <>
              <SearchBox breeds={breeds} knowledge={knowledge} />
              <SuggestFilters breeds={breeds} knowledge={knowledge} />
            </>
          ) : stateMsg}
          <InkGap label={t('guide.scroll')} />
        </div>
      </section>

      {/* ② 百科主視覺 */}
      <section ref={heroRef} className={styles.heroVisual} aria-labelledby="heroTitle">
        <div className="container">
          <Reveal className={`sketch-card ${styles.heroRoom}`}>
            <CatScene breeds={breeds} />
            <div className={styles.caption}>
              <div>
                <h2 id="heroTitle">{t('hero.title')}</h2>
                <p className={styles.hint}>{t('hero.hint')}</p>
              </div>
              <Link className="btn" to="/breeds">{t('hero.cta')}</Link>
            </div>
          </Reveal>
        </div>
        <InkGap />
      </section>

      {/* ③ 貓房間 */}
      <section className={styles.catRoom} aria-labelledby="roomTitle">
        <div className="container">
          <Reveal as="header" className="section-head">
            <span className="eyebrow">Cat Room</span>
            <Html as="h2" id="roomTitle" k="room.title" vars={{ n: breeds.length || 13 }} />
            <p>{t('room.desc')}</p>
          </Reveal>
          <Reveal>{breeds.length ? <RoomCarousel breeds={breeds} /> : stateMsg}</Reveal>
          <InkGap />
        </div>
      </section>

      {/* ④ 冷知識分類 */}
      <section className={`section ${styles.features}`} aria-labelledby="featureTitle">
        <div className="container">
          <Reveal as="header" className="section-head">
            <span className="eyebrow">Feature</span>
            <Html as="h2" id="featureTitle" k="feature.title" />
            <p>{t('feature.desc')}</p>
          </Reveal>
          {knowledge ? <FeatureCards categories={knowledge.categories} /> : stateMsg}
        </div>
      </section>
    </>
  );
}
