// 品種介紹頁的「回去」路徑（頁面上方、最底部各放一個）
//   回到品種列表：從列表頂端重新逛
//   回到這隻的卡片：回到列表並捲到這隻貓的卡片（BreedsPage 讀 location.state.focusBreed）
//   <BackToBreeds breed={breed} />            上方：小小的文字連結
//   <BackToBreeds breed={breed} placement="bottom" />  底部：置中的按鈕
import { Link } from 'react-router-dom';
import Icon from '../Icon/Icon';
import { useI18n } from '../../i18n/useI18n';
import styles from './BackToBreeds.module.css';

export default function BackToBreeds({ breed, placement = 'top' }) {
  const { t, L } = useI18n();
  const bottom = placement === 'bottom';
  const name = L(breed, 'name');

  return (
    <nav
      className={`${styles.nav} ${bottom ? styles.bottom : styles.top}`}
      aria-label={t('breedDetail.backNav')}
    >
      <Link className={bottom ? 'btn btn--paper' : `text-btn ${styles.list}`} to="/breeds">
        {t('breedDetail.backToList')}
      </Link>
      <Link
        className={bottom ? 'btn' : `text-btn ${styles.card}`}
        to="/breeds"
        state={{ focusBreed: breed.id }}
      >
        <Icon name="chevronLeft" />
        <span>{t('breedDetail.backToCard', { name })}</span>
      </Link>
    </nav>
  );
}
