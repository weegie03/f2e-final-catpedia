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
import styles from './RagdollPage.module.css';

const COATS = [
  { id: 'seal', nameKey: 'ragdoll.sealName', visualKey: 'ragdoll.sealVisual', img: 'assets/images/ragdoll-seal.jpg' },
  { id: 'bluegray', nameKey: 'ragdoll.bluegrayName', visualKey: 'ragdoll.bluegrayVisual', img: 'assets/images/ragdoll-blue.jpg' },
  { id: 'chocolate', nameKey: 'ragdoll.chocolateName', visualKey: 'ragdoll.chocolateVisual', img: 'assets/images/ragdoll-chocolate.jpg' },
];

const TABS = [
  { id: 'overview', labelKey: 'ragdoll.tabOverview', titleKey: 'ragdoll.overviewTitle', itemsKey: 'ragdoll.overviewItems' },
  { id: 'personality', labelKey: 'ragdoll.tabPersonality', titleKey: 'ragdoll.personalityTitle', itemsKey: 'ragdoll.personalityItems' },
  { id: 'health', labelKey: 'ragdoll.tabHealth', titleKey: 'ragdoll.healthTitle', itemsKey: 'ragdoll.healthItems' },
  { id: 'diet', labelKey: 'ragdoll.tabDiet', titleKey: 'ragdoll.dietTitle', itemsKey: 'ragdoll.dietItems' },
];

