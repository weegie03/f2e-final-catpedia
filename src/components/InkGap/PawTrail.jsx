// 貓腳印走過去：InkGap 每次捲進畫面，就有一排深棕色腳印從左或右隨機走過
// 方向、高度、斜度每次都不一樣；左右腳交錯，一步一步出現再淡掉
// 使用者偏好「減少動態」時不出現（由 InkGap 決定要不要放這個元件）
import { motion } from 'framer-motion';
import Icon from '../Icon/Icon';
import styles from './InkGap.module.css';

const STRIDE = 90; // 每一步的距離（px）

// 依照引導線區塊的大小，算出一趟路線上每個腳印的位置和角度
export function makeWalk(width, height) {
  const ltr = Math.random() < 0.5;
  const pad = 24;
  const x0 = ltr ? pad : width - pad;
  const x1 = ltr ? width - pad : pad;
  const y0 = height * (0.2 + Math.random() * 0.6);
  const y1 = height * (0.2 + Math.random() * 0.6);
  const angle = Math.atan2(y1 - y0, x1 - x0);
  const count = Math.max(6, Math.round(Math.abs(x1 - x0) / STRIDE));
  // 和前進方向垂直的方向：左右腳各往兩邊偏一點
  const nx = -Math.sin(angle);
  const ny = Math.cos(angle);
  const steps = Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1);
    const side = i % 2 ? 10 : -10;
    return { x: x0 + (x1 - x0) * t + nx * side, y: y0 + (y1 - y0) * t + ny * side };
  });
  // 肉球圖示的腳趾朝上，所以再轉 90 度讓腳趾朝前進方向
  return { id: Date.now(), deg: (angle * 180) / Math.PI + 90, steps };
}

export default function PawTrail({ walk }) {
  if (!walk) return null;
  return (
    <div key={walk.id} className={styles.trail}>
      {walk.steps.map((s, i) => (
        <motion.span
          key={i}
          className={styles.print}
          style={{ '--x': `${s.x}px`, '--y': `${s.y}px`, '--r': `${walk.deg}deg` }}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.6, 1, 1, 1] }}
          transition={{ duration: 1.8, delay: i * 0.14, times: [0, 0.1, 0.55, 1], ease: 'easeOut' }}
        >
          <Icon name="paw" />
        </motion.span>
      ))}
    </div>
  );
}
