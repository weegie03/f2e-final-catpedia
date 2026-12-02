// 捲動到畫面時淡入（取代舊版的 .reveal + observeReveal）
//   <Reveal>…</Reveal>
//   <Reveal as="section" delay={0.1} className={styles.box}>…</Reveal>
// 偏好減少動態時，App.jsx 的 <MotionConfig reducedMotion="user"> 會自動關掉位移
import { motion } from 'framer-motion';

export default function Reveal({ as = 'div', delay = 0, children, ...rest }) {
  const Tag = motion[as] || motion.div;
  return (
    <Tag
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15, margin: '0px 0px -40px 0px' }}
      transition={{ duration: 0.6, delay, ease: [0.22, 0.9, 0.3, 1] }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
