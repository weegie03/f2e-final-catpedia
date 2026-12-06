// 載入動畫：只有「這個瀏覽器第一次進站」播放 3 秒，Loading… 上方小黑貓來回跳
// 可以按「跳過」或 Esc 提早結束；偏好減少動態的使用者不播放（判斷寫在 store/uiSlice.js）
// 播完會通知 Redux（ui.intro = 'done'），首頁導覽等它播完才出現
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useI18n } from '../../i18n/useI18n';
import { finishIntro } from '../../store/uiSlice';
import styles from './Loader.module.css';

const INTRO_MS = 3000;

function LeapingCat() {
  return (
    <svg viewBox="0 0 120 72" aria-hidden="true" className={styles.leapCat}>
      <g fill="var(--text-primary)" stroke="var(--text-primary)" strokeLinecap="round" strokeLinejoin="round">
        <path d="M26 36 Q8 30 12 10" fill="none" strokeWidth="6" />
        <path d="M32 44 L10 58" fill="none" strokeWidth="7" />
        <path d="M44 48 L30 64" fill="none" strokeWidth="6" />
        <ellipse cx="56" cy="38" rx="32" ry="13" strokeWidth="2" />
        <path d="M78 46 L102 58" fill="none" strokeWidth="7" />
        <path d="M72 48 L92 64" fill="none" strokeWidth="6" />
        <circle cx="92" cy="28" r="14" strokeWidth="2" />
        <path d="M82 20 L83 4 L93 15Z" strokeWidth="2" />
        <path d="M96 15 L106 5 L105 22Z" strokeWidth="2" />
      </g>
      <ellipse cx="98" cy="26" rx="2.6" ry="3.2" fill="var(--bg-main)" />
      <path d="M104 33 l10 -1 M104 36 l9 2" stroke="var(--text-primary)" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export default function Loader() {
  const { t } = useI18n();
  const dispatch = useDispatch();
  const playing = useSelector((state) => state.ui.intro === 'playing');
  const [phase, setPhase] = useState(() => (playing ? 'show' : 'gone'));
  const skipRef = useRef(null);

  useEffect(() => {
    if (phase !== 'show') return undefined;
    document.documentElement.classList.add('is-loading'); // 載入中先不能捲動
    skipRef.current?.focus({ preventScroll: true });

    const hide = () => setPhase('hiding');
    const timer = setTimeout(hide, INTRO_MS);
    const onKey = (e) => { if (e.key === 'Escape') hide(); };
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('is-loading');
    };
  }, [phase]);

  // 淡出動畫結束後從畫面移除
  useEffect(() => {
    if (phase !== 'hiding') return undefined;
    const timer = setTimeout(() => setPhase('gone'), 600);
    return () => clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === 'gone' && playing) dispatch(finishIntro());
  }, [phase, playing, dispatch]);

  if (phase === 'gone') return null;

  return (
    <div className={`${styles.loader} ${phase === 'hiding' ? styles.isHidden : ''}`} aria-hidden={phase === 'hiding'}>
      <div className={styles.stage}>
        <div className={styles.catX}><div className={styles.catY}><LeapingCat /></div></div>
        <span className={styles.shadow} />
      </div>
      <p className={styles.text}>
        Loading<span className={styles.dots}><i>.</i><i>.</i><i>.</i></span>
      </p>
      <button ref={skipRef} className={styles.skip} type="button" onClick={() => setPhase('hiding')}>
        {t('loader.skip')} ›
      </button>
    </div>
  );
}
