// 品種介紹頁 /breeds/:breedId
// ▶ 有完整介紹頁的品種（pages/breedPages.js 有登記）→ 顯示那個頁面元件
// ▶ 還沒有的品種 → 用 breeds.json 的資料產生基本介紹
import { Suspense } from 'react';
import { Link, useParams } from 'react-router-dom';
import CatArt from '../../components/CatArt/CatArt';
import FavoriteButton from '../../components/FavoriteButton/FavoriteButton';
import { useI18n } from '../../i18n/useI18n';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useBreeds } from '../../api/queries';
import { BREED_PAGES } from '../breedPages';
import styles from './BreedDetailPage.module.css';

const FIELDS = ['origin', 'size', 'coat', 'energy', 'shedding'];

function BasicBreedPage({ breed }) {
  const { t, L, lang } = useI18n();
  const name = L(breed, 'name');
  usePageTitle('breedDetail.pageTitle', { name });

  return (
    <section className="section">
      <div className="container">
        <nav className="breadcrumb" aria-label={t('breadcrumb')}>
          <Link to="/">{t('nav.home')}</Link> <span aria-hidden="true">›</span>{' '}
          <Link to="/breeds">{t('breeds.crumb')}</Link> <span aria-hidden="true">›</span>{' '}
          <span aria-current="page">{name}</span>
        </nav>

        <article className={`sketch-card ${styles.card}`}>
          <div className={styles.art}><CatArt look={breed.look} /></div>
          <div className={styles.body}>
            <div className={styles.head}>
              <div>
                <span className="eyebrow">{lang === 'en' ? breed.name_zh : breed.name_en}</span>
                <h1>{name}</h1>
              </div>
              <FavoriteButton breed={breed} />
            </div>
            <p>{L(breed, 'summary')}</p>
            <dl className={styles.profile}>
              {FIELDS.map((f) => (
                <div key={f} className={styles.row}>
                  <dt>{t(`field.${f}`)}</dt>
                  <dd>{L(breed, f)}</dd>
                </div>
              ))}
            </dl>
            <p className={styles.soon}>
              <strong>{t('breedDetail.soonTitle', { name })}</strong><br />
              {t('breedDetail.soonDesc')}
            </p>
            <Link className="btn btn--paper" to="/breeds">{t('breedDetail.back')}</Link>
          </div>
        </article>
      </div>
    </section>
  );
}

export default function BreedDetailPage() {
  const { breedId } = useParams();
  const { t } = useI18n();
  const { data: breeds = [], isPending, isError } = useBreeds();

  const FullPage = BREED_PAGES[breedId];
  if (FullPage) {
    return (
      <Suspense fallback={<p className="state-msg">{t('room.loading')}</p>}>
        <FullPage />
      </Suspense>
    );
  }

  if (isPending) return <p className="state-msg">{t('room.loading')}</p>;
  if (isError) return <p className="state-msg" role="alert">{t('error.load')}</p>;

  const breed = breeds.find((b) => b.id === breedId);
  if (!breed) {
    return (
      <section className="section">
        <div className="container state-msg">
          <p>{t('breedDetail.notFound')}</p>
          <Link className="btn btn--paper" to="/breeds">{t('breedDetail.back')}</Link>
        </div>
      </section>
    );
  }
  return <BasicBreedPage breed={breed} />;
}
