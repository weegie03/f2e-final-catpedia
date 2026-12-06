// 關於 /about（從 legacy/about.html、legacy/css/about.css 移植）
// 網站介紹與主軸（首頁功能改由首頁的三步驟導覽介紹，這裡可以重新看一次）、參考內容與設計參考
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import Reveal from '../../components/Reveal/Reveal';
import { usePageTitle } from '../../hooks/usePageTitle';
import { Html, useI18n } from '../../i18n/useI18n';
import { tourRestart } from '../../store/uiSlice';
import styles from './AboutPage.module.css';

// 配色色票：只放 CSS 變數，色碼只是滑鼠提示文字
const SWATCHES = [
  ['--bg-main', '#FFF8F1'],
  ['--bg-alt', '#F4E6D8'],
  ['--surface-inset', '#E6CCB2'],
  ['--accent-primary', '#A57C55'],
  ['--text-primary', '#4A392D'],
];

function ExternalLink({ href, children }) {
  const { t } = useI18n();
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only">{t('about.newTab')}</span>
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
      </svg>
    </a>
  );
}

export default function AboutPage() {
  usePageTitle('about.pageTitle');
  const { t } = useI18n();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // 重新看一次首頁的三步驟導覽
  const replayTour = () => {
    dispatch(tourRestart());
    navigate('/');
  };

  return (
    <>
      <section className={styles.hero}>
        <div className="container">
          <nav className="breadcrumb" aria-label={t('breadcrumb')}>
            <Link to="/">{t('nav.home')}</Link> <span aria-hidden="true">›</span>{' '}
            <span aria-current="page">{t('about.crumb')}</span>
          </nav>
          <span className="eyebrow">About</span>
          <Html as="h1" k="about.title" />
          <Html as="p" k="about.lead" className={styles.lead} />
        </div>
      </section>

      {/* 網站主軸 */}
      <section className="section" aria-labelledby="missionTitle">
        <div className="container">
          <Reveal className={`sketch-card ${styles.mission}`}>
            <span className="eyebrow">Our idea</span>
            <h2 id="missionTitle">{t('about.missionTitle')}</h2>
            <p className={styles.missionText}>{t('about.mission')}</p>
            <p className={styles.missionNote}>{t('about.tourNote')}</p>
            <button type="button" className="btn btn--paper" onClick={replayTour}>{t('about.replayTour')}</button>
          </Reveal>
        </div>
      </section>

      <div className="container"><hr className="divider" /></div>

      {/* 參考內容 & 設計參考 */}
      <section className="section" aria-labelledby="refTitle">
        <div className={`container ${styles.refGrid}`}>
          <Reveal as="article" className={`sketch-card ${styles.refCard}`}>
            <h2 id="refTitle" className={styles.refTitle}>{t('about.refTitle')}</h2>
            <ul className={styles.refList}>
              <li>
                {/* 博客來的書籍頁（貓頭鷹出版，ISBN 9789866651441），想找書的人可以直接點 */}
                <ExternalLink href="https://www.books.com.tw/products/0010420981">{t('about.ref1t')}</ExternalLink>
                <span>{t('about.ref1')}</span>
              </li>
              <li>
                <ExternalLink href="https://www.purina.com/cats/cat-breeds">Purina — Cat Breeds</ExternalLink>
                <span>{t('about.ref2')}</span>
              </li>
            </ul>
            <p className={styles.note}>{t('about.note')}</p>
          </Reveal>

          <Reveal as="article" delay={0.1} className={`sketch-card ${styles.refCard}`}>
            <h2 className={styles.refTitle}>{t('about.designTitle')}</h2>
            <ul className={styles.refList}>
              <li>
                <strong>{t('about.d1t')}</strong>
                <span>{t('about.d1')}</span>
              </li>
              <li>
                <strong>{t('about.d2t')}</strong>
                <span className={styles.swatches} role="img" aria-label={t('about.d2aria')}>
                  {SWATCHES.map(([name, hex]) => (
                    <span key={name} title={hex} style={{ '--swatch': `var(${name})` }} />
                  ))}
                </span>
              </li>
              <li>
                <strong>{t('about.d3t')}</strong>
                <span>{t('about.d3')}</span>
              </li>
            </ul>
          </Reveal>
        </div>
      </section>
    </>
  );
}
