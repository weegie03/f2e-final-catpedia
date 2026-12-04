import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../../i18n/useI18n';
import { reduceMotion } from '../../utils/storage';
import styles from './BritishGamePage.module.css';

export default function GameMeters({ keys, stats, side }) {
  const { t } = useI18n();
  const prevRef = useRef(stats);
  const [deltas, setDeltas] = useState({});

  useEffect(() => {
    const nextDeltas = {};
    let changed = false;
    keys.forEach((key) => {
      const diff = stats[key] - (prevRef.current[key] ?? stats[key]);
      if (diff !== 0) {
        nextDeltas[key] = diff > 0 ? styles.isIncrease : styles.isDecrease;
        changed = true;
      }
    });
    prevRef.current = stats;
    if (!changed || reduceMotion()) return;
    setDeltas(nextDeltas);
    const timer = setTimeout(() => setDeltas({}), 560);
    return () => clearTimeout(timer);
  }, [keys, stats]);

  const sideClass = side === 'left' ? styles.gameMetersLeft : styles.gameMetersRight;

  return (
    <aside className={`${styles.gameMeters} ${sideClass}`} aria-label={t('game.metersLabel')}>
      {keys.map((key) => {
        const value = stats[key];
        const animClass = deltas[key] ? ` ${deltas[key]}` : '';
        return (
          <div key={key} className={styles.gameMeter}>
            <div
              className={`${styles.gameMeterRing}${animClass}`}
              data-stat={key}
              style={{ '--progress': `${value}%` }}
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={value}
              aria-label={t(`game.stat.${key}`)}
            >
              <span className={styles.gameMeterValue}>{value}%</span>
            </div>
            <span className={styles.gameMeterLabel}>{t(`game.stat.${key}`)}</span>
          </div>
        );
      })}
    </aside>
  );
}