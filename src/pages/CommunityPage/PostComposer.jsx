// 聊天室的發文框：已登入 → 輸入內容、選品種標籤（可不選）、發佈；沒登入 → 請他先登入
// defaultBreed：目前篩選的品種，發文時預設幫他標上
import { useId, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Icon from '../../components/Icon/Icon';
import { useToast } from '../../components/Toast/ToastProvider';
import { useI18n } from '../../i18n/useI18n';
import { useCreatePost } from '../../api/queries';
import { MAX_TEXT } from '../../api/community';
import { selectUser } from '../../store/authSlice';
import styles from './CommunityPage.module.css';

export default function PostComposer({ breeds, defaultBreed = '' }) {
  const { t, L } = useI18n();
  const toast = useToast();
  const location = useLocation();
  const user = useSelector(selectUser);
  const createPost = useCreatePost();
  const id = useId();
  const [text, setText] = useState('');
  const [breed, setBreed] = useState(defaultBreed);

  if (!user) {
    return (
      <div className={`sketch-card ${styles.composer} ${styles.guest}`}>
        <Icon name="chat" />
        <p>{t('community.guest')}</p>
        <Link className="btn" to="/signin" state={{ from: location.pathname + location.search }}>
          {t('community.goSignin')}
        </Link>
      </div>
    );
  }

  const empty = !text.trim();
  const onSubmit = (e) => {
    e.preventDefault();
    if (empty || createPost.isPending) return;
    createPost.mutate({ text, breed }, {
      onSuccess: () => { setText(''); toast(t('community.posted'), 'success'); },
      onError: () => toast(t('community.error'), 'error'),
    });
  };

  return (
    <form className={`sketch-card ${styles.composer}`} onSubmit={onSubmit}>
      <label className={styles.composerLabel} htmlFor={`${id}-text`}>
        <Icon name="chat" />
        {t('community.ask', { name: user.name })}
      </label>
      <textarea
        id={`${id}-text`}
        className={styles.textarea}
        rows={3}
        maxLength={MAX_TEXT}
        value={text}
        placeholder={t('community.placeholder')}
        onChange={(e) => setText(e.target.value)}
      />
      <div className={styles.composerFoot}>
        <label className={styles.selectLabel} htmlFor={`${id}-breed`}>
          {t('community.tagLabel')}
          <select id={`${id}-breed`} className={styles.select} value={breed} onChange={(e) => setBreed(e.target.value)}>
            <option value="">{t('community.noTag')}</option>
            {breeds.map((b) => <option key={b.id} value={b.id}>{L(b, 'name')}</option>)}
          </select>
        </label>
        <span className={styles.count} aria-live="polite">{text.length} / {MAX_TEXT}</span>
        <button type="submit" className={`btn ${createPost.isPending ? 'is-loading' : ''}`} disabled={empty}>
          {t('community.submit')}
        </button>
      </div>
    </form>
  );
}
