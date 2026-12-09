// 回覆區裡的一則回覆：作者、時間、內文、肉球、刪除（只有自己的回覆有）
//   <ReplyItem postId={post.id} reply={reply} />
import { useSelector } from 'react-redux';
import { useToast } from '../Toast/ToastProvider';
import { useI18n } from '../../i18n/useI18n';
import { useDeleteReply, useToggleReplyPaw } from '../../api/queries';
import { selectUser } from '../../store/authSlice';
import ConfirmDelete from './ConfirmDelete';
import PawButton from './PawButton';
import { timeAgo } from './timeAgo';
import styles from './PostReplies.module.css';

export default function ReplyItem({ postId, reply }) {
  const { t, lang } = useI18n();
  const toast = useToast();
  const user = useSelector(selectUser);
  const me = user?.uid || user?.email;
  const togglePaw = useToggleReplyPaw(postId);
  const deleteReply = useDeleteReply(postId);
  const mine = Boolean(me) && reply.uid === me;

  const onPaw = (on) => {
    togglePaw.mutate({ id: reply.id, on }, { onError: () => toast(t('community.error'), 'error') });
  };

  const onDelete = (close) => {
    deleteReply.mutate(reply.id, {
      onSuccess: () => toast(t('community.replyDeleted'), 'info'),
      onError: () => { close(); toast(t('community.error'), 'error'); },
    });
  };

  return (
    <article className={styles.reply}>
      <header className={styles.head}>
        <strong>{reply.name}</strong>
        <time dateTime={new Date(reply.createdAt).toISOString()}>{timeAgo(reply.createdAt, lang)}</time>
      </header>
      <p className={styles.text}>{reply.text}</p>
      <footer className={styles.foot}>
        <PawButton paws={reply.paws} onToggle={onPaw} />
        {mine && <ConfirmDelete ask={t('community.replyDeleteAsk')} pending={deleteReply.isPending} onConfirm={onDelete} />}
      </footer>
    </article>
  );
}
