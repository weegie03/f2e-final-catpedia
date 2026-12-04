import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/useI18n';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useBreeds } from '../../api/queries';
import { asset } from '../../utils/storage';
import FavoriteButton from '../../components/FavoriteButton/FavoriteButton';
import SimilarBreeds from '../../components/SimilarBreeds/SimilarBreeds';
import AnatomyModal from './AnatomyModal';
import MythModal from './MythModal';
import styles from './BritishPage.module.css';

const COATS = [
  { id: 'blue', nameKey: 'british.blueName', descKey: 'british.blueDescription', visualKey: 'british.blueVisual', img: asset('assets/images/british-blue.jpg') },
  { id: 'silver', nameKey: 'british.silverName', descKey: 'british.silverDescription', visualKey: 'british.silverVisual', img: asset('assets/images/british-silver.jpg') },
  { id: 'golden', nameKey: 'british.goldenName', descKey: 'british.goldenDescription', visualKey: 'british.goldenVisual', img: asset('assets/images/british-golden.jpg') },
];

const TABS = [
  { id: 'overview', labelKey: 'british.tabOverview', titleKey: 'british.overviewTitle', itemsKey: 'british.overviewItems' },
  { id: 'personality', labelKey: 'british.tabPersonality', titleKey: 'british.personalityTitle', itemsKey: 'british.personalityItems' },
  { id: 'health', labelKey: 'british.tabHealth', titleKey: 'british.healthTitle', itemsKey: 'british.healthItems' },
  { id: 'diet', labelKey: 'british.tabDiet', titleKey: 'british.dietTitle', itemsKey: 'british.dietItems' },
];

