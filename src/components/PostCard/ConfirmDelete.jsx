// 「刪除」文字按鈕，按下去先問一次（貼文、回覆共用；不用 confirm()）
//   <ConfirmDelete ask={t('community.deleteAsk')} pending={del.isPending}
//     onConfirm={(close) => del.mutate(id, { onError: close })} />
// close()：把確認收起來（例如刪除失敗時）
import { useState } from 'react';
import { useI18n } from '../../i18n/useI18n';
import styles from './PostCard.module.css';

export default function ConfirmDelete({ ask, pending, onConfirm }) {
  const { t } = useI18n();
  const [confirming, setConfirming] = useState(false);
  const close = () => setConfirming(false);

  if (!confirming) {
    return <button type="button" className="text-btn" onClick={() => setConfirming(true)}>{t('community.delete')}</button>;
  }
  return (
    <span className={styles.confirm} role="group" aria-label={ask}>
      <span>{ask}</span>
      <button type="button" className={`text-btn ${styles.danger}`} onClick={() => onConfirm(close)} disabled={pending}>
        {t('community.deleteYes')}
      </button>
      <button type="button" className="text-btn" onClick={close}>{t('community.deleteNo')}</button>
    </span>
  );
}
