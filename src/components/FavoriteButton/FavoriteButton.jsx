// 收藏按鈕（肉球）：已登入就切換收藏；沒登入就提示並帶去登入頁
//   <FavoriteButton breed={breed} />
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import Icon from '../Icon/Icon';
import { useI18n } from '../../i18n/useI18n';
import { useToast } from '../Toast/ToastProvider';
import { useFavorites, useToggleFavorite } from '../../api/queries';
import { selectUser } from '../../store/authSlice';
import styles from './FavoriteButton.module.css';

export default function FavoriteButton({ breed, className = '' }) {
  const { t, L } = useI18n();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector(selectUser);
  const { data: favorites = [] } = useFavorites();
  const toggle = useToggleFavorite();

  const name = L(breed, 'name');
  const on = favorites.includes(breed.id);
  // 滑鼠移上去（或用鍵盤 Tab 到）時出現的小提示
  const tip = t(!user ? 'fav.tipLogin' : on ? 'fav.tipRemove' : 'fav.tipAdd');

  const onClick = () => {
    if (!user) {
      toast(t('fav.needLogin'));
      navigate('/signin', { state: { from: location.pathname } });
      return;
    }
    toggle.mutate(
      { breedId: breed.id, on: !on },
      {
        onSuccess: () => toast(t(on ? 'fav.removed' : 'fav.added', { name }), on ? 'info' : 'success'),
        onError: () => toast(t('fav.error'), 'error'),
      },
    );
  };

  return (
    <motion.button
      type="button"
      className={`${styles.btn} ${on ? styles.isOn : ''} ${className}`}
      aria-pressed={on}
      aria-label={t(on ? 'fav.remove' : 'fav.add', { name })}
      onClick={onClick}
      whileTap={{ scale: 0.85 }}
    >
      {/* key 改變時重新播放「蓋章」動畫 */}
      <motion.span
        key={String(on)}
        className={styles.icon}
        initial={{ scale: on ? 0.4 : 1, rotate: on ? -30 : 0 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 15 }}
      >
        <Icon name="paw" />
      </motion.span>
      {/* 螢幕閱讀器已經會唸 aria-label，所以提示框只給眼睛看 */}
      <span className={styles.tip} aria-hidden="true">{tip}</span>
    </motion.button>
  );
}
