// 找不到頁面（網址打錯時）
import { Link } from 'react-router-dom';
import CatArt from '../../components/CatArt/CatArt';
import { useI18n } from '../../i18n/useI18n';
import { usePageTitle } from '../../hooks/usePageTitle';
import styles from './NotFoundPage.module.css';

export default function NotFoundPage() {
  const { t } = useI18n();
  usePageTitle('notFound.pageTitle');
  return (
    <section className="section">
      <div className={`container ${styles.wrap}`}>
        <CatArt look={{ color: 'var(--surface-inset)', ears: 'fold' }} className={styles.cat} />
        <h1>{t('notFound.title')}</h1>
        <p>{t('notFound.desc')}</p>
        <Link className="btn" to="/">{t('notFound.home')}</Link>
      </div>
    </section>
  );
}
