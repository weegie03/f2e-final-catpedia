import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/useI18n';
import CatArt from '../CatArt/CatArt';
import styles from './SimilarBreeds.module.css';

export default function SimilarBreeds({ breeds, prefix, recommendations }) {
  const { t, L } = useI18n();
  const cards = recommendations
    .map(({ id, reasonKey }) => ({
      breed: breeds.find((breed) => breed.id === id),
      reasonKey,
    }))
    .filter(({ breed }) => breed);

  if (!cards.length) return null;

  return (
    <section className={styles.section} aria-labelledby={`${prefix}-similar-title`}>
      <header className="section-head">
        <h2 id={`${prefix}-similar-title`}>{t(`${prefix}.similarTitle`)}</h2>
        <p>{t(`${prefix}.similarDescription`)}</p>
      </header>
      <div className={styles.grid}>
        {cards.map(({ breed, reasonKey }) => (
          <Link
            key={breed.id}
            className={`sketch-card is-pressable ${styles.card}`}
            to={`/breeds/${breed.id}`}
          >
            <span className={styles.art} aria-hidden="true">
              <CatArt look={breed.look} />
            </span>
            <span className={styles.details}>
              <span className={styles.name}>{L(breed, 'name')}</span>
              <span className={`tag ${styles.reason}`}>{t(reasonKey)}</span>
              <span className={styles.viewPrompt}>{t(`${prefix}.similarViewHint`)}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