export default function RagdollPage() {
  usePageTitle('ragdoll.pageTitle');
  const { t } = useI18n();
  const { data: breeds = [] } = useBreeds();
  const ragdoll = breeds.find((b) => b.id === 'ragdoll');

  const [coatId, setCoatId] = useState('seal');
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
    <section className={styles.ragdollHero} aria-labelledby="ragdollTitle">
      <div className="container">
        <nav className="breadcrumb" aria-label={t('breadcrumb')}>
          <Link to="/">{t('nav.home')}</Link>
          <span aria-hidden="true">›</span>
          <Link to="/breeds">{t('nav.breeds')}</Link>
          <span aria-hidden="true">›</span>
          <span aria-current="page">{t('ragdoll.crumb')}</span>
        </nav>

        {/* 每頁都要有一個 h1 主標題（語意化、螢幕閱讀器用） */}
        <h1 id="ragdollTitle" className={styles.ragdollTitle}>{t('ragdoll.title')}</h1>

        <div className={styles.ragdollBasic}>
          <article className={`sketch-card ${styles.ragdollPhoto}`}>
            <button
              className={`is-pressable ${styles.ragdollPhotoTrigger}`}
              type="button"
              aria-haspopup="dialog"
              aria-controls="ragdollPartsModal"
              aria-label={t('ragdoll.partsOpenLabel')}
              onClick={() => setPartsOpen(true)}
            >
              <span className={styles.ragdollPhotoVisual} data-coat={coatId} aria-label={t(currentCoat.visualKey)}>
                <img className={styles.ragdollPhotoImage} src={asset(currentCoat.img)} alt="" />
              </span>
              <span className={`tag ${styles.ragdollPhotoHint}`} aria-hidden="true">
                <svg viewBox="0 0 24 24" focusable="false">
                  <ellipse cx="5.5" cy="8" rx="2" ry="3" fill="var(--accent-primary)" />
                  <ellipse cx="10.5" cy="5.5" rx="2" ry="3" fill="var(--accent-primary)" />
                  <ellipse cx="15.5" cy="5.5" rx="2" ry="3" fill="var(--accent-primary)" />
                  <ellipse cx="20" cy="8.5" rx="2" ry="3" fill="var(--accent-primary)" />
                  <path d="M4.5 15.5c0-3.1 3.4-5.2 7.5-5.2s7.5 2.1 7.5 5.2c0 2.2-2.1 3.6-4.1 3.1-1.1-.3-2.2-.3-3.4 0-2 .5-4.1-.9-4.1-3.1z" fill="var(--accent-primary)" />
                </svg>
                <span>{t('ragdoll.partsHint')}</span>
              </span>
            </button>
            <div className={styles.ragdollPhotoFooter}>
              <span aria-hidden="true" />
              <h2 className={styles.ragdollPhotoTitle}>{t(currentCoat.nameKey)}</h2>
              {ragdoll && <FavoriteButton breed={ragdoll} className={styles.ragdollPhotoFavorite} />}
            </div>
          </article>

          <article className={`sketch-card ${styles.ragdollProfile}`} aria-labelledby="profileTitle">
            <header className={styles.ragdollProfileHeader}>
              <h2 id="profileTitle">{t('ragdoll.profileTitle')}</h2>
            </header>
            <dl className={styles.ragdollProfileBody}>
              <div className={styles.ragdollProfileRow}>
                <dt>{t('ragdoll.weight')}</dt>
                <dd>{t('ragdoll.weightValue')}</dd>
              </div>
              <div className={`${styles.ragdollProfileRow} ${styles.ragdollProfileColors}`}>
                <dt>{t('ragdoll.coatColor')}</dt>
                <dd>
                  {COATS.map((c) => {
                    const active = c.id === coatId;
                    return (
                      <button
                        key={c.id}
                        className={`tag ${styles.ragdollCoat}${active ? ` ${styles.isActive}` : ''}`}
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
              <div className={styles.ragdollProfileRow}>
                <dt>{t('ragdoll.shedding')}</dt>
                <dd>{t('ragdoll.sheddingValue')}</dd>
              </div>
              <div className={styles.ragdollProfileRow}>
                <dt>{t('ragdoll.lifespan')}</dt>
                <dd>{t('ragdoll.lifespanValue')}</dd>
              </div>
            </dl>
          </article>
        </div>

        <div className={styles.ragdollTabsWrap}>
          <div className={styles.ragdollTabs} role="tablist" aria-label={t('ragdoll.tabsLabel')}>
            {TABS.map((tab, idx) => {
              const active = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  ref={(el) => { tabRefs.current[idx] = el; }}
                  className={styles.ragdollTab}
                  type="button"
                  role="tab"
                  id={`ragdoll-tab-${tab.id}`}
                  aria-selected={active}
                  aria-controls="ragdollTabPanel"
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
          className={`sketch-card ${styles.ragdollTabPanel}`}
          id="ragdollTabPanel"
          role="tabpanel"
          tabIndex={0}
          aria-labelledby={`ragdoll-tab-${activeTab}`}
        >
          <div className={styles.ragdollTabContent} aria-live="polite">
            <h2>{t(currentTab.titleKey)}</h2>
            <ul>
              {Array.isArray(tabItems) && tabItems.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          </div>
        </section>

        <section className={styles.ragdollInteractive} aria-labelledby="interactiveTitle">
          <div className={styles.ragdollDivider}>
            <hr className="divider" />
            <h2 id="interactiveTitle">{t('ragdoll.interactive')}</h2>
            <hr className="divider" />
          </div>
          <div className={styles.ragdollInteractiveButtons}>
            <button className="btn" type="button" onClick={() => setMythsOpen(true)}>
              {t('ragdoll.mythButton')}
            </button>
            <Link className="btn" to="/game/ragdoll?new=1">
              {t('ragdoll.gameButton')}
            </Link>
          </div>
        </section>
        <SimilarBreeds
          breeds={breeds}
          prefix="ragdoll"
          recommendations={[
            { id: 'maine-coon', reasonKey: 'ragdoll.similarMaineCoon' },
            { id: 'norwegian-forest', reasonKey: 'ragdoll.similarNorwegianForest' },
            { id: 'siamese', reasonKey: 'ragdoll.similarSiamese' },
          ]}
        />
      </div>

      <MythModal open={mythsOpen} onClose={() => setMythsOpen(false)} />
      <AnatomyModal open={partsOpen} onClose={() => setPartsOpen(false)} />
    </section>
  );
}