import { useEffect, useRef } from 'react';
import { useI18n } from '../../i18n/useI18n';
import styles from './BreedDetailPage.module.css';

export default function AnatomyModal({ open, onClose, prefix, parts }) {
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
      className={`sketch-card ${styles.partsModal}`}
      id="breedPartsModal"
      aria-labelledby="breedPartsTitle"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <header className={styles.partsModalHeader}>
        <span aria-hidden="true" />
        <h2 id="breedPartsTitle">{t(`${prefix}.partsTitle`)}</h2>
        <button
          className={styles.modalClose}
          type="button"
          aria-label={t(`${prefix}.modalClose`)}
          onClick={onClose}
        >
          ×
        </button>
      </header>
      <div className={styles.partsModalBody}>
        <div className={styles.partsLayout}>
          {parts.map((p) => (
            <article key={p.key} className={styles.partNote}>
              <h3>{t(p.titleKey)}</h3>
              <p>{t(p.textKey)}</p>
            </article>
          ))}
        </div>
      </div>
    </dialog>
  );
}