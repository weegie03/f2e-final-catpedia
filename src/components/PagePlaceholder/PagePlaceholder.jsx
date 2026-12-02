// 還沒移植完成的頁面先顯示這個（移植完成後就刪掉這個元件的使用）
//   <PagePlaceholder titleKey="nav.knowledge" owner="組員 A" legacy="legacy/knowledge.html" />
import CatArt from '../CatArt/CatArt';
import { useI18n } from '../../i18n/useI18n';
import styles from './PagePlaceholder.module.css';

export default function PagePlaceholder({ titleKey, owner, legacy }) {
  const { t } = useI18n();
  return (
    <section className="section">
      <div className={`container ${styles.wrap}`}>
        <div className={`sketch-card ${styles.card}`}>
          <CatArt look={{ color: 'var(--accent-secondary)', pattern: 'tabby' }} className={styles.cat} />
          <span className="eyebrow">{t(titleKey)}</span>
          <h1>{t('placeholder.title')}</h1>
          <p>{t('placeholder.desc')}</p>
          <p className={styles.meta}>
            {t('placeholder.owner', { owner })}
            {legacy && <> · <code>{legacy}</code></>}
          </p>
        </div>
      </div>
    </section>
  );
}
