// 登入頁上方的貓：每次進來隨機挑一隻有手繪圖的品種（breeds.json 的 scene.image）
// 品種資料還沒載入、或讀取失敗時先顯示向量貓
import { useState } from 'react';
import CatArt from '../../components/CatArt/CatArt';
import { useBreeds } from '../../api/queries';
import { useI18n } from '../../i18n/useI18n';
import { asset } from '../../utils/storage';
import styles from './SignInPage.module.css';

export default function RandomCat({ fallbackLook }) {
  const { L } = useI18n();
  const { data: breeds = [] } = useBreeds();
  const [seed] = useState(() => Math.random()); // 進頁面時決定一次，重新畫面不會換貓
  const drawn = breeds.filter((b) => b.scene?.image);
  if (!drawn.length) return <CatArt look={fallbackLook} className={styles.cat} />;
  const breed = drawn[Math.floor(seed * drawn.length)];
  return <img className={styles.drawnCat} src={asset(breed.scene.image)} alt={L(breed, 'name')} decoding="async" />;
}
