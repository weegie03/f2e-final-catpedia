// ④ Feature：四張冷知識分類卡片，點了進入冷知識頁的那個分類
import { Link } from 'react-router-dom';
import CatArt from '../../components/CatArt/CatArt';
import Reveal from '../../components/Reveal/Reveal';
import { useI18n } from '../../i18n/useI18n';
import { knowledgeUrl } from './searchIndex';
import styles from './FeatureCards.module.css';

// 每個分類配一隻不同樣子的貓
const CATEGORY_LOOK = {
  coat_color: { color: 'var(--accent-primary)' },
  fur_pattern: { color: 'var(--accent-secondary)', pattern: 'tabby' },
  eye_features: { color: 'var(--surface-paper)', eye: 'var(--accent-primary)' },
  body_shape: { color: 'var(--text-primary)', eye: 'var(--bg-main)', fluffy: true },
};

export default function FeatureCards({ categories }) {
  const { t, L, lang } = useI18n();
  const shorten = (text = '') => {
    const max = lang === 'en' ? 70 : 34;
    return text.length > max ? `${text.slice(0, max).trim()}…` : text;
  };

  return (
    <ul className={styles.grid}>
      {categories.map((c, i) => (
        <Reveal as="li" key={c.id} delay={i * 0.08}>
          <Link className={`sketch-card is-pressable ${styles.card}`} to={knowledgeUrl(c.id)}>
            <div className={styles.art}><CatArt look={CATEGORY_LOOK[c.id]} className={styles.cat} /></div>
            <span className={styles.en}>{c.short}</span>
            <h3 className={styles.name}>{L(c, 'name')}</h3>
            <p className={styles.intro}>{shorten(L(c, 'intro'))}</p>
            <span className={styles.more} aria-hidden="true">{t('feature.more')}</span>
          </Link>
        </Reveal>
      ))}
    </ul>
  );
}