export default function BritishPage() {
  usePageTitle('british.pageTitle');
  const { t } = useI18n();
  const { data: breeds = [] } = useBreeds();
  const britishShorthair = breeds.find((breed) => breed.id === 'british-shorthair');

  const [coatId, setCoatId] = useState('blue');
  const [activeTab, setActiveTab] = useState('overview');
  const [partsOpen, setPartsOpen] = useState(false);
  const [mythsOpen, setMythsOpen] = useState(false);
  const tabRefs = useRef([]);

  const currentCoat = COATS.find((c) => c.id === coatId) || COATS[0];
  const currentTab = TABS.find((tab) => tab.id === activeTab) || TABS[0];
  const tabItems = t(currentTab.itemsKey);

  const handleTabKeyDown = (e, idx) => {
    let nextIdx = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % TABS.length;
    if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + TABS.length) % TABS.length;
    if (e.key === 'Home') nextIdx = 0;
    if (e.key === 'End') nextIdx = TABS.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      setActiveTab(TABS[nextIdx].id);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <section className={styles.britishHero} aria-labelledby="britishTitle">
      <div className="container">
        <nav className="breadcrumb" aria-label={t('breadcrumb')}>
          <Link to="/">{t('nav.home')}</Link>
          <span aria-hidden="true">›</span>
          <Link to="/breeds">{t('nav.breeds')}</Link>
          <span aria-hidden="true">›</span>
          <span aria-current="page">{t('british.crumb')}</span>
        </nav>

        {/* 每頁都要有一個 h1 主標題（語意化、螢幕閱讀器用） */}
        <h1 id="britishTitle" className={styles.britishTitle}>{t('british.title')}</h1>

        <div className={styles.britishBasic}>
          <article className={`sketch-card ${styles.britishPhoto}`}>
            <button
              className={`is-pressable ${styles.britishPhotoTrigger}`}
              type="button"
              aria-haspopup="dialog"
              aria-controls="britishPartsModal"
              aria-label={t('british.partsOpenLabel')}
              onClick={() => setPartsOpen(true)}
            >
              <span className={styles.britishPhotoVisual} data-coat={coatId} aria-label={t(currentCoat.visualKey)}>
                <img className={styles.britishPhotoImage} src={currentCoat.img} alt="" />
              </span>
              <span className={`tag ${styles.britishPhotoHint}`} aria-hidden="true">
                <svg viewBox="0 0 24 24" focusable="false">
                  <ellipse cx="5.5" cy="8" rx="2" ry="3" fill="var(--accent-primary)" />
                  <ellipse cx="10.5" cy="5.5" rx="2" ry="3" fill="var(--accent-primary)" />
                  <ellipse cx="15.5" cy="5.5" rx="2" ry="3" fill="var(--accent-primary)" />
                  <ellipse cx="20" cy="8.5" rx="2" ry="3" fill="var(--accent-primary)" />
                  <path d="M4.5 15.5c0-3.1 3.4-5.2 7.5-5.2s7.5 2.1 7.5 5.2c0 2.2-2.1 3.6-4.1 3.1-1.1-.3-2.2-.3-3.4 0-2 .5-4.1-.9-4.1-3.1z" fill="var(--accent-primary)" />
                </svg>
                <span>{t('british.partsHint')}</span>
              </span>
            </button>
            <div className={styles.britishPhotoFooter}>
              <span aria-hidden="true" />
              <h2 className={styles.britishPhotoTitle}>{t(currentCoat.nameKey)}</h2>
              {britishShorthair && (
                <FavoriteButton breed={britishShorthair} className={styles.britishPhotoFavorite} />
              )}
            </div>
          </article>

          <article className={`sketch-card ${styles.britishProfile}`} aria-labelledby="profileTitle">
            <header className={styles.britishProfileHeader}>
              <h2 id="profileTitle">{t('british.profileTitle')}</h2>
            </header>
            <dl className={styles.britishProfileBody}>
              <div className={styles.britishProfileRow}>
                <dt>{t('british.weight')}</dt>
                <dd>{t('british.weightValue')}</dd>
              </div>
              <div className={`${styles.britishProfileRow} ${styles.britishProfileColors}`}>
                <dt>{t('british.coatColor')}</dt>
                <dd>
                  {COATS.map((c) => {
                    const active = c.id === coatId;
                    return (
                      <button
                        key={c.id}
                        className={`tag ${styles.britishCoat}${active ? ` ${styles.isActive}` : ''}`}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setCoatId(c.id)}
                      >
                        {t(c.nameKey)}
                      </button>
                    );
                  })}
                </dd>
              </div>
              <div className={styles.britishProfileRow}>
                <dt>{t('british.shedding')}</dt>
                <dd>{t('british.sheddingValue')}</dd>
              </div>
              <div className={styles.britishProfileRow}>
                <dt>{t('british.lifespan')}</dt>
                <dd>{t('british.lifespanValue')}</dd>
              </div>
            </dl>
          </article>
        </div>

        <div className={styles.britishTabsWrap}>
          <div className={styles.britishTabs} role="tablist" aria-label={t('british.tabsLabel')}>
            {TABS.map((tab, idx) => {
              const active = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  ref={(el) => { tabRefs.current[idx] = el; }}
                  className={styles.britishTab}
                  type="button"
                  role="tab"
                  id={`british-tab-${tab.id}`}
                  aria-selected={active}
                  aria-controls="britishTabPanel"
                  tabIndex={active ? 0 : -1}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                >
                  {t(tab.labelKey)}
                </button>
              );
            })}
          </div>
        </div>

        <section
          className={`sketch-card ${styles.britishTabPanel}`}
          id="britishTabPanel"
          role="tabpanel"
          tabIndex={0}
          aria-labelledby={`british-tab-${activeTab}`}
        >
          <div className={styles.britishTabContent} aria-live="polite">
            <h2>{t(currentTab.titleKey)}</h2>
            <ul>
              {Array.isArray(tabItems) && tabItems.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          </div>
        </section>

        <section className={styles.britishInteractive} aria-labelledby="interactiveTitle">
          <div className={styles.britishDivider}>
            <hr className="divider" />
            <h2 id="interactiveTitle">{t('british.interactive')}</h2>
            <hr className="divider" />
          </div>
          <div className={styles.britishInteractiveButtons}>
            <button className="btn" type="button" onClick={() => setMythsOpen(true)}>
              {t('british.mythButton')}
            </button>
            <Link className="btn" to="/game/british?new=1">
              {t('british.gameButton')}
            </Link>
          </div>
        </section>
        <SimilarBreeds
          breeds={breeds}
          prefix="british"
          recommendations={[
            { id: 'american-shorthair', reasonKey: 'british.similarAmericanShorthair' },
            { id: 'scottish-fold', reasonKey: 'british.similarScottishFold' },
            { id: 'russian-blue', reasonKey: 'british.similarRussianBlue' },
          ]}
        />
      </div>

      <MythModal open={mythsOpen} onClose={() => setMythsOpen(false)} />
      <AnatomyModal open={partsOpen} onClose={() => setPartsOpen(false)} />
    </section>
  );
}