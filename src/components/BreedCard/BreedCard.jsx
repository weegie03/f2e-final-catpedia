// 品種卡片：整張可以點進品種介紹頁，右上角是收藏肉球
//   <BreedCard breed={b} hasFullPage={Boolean(BREED_DETAIL_CONFIGS[b.id])} />
// ※ 卡片外層的 <motion.li>（篩選動畫）由使用的頁面負責，這個元件只畫卡片本身
// stacked：圖在上、文字在下（品種總覽一排 4 張，卡片比較窄時用）；手機 1 欄時自動變回左圖右文
import { Link } from 'react-router-dom';
import BreedThumb from '../BreedThumb/BreedThumb';
import FavoriteButton from '../FavoriteButton/FavoriteButton';
import { useI18n } from '../../i18n/useI18n';
import styles from './BreedCard.module.css';

export default function BreedCard({ breed, hasFullPage = false, showFavorite = true, stacked = false }) {
  const { t, L, lang } = useI18n();
  return (
    <article className={`sketch-card is-pressable ${styles.card} ${stacked ? styles.isStacked : ''}`}>
      <BreedThumb breed={breed} className={styles.cover} />
      <div className={styles.body}>
        <h3>
          {/* 連結用 ::after 撐滿整張卡片，整張卡都可以點 */}
          <Link to={`/breeds/${breed.id}`} className={styles.link}>{L(breed, 'name')}</Link>
        </h3>
        <p className={styles.sub}>{lang === 'en' ? breed.name_zh : breed.name_en} · {L(breed, 'origin')}</p>
        <p className={styles.meta}>{L(breed, 'size')} · {L(breed, 'coat')}</p>
        <p className={styles.summary}>{L(breed, 'summary')}</p>
        {hasFullPage
          ? <span className={styles.more}>{t('breeds.more')}</span>
          : <span className={styles.soon}>{t('breeds.soon')}</span>}
      </div>
      {showFavorite && <FavoriteButton breed={breed} className={styles.fav} />}
    </article>
  );
}
