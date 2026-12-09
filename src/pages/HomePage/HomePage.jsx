// 首頁 /：給還不認識貓的人一間可以逛的貓咪房間
// ① 貓咪房間主視覺（搜尋、標籤、逛逛貓咪房間、了解更多；第一次進站有三步驟導覽）
// ② 貓咪冷知識（看圖認識貓：點部位進冷知識頁）③ 貓咪品種輪播 ④ 貓咪聊天室最新貼文
// 區塊之間用 InkGap 引導線連起來
import { useCallback, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import InkGap from '../../components/InkGap/InkGap';
import Reveal from '../../components/Reveal/Reveal';
import { useBreeds, useKnowledge } from '../../api/queries';
import { usePageTitle } from '../../hooks/usePageTitle';
import { Html, useI18n } from '../../i18n/useI18n';
import { reduceMotion } from '../../utils/storage';
import HeroRoom from './HeroRoom';
import HomeChat from './HomeChat';
import KnowledgeCat from './KnowledgeCat';
import RoomCarousel from './RoomCarousel';
import styles from './HomePage.module.css';

export default function HomePage() {
  usePageTitle('home.title');
  const { t } = useI18n();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? ''; // Nav 搜尋會帶 ?q= 過來
  const knowledgeRef = useRef(null);
  const breedsQuery = useBreeds();
  const knowledgeQuery = useKnowledge();
  const breeds = breedsQuery.data ?? [];
  const knowledge = knowledgeQuery.data;
  const ready = breeds.length > 0 && Boolean(knowledge);
  const failed = breedsQuery.isError || knowledgeQuery.isError;

  // HashRouter 的網址 # 是路由用的，所以「了解更多」用按鈕捲動，不用 href="#knowledge"
  const scrollToKnowledge = useCallback(() => {
    knowledgeRef.current?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth' });
  }, []);
  const clearQuery = useCallback(() => { if (query) setParams({}, { replace: true }); }, [query, setParams]);

  const stateMsg = failed
    ? <p className="state-msg" role="alert">{t('error.load')}</p>
    : <p className="state-msg">{t('room.loading')}</p>;

  return (
    <>
      {/* ① 貓咪房間 */}
      {ready ? (
        <HeroRoom breeds={breeds} knowledge={knowledge} initialQuery={query} onClearQuery={clearQuery} onMore={scrollToKnowledge} />
      ) : (
        <section className={styles.loading}><div className="container">{stateMsg}</div></section>
      )}
      <InkGap label={t('guide.scroll')} />

      {/* ② 貓咪冷知識 */}
      <section ref={knowledgeRef} className={styles.knowledge} aria-labelledby="featureTitle">
        <div className="container">
          <Reveal as="header" className="section-head">
            <span className="eyebrow">Fun facts</span>
            <Html as="h2" id="featureTitle" k="feature.title" />
            <p>{t('feature.desc')}</p>
          </Reveal>
          <Reveal className={styles.knBody}>
            <KnowledgeCat />
            <Link className={`text-btn ${styles.knMore}`} to="/knowledge">{t('home.knMore')}</Link>
          </Reveal>
        </div>
      </section>
      <InkGap />

      {/* ③ 貓咪品種輪播 */}
      <section className={`section ${styles.catRoom}`} aria-labelledby="roomTitle">
        <div className="container">
          <Reveal as="header" className="section-head">
            <span className="eyebrow">Cat Room</span>
            <Html as="h2" id="roomTitle" k="room.title" vars={{ n: breeds.length || 13 }} />
            <p>{t('room.desc')}</p>
          </Reveal>
          <Reveal>{breeds.length ? <RoomCarousel breeds={breeds} /> : stateMsg}</Reveal>
        </div>
      </section>
      <InkGap />

      {/* ④ 貓咪聊天室最新貼文 */}
      <HomeChat />
    </>
  );
}
