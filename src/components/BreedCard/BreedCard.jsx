// 品種卡片：整張可以點進品種介紹頁，右上角是收藏肉球
//   <BreedCard breed={b} hasFullPage={Boolean(BREED_DETAIL_CONFIGS[b.id])} />
// ※ 卡片外層的 <motion.li>（篩選動畫）由使用的頁面負責，這個元件只畫卡片本身
import { Link } from 'react-router-dom';
import CatArt from '../CatArt/CatArt';
import FavoriteButton from '../FavoriteButton/FavoriteButton';
import { useI18n } from '../../i18n/useI18n';
import { asset } from '../../utils/storage';
import styles from './BreedCard.module.css';

// 卡片左邊的圖：用貓咪房間的手繪圖（breeds.json 的 scene.image），還沒畫的品種用向量貓
// 趴著的貓圖很寬，用 scene.cardPos 裁成方形頭像、保留臉；坐著、站著的貓整隻放進去
function CardCover({ breed }) {
  const { image, cardPos, cardFocus, cardHeight } = breed.scene ?? {};
  if (!image) return <div className={styles.cover}><CatArt look={breed.look} /></div>;
  // cardFocus（臉在圖上的 x% y%）＋ cardHeight（圖顯示多高）：把臉放在圖框正中間、可以放大
  const [fx, fy] = (cardFocus ?? '').split(' ');
  const mode = cardFocus ? styles.isFocus : cardPos ? styles.isCrop : '';
  const vars = cardFocus ? { '--fx': fx, '--fy': fy, '--h': `${cardHeight ?? 200}px` } : cardPos ? { '--pos': cardPos } : undefined;
  return (
    <div className={`${styles.cover} ${mode}`} style={vars}>
      {/* 名字就在右邊的標題，圖片只是裝飾，alt 留空 */}
      <img src={asset(image)} alt="" loading="lazy" decoding="async" />
    </div>
  );
}

export default function BreedCard({ breed, hasFullPage = false, showFavorite = true }) {
  const { t, L, lang } = useI18n();
  return (
    <article className={`sketch-card is-pressable ${styles.card}`}>
      <CardCover breed={breed} />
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
