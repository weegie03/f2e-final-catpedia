// 翻牌小測驗：點卡片翻面、全部翻開 / 蓋回、已翻開進度
// 父元件用 key={分類 id} 放這個元件，換分類時翻牌狀態會自動清空
// 冷知識頁、首頁共用；首頁用 compact（不顯示工具列、卡片小一點）
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Icon from '../Icon/Icon';
import { Html, useI18n } from '../../i18n/useI18n';
import { reduceMotion } from '../../utils/storage';
import styles from './FlipCards.module.css';

export default function FlipCards({ items, targetId, compact = false }) {
  const { t, L } = useI18n();
  // 從搜尋結果跳過來（網址有 card=）時，那張卡一開始就翻開
  const [flipped, setFlipped] = useState(() => (targetId ? [targetId] : []));
  const [stagger, setStagger] = useState(false); // 「全部翻開」時一張接一張翻

  // 捲到指定的卡片並閃一下（等換頁淡入結束再捲）
  useEffect(() => {
    if (!targetId) return undefined;
    const timer = setTimeout(() => {
      const card = document.getElementById(`card-${targetId}`);
      card?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'center' });
      card?.focus({ preventScroll: true });
    }, 400);
    return () => clearTimeout(timer);
  }, [targetId]);

  if (!items.length) return <p className="state-msg">{t('kn.empty')}</p>;

  const allOpen = flipped.length === items.length;
  const toggle = (id) => {
    setStagger(false);
    setFlipped((list) => (list.includes(id) ? list.filter((v) => v !== id) : [...list, id]));
  };
  const flipAll = () => {
    setStagger(!reduceMotion());
    setFlipped(allOpen ? [] : items.map((it) => it.id));
  };

  return (
    <>
      {!compact && (
        <div className={styles.toolbar}>
          <p aria-live="polite">
            <Html k="kn.progress" vars={{ a: flipped.length, b: items.length }} className={styles.progress} />
            {allOpen && t('kn.done')}
          </p>
          <button type="button" className="btn btn--paper" onClick={flipAll}>
            {t(allOpen ? 'kn.closeAll' : 'kn.flipAll')}
          </button>
        </div>
      )}

      <motion.ul
        className={`${styles.cards} ${compact ? styles.compact : ''}`}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 0.9, 0.3, 1] }}
      >
        {items.map((it, i) => {
          const open = flipped.includes(it.id);
          return (
            <li key={it.id}>
              <button
                type="button"
                id={`card-${it.id}`}
                className={`${styles.card} ${it.id === targetId ? styles.isTarget : ''}`}
                aria-pressed={open}
                style={stagger ? { '--delay': `${i * 90}ms` } : undefined}
                onClick={() => toggle(it.id)}
              >
                <span className={styles.inner}>
                  {/* 螢幕閱讀器只讀目前朝上的那一面 */}
                  <span className={`${styles.face} ${styles.front}`} aria-hidden={open}>
                    <span className={styles.badge} aria-hidden="true">Q{i + 1}</span>
                    <span className={styles.question}>{L(it, 'question')}</span>
                    <span className={styles.hint}><Icon name="flip" />{t('kn.hintFront')}</span>
                  </span>
                  <span className={`${styles.face} ${styles.back}`} aria-hidden={!open}>
                    <span className={styles.badge}>A</span>
                    <span className={styles.answer}>{L(it, 'answer')}</span>
                    <span>{L(it, 'detail')}</span>
                    <span className={styles.hint}><Icon name="flip" />{t('kn.hintBack')}</span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </motion.ul>
    </>
  );
}
