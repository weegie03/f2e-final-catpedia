// 一篇貼文底下的回覆區（在 PostCard 按「回覆」展開）：回覆列表＋回覆框
//   <PostReplies id={...} post={post} />
// 沒登入看得到回覆，但回覆框換成「登入後才能回覆」
import { useId, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import { useToast } from '../Toast/ToastProvider';
import { useI18n } from '../../i18n/useI18n';
import { useAddReply, useReplies } from '../../api/queries';
import { MAX_TEXT } from '../../api/community';
import { selectUser } from '../../store/authSlice';
import ReplyItem from './ReplyItem';
import styles from './PostReplies.module.css';

export default function PostReplies({ id, post }) {
  const { t } = useI18n();
  const toast = useToast();
  const location = useLocation();
  const user = useSelector(selectUser);
  const { data: replies = [], isPending, isError } = useReplies(post.id);
  const addReply = useAddReply(post.id);
  const inputId = useId();
  const [text, setText] = useState('');
  const empty = !text.trim();

  const onSubmit = (e) => {
    e.preventDefault();
    if (empty || addReply.isPending) return;
    addReply.mutate(text, {
      onSuccess: () => { setText(''); toast(t('community.replied'), 'success'); },
      onError: () => toast(t('community.error'), 'error'),
    });
  };

  return (
    // 展開時往下長出來、收起時縮回去
    <motion.section
      id={id}
      className={styles.wrap}
      aria-label={t('community.repliesTitle', { name: post.name })}
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
    >
      <div className={styles.inner}>
        {isPending && <p className={`state-msg ${styles.msg}`}>{t('community.replyLoading')}</p>}
        {isError && <p className={`state-msg ${styles.msg}`} role="alert">{t('community.replyLoadError')}</p>}
        {!isPending && !isError && replies.length === 0 && (
          <p className={`state-msg ${styles.msg}`}>{t('community.replyEmpty')}</p>
        )}

        <ul className={styles.list}>
          <AnimatePresence initial={false}>
            {replies.map((reply) => (
              <motion.li
                key={reply.id}
                layout
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
              >
                <ReplyItem postId={post.id} reply={reply} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>

        {user ? (
          <form className={styles.form} onSubmit={onSubmit}>
            <label className="sr-only" htmlFor={inputId}>{t('community.replyLabel', { name: post.name })}</label>
            <textarea
              id={inputId}
              className={styles.textarea}
              rows={1}
              maxLength={MAX_TEXT}
              value={text}
              placeholder={t('community.replyPlaceholder')}
              onChange={(e) => setText(e.target.value)}
            />
            <button type="submit" className={`btn ${addReply.isPending ? 'is-loading' : ''}`} disabled={empty}>
              {t('community.replySubmit')}
            </button>
          </form>
        ) : (
          <p className={styles.guest}>
            {t('community.replyGuest')}
            <Link className="text-btn" to="/signin" state={{ from: location.pathname + location.search }}>
              {t('community.goSignin')}
            </Link>
          </p>
        )}
      </div>
    </motion.section>
  );
}
