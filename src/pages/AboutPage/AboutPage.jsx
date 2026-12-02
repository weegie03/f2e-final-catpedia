// 關於 /about（從 legacy/about.html、legacy/css/about.css 移植）
// 網站介紹、四步驟使用教學、參考內容與設計參考
import { Link } from 'react-router-dom';
import Reveal from '../../components/Reveal/Reveal';
import { usePageTitle } from '../../hooks/usePageTitle';
import { Html, useI18n } from '../../i18n/useI18n';
import styles from './AboutPage.module.css';

// 使用教學的四個步驟（s1 的說明文字裡有 #eye 標籤，所以用 <Html>）
const STEPS = [
  { title: 'about.s1t', text: 'about.s1', html: true },
  { title: 'about.s2t', text: 'about.s2' },
  { title: 'about.s3t', text: 'about.s3' },
  { title: 'about.s4t', text: 'about.s4' },
];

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

      {/* 使用教學 */}
      <section className="section" aria-labelledby="guideTitle">
        <div className="container">
          <Reveal as="header" className="section-head">
            <span className="eyebrow">How to use</span>
            <h2 id="guideTitle">{t('about.guideTitle')}</h2>
          </Reveal>
          <ol className={styles.guide}>
            {STEPS.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 0.08} className={`sketch-card ${styles.step}`}>
                <span className={styles.num} aria-hidden="true">{i + 1}</span>
                <h3 className={styles.stepTitle}>{t(s.title)}</h3>
                {s.html ? <Html as="p" k={s.text} /> : <p>{t(s.text)}</p>}
              </Reveal>
            ))}
          </ol>
          <Reveal className={styles.cta}>
            <Link className="btn" to="/">{t('about.ctaSearch')}</Link>
            <Link className="btn btn--paper" to="/knowledge">{t('about.ctaKn')}</Link>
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
