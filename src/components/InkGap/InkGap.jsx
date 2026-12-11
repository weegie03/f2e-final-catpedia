// 捲動引導線：區塊之間一條深棕色直線
// 這段捲進畫面 → 線從上往下「拉長」；繼續往下捲 → 線從上面「縮回去」；往回捲時相反
//   <InkGap label={t('guide.scroll')} />
// 用 Framer Motion 的 useScroll 追蹤這段在畫面中的位置（取代舊版 common.js 的捲動計算）
// 每次捲進畫面，還會有一排貓腳印隨機走過去（PawTrail）
import { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { reduceMotion } from '../../utils/storage';
import PawTrail, { makeWalk } from './PawTrail';
import styles from './InkGap.module.css';

const clamp01 = (v) => Math.max(0, Math.min(1, v));

export default function InkGap({ label }) {
  const ref = useRef(null);
  // 0：這段頂端碰到畫面 85% 高度；1：這段底部超過畫面 20% 高度
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.2'] });
  const still = reduceMotion();
  const [walk, setWalk] = useState(null);

  // 捲進畫面一半時走一趟；離開再回來會再走一次（路線重新隨機）
  const startWalk = () => {
    const box = ref.current?.getBoundingClientRect();
    if (box && !still) setWalk(makeWalk(box.width, box.height));
  };

  const head = useTransform(scrollYProgress, (p) => (still ? 1 : clamp01(p / 0.5)));        // 前半段：往下拉長
  const tail = useTransform(scrollYProgress, (p) => (still ? 0 : clamp01((p - 0.6) / 0.4))); // 後半段：從上面縮回
  const top = useTransform(tail, (v) => `${v * 100}%`);
  const height = useTransform([head, tail], ([h, t]) => `${Math.max(0, h - t) * 100}%`);

  return (
    <motion.div ref={ref} className={styles.gap} aria-hidden="true" viewport={{ amount: 0.5 }} onViewportEnter={startWalk}>
      <PawTrail walk={walk} />
      {label && <span className={styles.label}>{label}</span>}
      <div className={styles.track}>
        <motion.span className={styles.line} style={{ top, height }} />
      </div>
    </motion.div>
  );
}
