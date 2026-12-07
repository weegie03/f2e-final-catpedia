// 冷知識 /knowledge（從 legacy/knowledge.html、legacy/css/knowledge.css、legacy/js/knowledge.js 移植）
// 目前的分類存在網址：/knowledge?tab=eye_features&card=eye-02
//   → 重新整理、分享連結、從首頁搜尋結果點進來，都會停在同一個分類和卡片
import { useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useKnowledge } from '../../api/queries';
import { usePageTitle } from '../../hooks/usePageTitle';
import { Html, useI18n } from '../../i18n/useI18n';
import { reduceMotion } from '../../utils/storage';
import KnowledgeTabs from './KnowledgeTabs';
import CategoryArticle from './CategoryArticle';
import FlipCards from '../../components/FlipCards/FlipCards';
import styles from './KnowledgePage.module.css';

export default function KnowledgePage() {
  usePageTitle('kn.pageTitle');
  const { t } = useI18n();
  const { data, isPending, isError } = useKnowledge();
  const [params, setParams] = useSearchParams();
  const panelRef = useRef(null);

  const categories = data?.categories ?? [];
  const category = categories.find((c) => c.id === params.get('tab')) || categories[0];
  const index = categories.indexOf(category);
  const cardId = params.get('card');

  // 換分類：更新網址（replace，不會讓「上一頁」塞滿頁籤紀錄），拿掉 card
  const selectTab = (id, { scroll = false } = {}) => {
    setParams({ tab: id }, { replace: true });
    // 頁面已經往下捲過頭時，捲回內容開頭
    if (scroll && panelRef.current && panelRef.current.getBoundingClientRect().top < 0) {
      panelRef.current.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth' });
    }
  };

  return (
    <>
      <section className={styles.hero}>
        <div className="container">
          <nav className="breadcrumb" aria-label={t('breadcrumb')}>
            <Link to="/">{t('nav.home')}</Link> <span aria-hidden="true">›</span>{' '}
            <span aria-current="page">{t('kn.crumb')}</span>
          </nav>
          <span className="eyebrow">Features</span>
          <Html as="h1" k="kn.title" />
          <p className={styles.desc}>{t('kn.desc')}</p>
        </div>
      </section>

      {isPending && <p className="state-msg">{t('kn.loading')}</p>}
      {isError && <p className="state-msg" role="alert">{t('error.load')}</p>}

      {category && (
        <>
          <KnowledgeTabs categories={categories} current={category.id} onSelect={selectTab} />
          <section
            ref={panelRef}
            id="knPanel"
            className={`container ${styles.panel}`}
            role="tabpanel"
            aria-labelledby={`tab-${category.id}`}
          >
            <CategoryArticle category={category} index={index} />
            <h2 className={styles.quizTitle}>{t('kn.quizTitle')}</h2>
            <FlipCards
              key={category.id}
              items={data.items.filter((it) => it.category === category.id)}
              targetId={cardId}
            />
          </section>
        </>
      )}
    </>
  );
}
