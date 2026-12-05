import { useEffect, useRef } from 'react';
import { useI18n } from '../../i18n/useI18n';
import styles from './BreedDetailPage.module.css';

export default function MythModal({ open, onClose, prefix }) {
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

  const myths = t(`${prefix}.mythItems`);

  return (
    <dialog
      ref={dialogRef}
      className={`sketch-card ${styles.modal}`}
      id="breedMythModal"
      aria-labelledby="breedMythTitle"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className={styles.modalHeader}>
        <h2 id="breedMythTitle">{t(`${prefix}.modalTitle`)}</h2>
        <button
          className={styles.modalClose}
          type="button"
          aria-label={t(`${prefix}.modalClose`)}
          onClick={onClose}
        >
          ×
        </button>
      </div>
      <div className={styles.modalBody} id="breedMythList">
        {Array.isArray(myths) &&
          myths.map((item, idx) => (
            <article key={idx} className={styles.myth}>
              <p><strong>{item.myth}</strong></p>
              <p>{item.fact}</p>
            </article>
          ))}
      </div>
    </dialog>
  );
}