import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/useI18n';
import { usePageTitle } from '../../hooks/usePageTitle';
import { asset } from '../../utils/storage';
import BackToBreeds from '../../components/BackToBreeds/BackToBreeds';
import CatArt from '../../components/CatArt/CatArt';
import FavoriteButton from '../../components/FavoriteButton/FavoriteButton';
import SimilarBreeds from '../../components/SimilarBreeds/SimilarBreeds';
import AnatomyModal from './AnatomyModal';
import MythModal from './MythModal';
import styles from './BreedDetailPage.module.css';

export default function FullBreedView({ breed, breeds, config }) {
  const { prefix, coats, tabs, parts, gameTo, recommendations } = config;
  usePageTitle(`${prefix}.pageTitle`);
  const { t } = useI18n();

  const [coatId, setCoatId] = useState(coats[0].id);
  const [activeTab, setActiveTab] = useState(tabs[0].id);
  const [partsOpen, setPartsOpen] = useState(false);
  const [mythsOpen, setMythsOpen] = useState(false);
  const tabRefs = useRef([]);

  // 透過推薦卡片切換到另一個有完整頁的品種時，重置毛色與分頁狀態
  useEffect(() => {
    setCoatId(coats[0].id);
    setActiveTab(tabs[0].id);
    setPartsOpen(false);
    setMythsOpen(false);
  }, [breed?.id, coats, tabs]);

  const currentCoat = coats.find((c) => c.id === coatId) || coats[0];
  const currentTab = tabs.find((tab) => tab.id === activeTab) || tabs[0];
  const tabItems = t(currentTab.itemsKey);

  const handleTabKeyDown = (e, idx) => {
    let nextIdx = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
    if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
    if (e.key === 'Home') nextIdx = 0;
    if (e.key === 'End') nextIdx = tabs.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      setActiveTab(tabs[nextIdx].id);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <section className={styles.hero} aria-labelledby="breedHeroTitle">
      <div className="container">
        <nav className="breadcrumb" aria-label={t('breadcrumb')}>
          <Link to="/">{t('nav.home')}</Link> <span aria-hidden="true">›</span>{' '}
          <Link to="/breeds">{t('nav.breeds')}</Link> <span aria-hidden="true">›</span>{' '}
          <span aria-current="page">{t(`${prefix}.crumb`)}</span>
        </nav>
        {breed && <BackToBreeds breed={breed} />}

        <h1 id="breedHeroTitle" className={styles.heroTitle}>{t(`${prefix}.title`)}</h1>

        <div className={styles.basic}>
          <article className={`sketch-card ${styles.photo}`}>
            <button
              className={`is-pressable ${styles.photoTrigger}`}
              type="button"
              aria-haspopup="dialog"
              aria-controls="breedPartsModal"
              aria-label={t(`${prefix}.partsOpenLabel`)}
              onClick={() => setPartsOpen(true)}
            >
              <span
                className={styles.photoVisual}
                data-pos={currentCoat.pos || '42'}
                aria-label={t(currentCoat.visualKey)}
              >
                {/* 還沒有照片的品種（img 留空）先顯示向量貓 */}
                {currentCoat.img
                  ? <img className={styles.photoImage} src={asset(currentCoat.img)} alt="" />
                  : <CatArt look={breed?.look} className={styles.photoArt} />}
              </span>
              <span className={`tag ${styles.photoHint}`} aria-hidden="true">
                <svg viewBox="0 0 24 24" focusable="false">
                  <ellipse cx="5.5" cy="8" rx="2" ry="3" fill="var(--accent-primary)" />
                  <ellipse cx="10.5" cy="5.5" rx="2" ry="3" fill="var(--accent-primary)" />
                  <ellipse cx="15.5" cy="5.5" rx="2" ry="3" fill="var(--accent-primary)" />
                  <ellipse cx="20" cy="8.5" rx="2" ry="3" fill="var(--accent-primary)" />
                  <path d="M4.5 15.5c0-3.1 3.4-5.2 7.5-5.2s7.5 2.1 7.5 5.2c0 2.2-2.1 3.6-4.1 3.1-1.1-.3-2.2-.3-3.4 0-2 .5-4.1-.9-4.1-3.1z" fill="var(--accent-primary)" />
                </svg>
                <span>{t(`${prefix}.partsHint`)}</span>
              </span>
            </button>
            <div className={styles.photoFooter}>
              <span aria-hidden="true" />
              <h2 className={styles.photoTitle}>{t(currentCoat.nameKey)}</h2>
              {breed && <FavoriteButton breed={breed} className={styles.photoFavorite} />}
            </div>
          </article>

          <article className={`sketch-card ${styles.profileCard}`} aria-labelledby="profileTitle">
            <header className={styles.profileHeader}>
              <h2 id="profileTitle">{t(`${prefix}.profileTitle`)}</h2>
            </header>
            <dl className={styles.profileBody}>
              <div className={styles.profileRow}>
                <dt>{t(`${prefix}.weight`)}</dt>
                <dd>{t(`${prefix}.weightValue`)}</dd>
              </div>
              <div className={`${styles.profileRow} ${styles.profileColors}`}>
                <dt>{t(`${prefix}.coatColor`)}</dt>
                <dd>
                  {coats.map((c) => {
                    const active = c.id === coatId;
                    return (
                      <button
                        key={c.id}
                        className={`tag ${styles.coat} ${active ? styles.isActive : ''}`}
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
              <div className={styles.profileRow}>
                <dt>{t(`${prefix}.shedding`)}</dt>
                <dd>{t(`${prefix}.sheddingValue`)}</dd>
              </div>
              <div className={styles.profileRow}>
                <dt>{t(`${prefix}.lifespan`)}</dt>
                <dd>{t(`${prefix}.lifespanValue`)}</dd>
              </div>
            </dl>
          </article>
        </div>

        <div className={styles.tabsWrap}>
          <div className={styles.tabs} role="tablist" aria-label={t(`${prefix}.tabsLabel`)}>
            {tabs.map((tab, idx) => {
              const active = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  ref={(el) => { tabRefs.current[idx] = el; }}
                  className={styles.tab}
                  type="button"
                  role="tab"
                  id={`breed-tab-${tab.id}`}
                  aria-selected={active}
                  aria-controls="breedTabPanel"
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
          className={`sketch-card ${styles.tabPanel}`}
          id="breedTabPanel"
          role="tabpanel"
          tabIndex={0}
          aria-labelledby={`breed-tab-${activeTab}`}
        >
          <div className={styles.tabContent} aria-live="polite">
            <h2>{t(currentTab.titleKey)}</h2>
            <ul>
              {Array.isArray(tabItems) && tabItems.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          </div>
        </section>

        <section className={styles.interactive} aria-labelledby="interactiveTitle">
          <div className={styles.divider}>
            <hr className="divider" />
            <h2 id="interactiveTitle">{t(`${prefix}.interactive`)}</h2>
            <hr className="divider" />
          </div>
          <div className={styles.interactiveButtons}>
            <button className="btn" type="button" onClick={() => setMythsOpen(true)}>
              {t(`${prefix}.mythButton`)}
            </button>
            {gameTo && (
              <Link className="btn" to={gameTo}>
                {t(`${prefix}.gameButton`)}
              </Link>
            )}
          </div>
        </section>

        <SimilarBreeds
          breeds={breeds}
          prefix={prefix}
          recommendations={recommendations}
        />
      </div>

      <MythModal open={mythsOpen} onClose={() => setMythsOpen(false)} prefix={prefix} />
      <AnatomyModal open={partsOpen} onClose={() => setPartsOpen(false)} prefix={prefix} parts={parts} />
    </section>
  );
}