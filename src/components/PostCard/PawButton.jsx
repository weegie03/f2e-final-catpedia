// 肉球按鈕（貼文、回覆共用）：按過的變實心；沒登入時提示並帶去登入頁
//   <PawButton paws={post.paws} onToggle={(on) => togglePaw.mutate({ id: post.id, on })} />
import { useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import Icon from '../Icon/Icon';
import { useToast } from '../Toast/ToastProvider';
import { useI18n } from '../../i18n/useI18n';
import { selectUser } from '../../store/authSlice';
import styles from './PostCard.module.css';

export default function PawButton({ paws, onToggle }) {
  const { t } = useI18n();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector(selectUser);
  const me = user?.uid || user?.email;
  const pawed = Boolean(me) && paws.includes(me);

  const onClick = () => {
    if (!user) {
      toast(t('community.needLogin'));
      navigate('/signin', { state: { from: location.pathname + location.search } });
      return;
    }
    onToggle(!pawed);
  };

  return (
    <motion.button
      type="button"
      className={`${styles.pill} ${pawed ? styles.isOn : ''}`}
      aria-pressed={pawed}
      aria-label={t(pawed ? 'community.unpaw' : 'community.paw', { n: paws.length })}
      onClick={onClick}
      whileTap={{ scale: 0.85 }}
    >
      <Icon name="paw" />
      <span>{paws.length}</span>
    </motion.button>
  );
}
