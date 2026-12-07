// 首頁冷知識：一張側身虎斑貓的去背照片，四條引線標出眼睛、花紋、毛色、體型，點了進冷知識頁的那個分類
// 照片、引線（SVG）、標籤（真的連結，可以 Tab、Enter）疊在同一個固定比例的框裡，縮放時一起變大變小
// 滑鼠移到（或 Tab 到）標籤上：標籤放大、那條引線變實線、貓身上的點變大，看得出是指哪裡
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/useI18n';
import { asset } from '../../utils/storage';
import { knowledgeUrl } from './searchIndex';
import styles from './KnowledgeCat.module.css';

// 整個框的座標是 1000 × 760（跟 SVG 的 viewBox 一樣）
// 照片（1000 × 798）縮成 760 寬，放在 (120, 40)，四周留空間給標籤
const BOX = { w: 1000, h: 760 };
// label 是標籤中心，to 是引線指到照片上的位置（換照片時改這裡）
const PARTS = [
  { key: 'body', category: 'body_shape', label: [100, 170], to: [257, 329] },
  { key: 'color', category: 'coat_color', label: [520, 90], to: [614, 291] }, // 貓背上方的空白處，不蓋到照片
  { key: 'eye', category: 'eye_features', label: [950, 340], to: [844, 146] }, // 胸口右邊的空白處，手機上才不會蓋住臉
  { key: 'pattern', category: 'fur_pattern', label: [440, 715], to: [454, 380] },
];

function Leads({ active }) {
  return (
    <svg viewBox={`0 0 ${BOX.w} ${BOX.h}`} className={styles.leads} aria-hidden="true">
      {/* 底下先畫一條米白粗線，虛線疊在深色的毛上才看得清楚 */}
      <g stroke="var(--surface-paper)" strokeWidth="7" strokeLinecap="round" fill="none" opacity=".85">
        {PARTS.map((p) => <line key={p.key} x1={p.label[0]} y1={p.label[1]} x2={p.to[0]} y2={p.to[1]} />)}
      </g>
      <g stroke="var(--accent-primary)" fill="none">
        {PARTS.map((p) => (
          <line key={p.key} className={`${styles.lead} ${active === p.key ? styles.isActive : ''}`} x1={p.label[0]} y1={p.label[1]} x2={p.to[0]} y2={p.to[1]} />
        ))}
      </g>
      {PARTS.map((p) => (
        <circle
          key={p.key}
          className={`${styles.dot} ${active === p.key ? styles.isActive : ''}`}
          cx={p.to[0]}
          cy={p.to[1]}
          r="9"
          fill="var(--accent-primary)"
          stroke="var(--surface-paper)"
          strokeWidth="3"
        />
      ))}
    </svg>
  );
}

const pct = (v, total) => `${(v / total) * 100}%`;

export default function KnowledgeCat() {
  const { t } = useI18n();
  const [active, setActive] = useState(null);
  return (
    <div className={styles.wrap}>
      <img
        className={styles.photo}
        src={asset('assets/images/knowledge-cat.webp')}
        alt={t('home.partsAlt')}
        width="1000"
        height="798"
        loading="lazy"
      />
      <Leads active={active} />
      <ul className={styles.labels} aria-label={t('home.partsLabel')}>
        {PARTS.map((p) => (
          <li key={p.key} style={{ '--x': pct(p.label[0], BOX.w), '--y': pct(p.label[1], BOX.h) }}>
            <Link
              className={`tag ${styles.label}`}
              to={knowledgeUrl(p.category)}
              onMouseEnter={() => setActive(p.key)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(p.key)}
              onBlur={() => setActive(null)}
            >
              {t(`home.part.${p.key}`)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
