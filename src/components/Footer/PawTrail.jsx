// 金句框裡的裝飾：一串淡淡的貓腳印一步一步走過去，走完換一條隨機路線（高度、斜度、方向）再走
// 純裝飾（aria-hidden），動畫用 CSS @keyframes；偏好減少動態時只顯示靜止的腳印
import { useState } from 'react';
import styles from './PawTrail.module.css';

const STEPS = 7;
const rand = (min, max) => min + Math.random() * (max - min);

const randomTrail = (id = 0) => ({
  id: id + 1,
  y: `${Math.round(rand(25, 75))}%`,
  rot: `${Math.round(rand(-12, 12))}deg`,
  dir: Math.random() < 0.5 ? 1 : -1,
});

export default function PawTrail() {
  const [trail, setTrail] = useState(() => randomTrail());

  return (
    <div
      key={trail.id}
      className={styles.trail}
      style={{ '--y': trail.y, '--rot': trail.rot, '--dir': trail.dir }}
      aria-hidden="true"
    >
      {Array.from({ length: STEPS }, (_, i) => (
        <svg
          key={i}
          className={`${styles.paw} ${i % 2 ? styles.right : styles.left}`}
          style={{ '--i': i }}
          viewBox="0 0 24 24"
          focusable="false"
          onAnimationEnd={i === STEPS - 1 ? () => setTrail((prev) => randomTrail(prev.id)) : undefined}
        >
          <ellipse cx="5.5" cy="8" rx="2" ry="3" />
          <ellipse cx="10.5" cy="5.5" rx="2" ry="3" />
          <ellipse cx="15.5" cy="5.5" rx="2" ry="3" />
          <ellipse cx="20" cy="8.5" rx="2" ry="3" />
          <path d="M4.5 15.5c0-3.1 3.4-5.2 7.5-5.2s7.5 2.1 7.5 5.2c0 2.2-2.1 3.6-4.1 3.1-1.1-.3-2.2-.3-3.4 0-2 .5-4.1-.9-4.1-3.1z" />
        </svg>
      ))}
    </div>
  );
}
