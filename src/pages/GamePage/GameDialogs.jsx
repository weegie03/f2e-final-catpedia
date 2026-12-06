import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/useI18n';
import { STAT_KEYS } from './gameData';
import styles from './GamePage.module.css';

export function ChoiceFeedbackDialog({ open, feedbackKey, onContinue }) {
  const { t } = useI18n();
  const dialogRef = useRef(null);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open && typeof el.showModal === 'function') {
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className={`sketch-card ${styles.gameChoiceFeedback}`}
      aria-labelledby="gameChoiceFeedbackTitle"
      onClose={onContinue}
      onClick={(e) => {
        if (e.target === dialogRef.current) onContinue();
      }}
    >
      <div className={styles.gameChoiceFeedbackContent}>
        <h2 id="gameChoiceFeedbackTitle">{t('game.choiceFeedbackTitle')}</h2>
        <p>{feedbackKey ? t(feedbackKey) : ''}</p>
        <button className="btn" type="button" onClick={onContinue}>
          {t('game.continue')}
        </button>
      </div>
    </dialog>
  );
}

export function EndingDialog({ open, ending, stats, prefix = 'game', returnTo = '/breeds/ragdoll', onClose, onRestart }) {
  const { t } = useI18n();
  const dialogRef = useRef(null);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open && typeof el.showModal === 'function') {
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className={`sketch-card ${styles.gameEnding}`}
      aria-labelledby="gameEndingTitle"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      {ending && (
        <div className={styles.gameEndingContent}>
          <p className="eyebrow">{t(`${prefix}.endingEyebrow`)}</p>
          <h2 className={styles.gameEndingTitle} id="gameEndingTitle">{t(ending.titleKey)}</h2>
          <p className={styles.gameEndingSummary}>{t(ending.summaryKey)}</p>
          <div className={styles.gameEndingStats} aria-label={t('game.finalStats')}>
            {STAT_KEYS.map((key) => (
              <span key={key} className="tag">{t(`game.stat.${key}`)} {stats[key]}%</span>
            ))}
          </div>
          <div className={styles.gameEndingActions}>
            <button className="btn" type="button" onClick={onRestart}>
              {t('game.restartFromStart')}
            </button>
            <Link className="btn btn--paper" to={returnTo}>
              {t(`${prefix}.returnBreed`)}
            </Link>
          </div>
        </div>
      )}
    </dialog>
  );
}