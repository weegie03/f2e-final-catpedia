// 貓咪房間：底圖上放可以點的貓（首頁主視覺、品種總覽頁共用）
// 只放 breeds.json 裡有 scene 欄位的品種：
//   scene.x / scene.y：貓腳底中心點在圖上的位置（百分比）；scene.w：貓的寬度（百分比）
//   scene.image：手繪圖路徑（例如 "assets/images/ragdoll-scene.png"），留空就用向量貓
import { Link } from 'react-router-dom';
import CatArt from '../CatArt/CatArt';
import { useI18n } from '../../i18n/useI18n';
import { asset } from '../../utils/storage';
import styles from './CatScene.module.css';

export default function CatScene({ breeds = [] }) {
  const { t, L } = useI18n();
  return (
    <div className={`sketch-card ${styles.scene}`}>
      <div className={styles.stage} role="group" aria-label={t('breeds.sceneLabel')}>
        <img src={asset('assets/images/cat-room.jpg')} alt={t('hero.alt')} width="1376" height="768" />
        {breeds.filter((b) => b.scene).map((b) => {
          const { x, y, w, image } = b.scene;
          const name = L(b, 'name');
          return (
            <Link
              key={b.id}
              to={`/breeds/${b.id}`}
              className={styles.cat}
              style={{ '--x': `${Number(x)}%`, '--y': `${Number(y)}%`, '--w': `${Number(w)}%` }}
              aria-label={t('room.aria', { name, size: L(b, 'size'), coat: L(b, 'coat') })}
            >
              <span className={styles.tip} aria-hidden="true">{name} · {L(b, 'size')}</span>
              {image ? <img src={asset(image)} alt="" className={styles.art} /> : <CatArt look={b.look} className={styles.art} />}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
