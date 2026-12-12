// 我的貓窩：點頭貼展開手繪貓清單，點一隻就換成頭貼（存在後端，用 react-query）
// 沒選過的人顯示依帳號算出的固定隨機貓（UserAvatar 處理）
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Icon from '../../components/Icon/Icon';
import UserAvatar,{ avatarBreeds, useAvatarId } from '../../components/UserAvatar/UserAvatar';
import { useToast } from '../../components/Toast/ToastProvider';
import { useI18n } from '../../i18n/useI18n';
import { useBreeds, useSetAvatar } from '../../api/queries';
import styles from './AvatarPicker.module.css';

export default function AvatarPicker() {
  const { t, L } = useI18n();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const { data: breeds = [] } = useBreeds();
  const current = useAvatarId();
  const setAvatar = useSetAvatar();
  const toggleRef = useRef(null);
  const options = avatarBreeds(breeds);
  const currentName = L(breeds.find((b) => b.id === current), 'name') || '';

  // Esc 關閉清單，焦點回到頭貼按鈕
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const choose = (breedId) => {
    setOpen(false);
    toggleRef.current?.focus();
    if (breedId === current) return;
    setAvatar.mutate(breedId, {
      onSuccess: () => toast(t('profile.avatarSaved'), 'success'),
      onError: () => toast(t('profile.avatarError'), 'error'),
    });
  };

  return (
    <div className={styles.wrap}>
      <button
        ref={toggleRef}
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls="avatarOptions"
        aria-label={t('profile.avatarChangeAria', { name: currentName })}
        title={t('profile.avatarChange')}
        onClick={() => setOpen((v) => !v)}
      >
        <UserAvatar />
        {/* 右下角的小貓頭：提示可以點（文字在按鈕的 aria-label、滑鼠移上去的 title） */}
        <span className={styles.badge} aria-hidden="true"><Icon name="cat" /></span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id="avatarOptions"
            className={`sketch-card ${styles.panel}`}
            role="group"
            aria-label={t('profile.avatarPick')}
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97, transition: { duration: 0.15 } }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
          >
            <p className={styles.panelTitle}>{t('profile.avatarPick')}</p>
            {!options.length && <p className="state-msg">{t('profile.loading')}</p>}
            <ul className={styles.options}>
              {options.map((b) => {
                const on = b.id === current;
                return (
                  <li key={b.id}>
                    <button
                      type="button"
                      className={`${styles.option} ${on ? styles.isOn : ''}`}
                      aria-pressed={on}
                      onClick={() => choose(b.id)}
                    >
                      <UserAvatar breed={b} className={styles.optionArt} />
                      <span className={styles.optionName}>{L(b, 'name')}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
