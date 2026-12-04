import { useEffect, useRef } from 'react';
import { useI18n } from '../../i18n/useI18n';
import styles from './BritishPage.module.css';

export default function MythModal({ open, onClose }) {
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

  const myths = t('british.mythItems');

  return (
    <dialog
      ref={dialogRef}
      className={`sketch-card ${styles.britishModal}`}
      id="britishModal"
      aria-labelledby="britishModalTitle"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className={styles.britishModalHeader}>
        <h2 id="britishModalTitle">{t('british.modalTitle')}</h2>
        <button
          className={styles.britishModalClose}
          type="button"
          aria-label={t('british.modalClose')}
          onClick={onClose}
        >
          ×
        </button>
      </div>
      <div className={styles.britishModalBody} id="britishMythList">
        {Array.isArray(myths) &&
          myths.map((item, idx) => (
            <article key={idx} className={styles.britishMyth}>
              <p><strong>{item.myth}</strong></p>
              <p>{item.fact}</p>
            </article>
          ))}
      </div>
    </dialog>
  );
}