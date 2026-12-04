import { useEffect, useRef } from 'react';
import { useI18n } from '../../i18n/useI18n';
import styles from './BritishPage.module.css';

const PARTS = [
  { key: 'ears', titleKey: 'british.partEarsTitle', textKey: 'british.partEarsText' },
  { key: 'eyes', titleKey: 'british.partEyesTitle', textKey: 'british.partEyesText' },
  { key: 'body', titleKey: 'british.partBodyTitle', textKey: 'british.partBodyText' },
  { key: 'tail', titleKey: 'british.partTailTitle', textKey: 'british.partTailText' },
  { key: 'legs', titleKey: 'british.partLegsTitle', textKey: 'british.partLegsText' },
];

export default function AnatomyModal({ open, onClose }) {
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
      className={`sketch-card ${styles.britishPartsModal}`}
      id="britishPartsModal"
      aria-labelledby="britishPartsTitle"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <header className={styles.britishPartsModalHeader}>
        <span aria-hidden="true" />
        <h2 id="britishPartsTitle">{t('british.partsTitle')}</h2>
        <button
          className={styles.britishModalClose}
          type="button"
          aria-label={t('british.modalClose')}
          onClick={onClose}
        >
          ×
        </button>
      </header>
      <div className={styles.britishPartsModalBody}>
        <div className={styles.britishPartsLayout}>
          {PARTS.map((p) => (
            <article key={p.key} className={styles.britishPartNote}>
              <h3>{t(p.titleKey)}</h3>
              <p>{t(p.textKey)}</p>
            </article>
          ))}
        </div>
      </div>
    </dialog>
  );
}