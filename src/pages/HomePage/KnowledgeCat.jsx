// 首頁冷知識：一隻側面的手繪貓，四條引線標出眼睛、花紋、毛色、體型，點了進冷知識頁的那個分類
// 引線畫在 SVG 裡，標籤是真的連結（可以 Tab、Enter），用百分比疊在 SVG 上同一個位置
// 滑鼠移到（或 Tab 到）標籤上：標籤放大、那條引線變實線、貓身上的點變大，看得出是指哪裡
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/useI18n';
import { knowledgeUrl } from './searchIndex';
import styles from './KnowledgeCat.module.css';

// x、y 是 SVG 座標（viewBox 400 × 240）：label 是標籤中心，to 是引線指到的貓身上位置
const PARTS = [
  { key: 'eye', category: 'eye_features', label: [40, 40], to: [98, 92] },
  { key: 'pattern', category: 'fur_pattern', label: [250, 24], to: [222, 94] },
  { key: 'color', category: 'coat_color', label: [95, 214], to: [180, 140] },
  { key: 'body', category: 'body_shape', label: [330, 214], to: [272, 172] },
];

const ink = 'var(--text-primary)';
const paper = 'var(--surface-paper)';

function SideCat({ active }) {
  return (
    <svg viewBox="0 0 400 240" className={styles.art} aria-hidden="true">
      {/* 引線 */}
      <g stroke="var(--accent-primary)" fill="none">
        {PARTS.map((p) => (
          <line key={p.key} className={`${styles.lead} ${active === p.key ? styles.isActive : ''}`} x1={p.label[0]} y1={p.label[1]} x2={p.to[0]} y2={p.to[1]} />
        ))}
      </g>
      {PARTS.map((p) => (
        <circle key={p.key} className={`${styles.dot} ${active === p.key ? styles.isActive : ''}`} cx={p.to[0]} cy={p.to[1]} r="4" fill="var(--accent-primary)" />
      ))}

      <g stroke={ink} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M296 120 C340 112 348 64 372 54" fill="none" strokeWidth="9" />
        <path d="M296 120 C340 112 348 64 372 54" fill="none" stroke={paper} strokeWidth="4" />
        {[142, 166, 250, 272].map((x) => <rect key={x} x={x} y="138" width="17" height="54" rx="7" fill={paper} />)}
        <ellipse cx="210" cy="122" rx="92" ry="36" fill={paper} />
        <ellipse cx="200" cy="140" rx="48" ry="12" fill="var(--surface-inset)" stroke="none" />
        <g stroke="var(--accent-secondary)" strokeWidth="4" fill="none">
          <path d="M196 90 q7 10 0 20" /><path d="M220 88 q7 10 0 20" /><path d="M244 90 q7 10 0 20" />
        </g>
        <path d="M86 78 L82 46 L106 64 Z" fill={paper} />
        <path d="M120 62 L138 44 L141 76 Z" fill={paper} />
        <circle cx="112" cy="96" r="34" fill={paper} />
      </g>
      <ellipse cx="98" cy="92" rx="4.5" ry="6.5" fill={ink} />
      <ellipse cx="122" cy="92" rx="4.5" ry="6.5" fill={ink} />
      <path d="M106 104 l4 4 l4 -4 z" fill="var(--accent-primary)" />
      <path d="M94 108 l-24 -4 M94 112 l-22 4" stroke={ink} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export default function KnowledgeCat() {
  const { t } = useI18n();
  const [active, setActive] = useState(null);
  return (
    <div className={styles.wrap}>
      <SideCat active={active} />
      <ul className={styles.labels} aria-label={t('home.partsLabel')}>
        {PARTS.map((p) => (
          <li key={p.key} style={{ '--x': `${(p.label[0] / 400) * 100}%`, '--y': `${(p.label[1] / 240) * 100}%` }}>
            <Link
              className={`tag ${styles.label}`}
              to={knowledgeUrl(p.category)}
              onMouseEnter={() => setActive(p.key)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(p.key)}
              onBlur={() => setActive(null)}
            >{t(`home.part.${p.key}`)}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
