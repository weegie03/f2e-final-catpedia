// 品種篩選列：體型、毛長、活力、掉毛量（可複選），加上「只看我的收藏」
// 狀態由父元件用 useState 管理，這裡只負責顯示和回報變化
import { FILTERS, countSelected } from '../../utils/breedFilters';
import { useI18n } from '../../i18n/useI18n';
import styles from './BreedFilter.module.css';

export default function BreedFilter({ selection, onChange, favOnly, onFavOnlyChange, showFavOnly }) {
  const { t } = useI18n();

  const toggle = (key, value) => {
    const list = selection[key];
    onChange({ ...selection, [key]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value] });
  };

  const clearAll = () => {
    onChange(Object.fromEntries(FILTERS.map((f) => [f.key, []])));
    onFavOnlyChange(false);
  };

  const hasAny = countSelected(selection) > 0 || favOnly;

  return (
    <div className={`sketch-card ${styles.filter}`} role="group" aria-label={t('filter.label')}>
      {FILTERS.map((f) => (
        <fieldset key={f.key} className={styles.group}>
          <legend className={styles.legend}>{t(f.title)}</legend>
          <div className={styles.chips}>
            {f.options.map((o) => {
              const on = selection[f.key].includes(o.value);
              return (
                <button
                  key={o.value}
                  type="button"
                  className={`tag ${styles.chip} ${on ? styles.isOn : ''}`}
                  aria-pressed={on}
                  onClick={() => toggle(f.key, o.value)}
                >
                  {t(o.label)}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}

      <div className={styles.footer}>
        {showFavOnly && (
          <button
            type="button"
            className={`tag ${styles.chip} ${favOnly ? styles.isOn : ''}`}
            aria-pressed={favOnly}
            onClick={() => onFavOnlyChange(!favOnly)}
          >
            {t('filter.favOnly')}
          </button>
        )}
        <span className={styles.hint}>{t('filter.menuHint')}</span>
        {hasAny && (
          <button type="button" className="text-btn" onClick={clearAll}>{t('filter.clear')}</button>
        )}
      </div>
    </div>
  );
}
