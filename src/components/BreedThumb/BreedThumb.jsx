// 品種小圖：用貓咪房間的手繪圖（breeds.json 的 scene.image），還沒畫的品種用向量貓
//   <BreedThumb breed={b} className={styles.art} />   （圖框寬度、高度由使用的地方決定）
// 趴著的貓圖很寬，用 scene.cardPos 裁成方形頭像、保留臉；坐著、站著的貓整隻放進去
// cardFocus（臉在圖上的 x% y%）＋ cardHeight（圖顯示多高）：把臉放在圖框正中間、可以放大
// 品種卡片、相似品種推薦共用；放在 .is-pressable 卡片裡，hover 時圖會稍微放大
import CatArt from '../CatArt/CatArt';
import { asset } from '../../utils/storage';
import styles from './BreedThumb.module.css';

export default function BreedThumb({ breed, className = '' }) {
  const { image, cardPos, cardFocus, cardHeight } = breed.scene ?? {};
  if (!image) return <span className={`${styles.thumb} ${className}`} aria-hidden="true"><CatArt look={breed.look} /></span>;
  const [fx, fy] = (cardFocus ?? '').split(' ');
  const mode = cardFocus ? styles.isFocus : cardPos ? styles.isCrop : '';
  const vars = cardFocus ? { '--fx': fx, '--fy': fy, '--h': `${cardHeight ?? 200}px` } : cardPos ? { '--pos': cardPos } : undefined;
  return (
    <span className={`${styles.thumb} ${mode} ${className}`} style={vars} aria-hidden="true">
      {/* 品種名字就在旁邊的標題，圖片只是裝飾，alt 留空 */}
      <img src={asset(image)} alt="" loading="lazy" decoding="async" />
    </span>
  );
}
