// 頁尾：吸貓金句輪播、品種數字動畫、快速連結、製作團隊、回到頂部按鈕
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useInView } from 'framer-motion';
import Icon from '../Icon/Icon';
import { useI18n } from '../../i18n/useI18n';
import { useBreeds } from '../../api/queries';
import { reduceMotion } from '../../utils/storage';
import { NAV_ITEMS } from '../Header/navItems';
import styles from './Footer.module.css';

/* ---------- 吸貓金句：每 10 秒淡出、隨機換一句（不和上一句重複）、再淡入 ---------- */
function QuoteBox() {
  const { t, lang } = useI18n();
  const quotes = t('quotes');
  const [index, setIndex] = useState(() => Math.floor(Math.random() * quotes.length));
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      const pick = () => {
        setIndex((prev) => {
          let next;
          do { next = Math.floor(Math.random() * quotes.length); } while (next === prev && quotes.length > 1);
          return next;
        });
      };
      if (reduceMotion()) { pick(); return; }
      setFading(true);
      setTimeout(() => { pick(); setFading(false); }, 500);
    }, 10000);
    return () => clearInterval(timer);
  }, [quotes.length, lang]);

  return (
    <figure className={styles.quote} aria-label={t('footer.quoteLabel')}>
      <span className={styles.quotePaw}><Icon name="paw" /></span>
      <blockquote className={`${styles.quoteText} ${fading ? styles.isFading : ''}`} aria-live="polite">
        {quotes[index % quotes.length]}
      </blockquote>
    </figure>
  );
}

/* ---------- 數字動畫：捲到畫面上才從 0 數到品種總數 ---------- */
const COUNT_MS = 2600;
function Counter({ target }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -40px 0px' });
  const [value, setValue] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!inView || !target) return undefined;
    if (reduceMotion()) { setValue(target); setDone(true); return undefined; }
    const start = performance.now();
    let frame;
    const tick = (now) => {
      const p = Math.min((now - start) / COUNT_MS, 1);
      setValue(Math.round(target * (1 - (1 - p) ** 4))); // 先快後慢
      if (p < 1) frame = requestAnimationFrame(tick);
      else setDone(true);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, target]);

  return <strong ref={ref} className={`${styles.count} ${done ? styles.isDone : ''}`}>{value}</strong>;
}

/* ---------- 回到頂部 ---------- */
function BackToTop() {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 500);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const goTop = () => window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' });
  return (
    <button className={`${styles.toTop} ${visible ? styles.isVisible : ''}`} type="button" aria-label={t('backToTop')} onClick={goTop}>
      <Icon name="paw" />
      <span className={styles.toTopTip} aria-hidden="true">{t('backToTop')}</span>
    </button>
  );
}

export default function Footer() {
  const { t } = useI18n();
  const { data: breeds } = useBreeds();

  return (
    <>
      <footer className={styles.footer}>
        <div className="container"><QuoteBox /></div>
        <div className={`container ${styles.main}`}>
          <div>
            <p className={styles.title}>にゃにこれ · Catpedia</p>
            <p>
              <span>{t('footer.counterPre')}</span>
              {' '}<Counter target={breeds?.length || 0} />{' '}
              <span>{t('footer.counterPost')}</span>
            </p>
          </div>
          <nav aria-label={t('footer.linksLabel')}>
            <p className={styles.title}>{t('footer.links')}</p>
            <ul className={styles.links}>
              {NAV_ITEMS.map((item) => (
                <li key={item.key}><Link to={item.to}>{t(item.key)}</Link></li>
              ))}
            </ul>
          </nav>
          <div>
            <p className={styles.title}>{t('footer.team')}</p>
            <ul className={styles.links}>
              <li>{t('footer.teamA')}</li>
              <li>{t('footer.teamB')}</li>
            </ul>
          </div>
        </div>
        <p className={styles.bottom}>{t('footer.copy')}</p>
      </footer>
      <BackToTop />
    </>
  );
}
