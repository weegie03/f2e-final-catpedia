// 首頁三步驟導覽（第一次進站、載入動畫播完後出現）
//   TourBubble：亮起的元件旁邊的提示框（下一步／略過／了解了）
//   TourResume：導覽暫停時（使用者直接去搜尋、去貓咪房間）留在左下角的「繼續導覽」
// 導覽進度放在 Redux（store/uiSlice.js 的 ui.tour），換頁回來還記得停在哪一步
import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useDispatch } from 'react-redux';
import Icon from '../../components/Icon/Icon';
import { useI18n } from '../../i18n/useI18n';
import { TOUR_STEPS, tourEnd, tourNext, tourResume } from '../../store/uiSlice';
import styles from './HomeTour.module.css';

// placement：提示框在亮起元件的右邊（right）、下方（below）、上方靠左（above）或上方靠右（aboveRight）
export function TourBubble({ step, placement = 'below' }) {
  const { t } = useI18n();
  const dispatch = useDispatch();
  const mainRef = useRef(null);
  const last = step === TOUR_STEPS - 1;

  // 換到這一步時把焦點移到主要按鈕，鍵盤使用者按 Enter 就能繼續
  useEffect(() => { mainRef.current?.focus({ preventScroll: true }); }, [step]);

  return (
    <motion.div
      className={`${styles.bubble} ${styles[placement]}`}
      role="dialog"
      aria-labelledby="tourText"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.25, ease: [0.22, 0.9, 0.3, 1] }}
    >
      <span className={styles.step}>{t('tour.step', { n: step + 1, total: TOUR_STEPS })}</span>
      <p id="tourText" className={styles.text}>{t(`tour.s${step + 1}`)}</p>
      <p className={styles.hint}>{t(`tour.h${step + 1}`)}</p>
      <div className={styles.actions}>
        {last ? (
          <button ref={mainRef} type="button" className="btn" onClick={() => dispatch(tourEnd())}>{t('tour.done')}</button>
        ) : (
          <>
            <button type="button" className="text-btn" onClick={() => dispatch(tourEnd())}>{t('tour.skip')}</button>
            <button ref={mainRef} type="button" className="btn" onClick={() => dispatch(tourNext())}>{t('tour.next')}</button>
          </>
        )}
      </div>
    </motion.div>
  );
}

export function TourResume({ step }) {
  const { t } = useI18n();
  const dispatch = useDispatch();
  return (
    <motion.div
      className={styles.resume}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 16 }}
    >
      <button type="button" className={styles.resumeBtn} onClick={() => dispatch(tourResume())}>
        {t('tour.resume', { n: step + 1, total: TOUR_STEPS })}
      </button>
      <button type="button" className={styles.close} aria-label={t('tour.close')} onClick={() => dispatch(tourEnd())}>
        <Icon name="clear" />
      </button>
    </motion.div>
  );
}
