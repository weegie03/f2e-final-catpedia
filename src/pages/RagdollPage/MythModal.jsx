import { useEffect, useRef } from 'react';
import { useI18n } from '../../i18n/useI18n';
import styles from './RagdollPage.module.css';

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

  const myths = t('ragdoll.mythItems');

  return (
    <dialog
      ref={dialogRef}
      className={`sketch-card ${styles.ragdollModal}`}
      id="ragdollModal"
      aria-labelledby="ragdollModalTitle"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className={styles.ragdollModalHeader}>
        <h2 id="ragdollModalTitle">{t('ragdoll.modalTitle')}</h2>
        <button
          className={styles.ragdollModalClose}
          type="button"
          aria-label={t('ragdoll.modalClose')}
          onClick={onClose}
        >
          ×
        </button>
      </div>
      <div className={styles.ragdollModalBody} id="ragdollMythList">
        {Array.isArray(myths) &&
          myths.map((item, idx) => (
            <article key={idx} className={styles.ragdollMyth}>
              <p><strong>{item.myth}</strong></p>
              <p>{item.fact}</p>
            </article>
          ))}
      </div>
    </dialog>
  );
}