import { useEffect, useRef } from 'react';
import { useI18n } from '../../i18n/useI18n';
import styles from './RagdollPage.module.css';

const PARTS = [
  { key: 'ears', titleKey: 'ragdoll.partEarsTitle', textKey: 'ragdoll.partEarsText' },
  { key: 'eyes', titleKey: 'ragdoll.partEyesTitle', textKey: 'ragdoll.partEyesText' },
  { key: 'body', titleKey: 'ragdoll.partBodyTitle', textKey: 'ragdoll.partBodyText' },
  { key: 'tail', titleKey: 'ragdoll.partTailTitle', textKey: 'ragdoll.partTailText' },
  { key: 'legs', titleKey: 'ragdoll.partLegsTitle', textKey: 'ragdoll.partLegsText' },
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
      className={`sketch-card ${styles.ragdollPartsModal}`}
      id="ragdollPartsModal"
      aria-labelledby="ragdollPartsTitle"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <header className={styles.ragdollPartsModalHeader}>
        <span aria-hidden="true" />
        <h2 id="ragdollPartsTitle">{t('ragdoll.partsTitle')}</h2>
        <button
          className={styles.ragdollModalClose}
          type="button"
          aria-label={t('ragdoll.modalClose')}
          onClick={onClose}
        >
          ×
        </button>
      </header>
      <div className={styles.ragdollPartsModalBody}>
        <div className={styles.ragdollPartsLayout}>
          {PARTS.map((p) => (
            <article key={p.key} className={styles.ragdollPartNote}>
              <h3>{t(p.titleKey)}</h3>
              <p>{t(p.textKey)}</p>
            </article>
          ))}
        </div>
      </div>
    </dialog>
  );
}