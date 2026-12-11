// 分類頁籤（滑動時黏在導覽列下方）
// 鍵盤：← → 切換、Home / End 到第一個 / 最後一個（WAI-ARIA tabs 的標準操作）
import { useEffect, useRef } from 'react';
import { useI18n } from '../../i18n/useI18n';
import { reduceMotion } from '../../utils/storage';
import styles from './KnowledgeTabs.module.css';

export default function KnowledgeTabs({ categories, current, onSelect }) {
  const { t, L, lang } = useI18n();
  const listRef = useRef(null);
  const focusNext = useRef(false);

  // 目前的頁籤捲進可見範圍（手機上頁籤會超出寬度）；用鍵盤切換時順便移動焦點
  useEffect(() => {
    const list = listRef.current;
    const tab = list?.querySelector('[aria-selected="true"]');
    if (!tab) return;
    // 只橫向捲動頁籤列，不用 scrollIntoView（它會連整頁一起往下捲，視窗矮的時候一進來就跳位置）
    const box = list.getBoundingClientRect();
    const rect = tab.getBoundingClientRect();
    const left = list.scrollLeft + (rect.left - box.left) - (list.clientWidth - rect.width) / 2;
    list.scrollTo({ left, behavior: reduceMotion() ? 'auto' : 'smooth' });
    if (focusNext.current) { tab.focus(); focusNext.current = false; }
  }, [current]);

  const onKeyDown = (e) => {
    const ids = categories.map((c) => c.id);
    const i = ids.indexOf(current);
    const next = {
      ArrowRight: ids[(i + 1) % ids.length],
      ArrowLeft: ids[(i - 1 + ids.length) % ids.length],
      Home: ids[0],
      End: ids[ids.length - 1],
    }[e.key];
    if (!next) return;
    e.preventDefault();
    focusNext.current = true;
    onSelect(next);
  };

  return (
    <div className={styles.bar}>
      <div className="container">
        <div ref={listRef} className={styles.tabs} role="tablist" aria-label={t('kn.tabs')} onKeyDown={onKeyDown}>
          {categories.map((c) => {
            const on = c.id === current;
            return (
              <button
                key={c.id}
                id={`tab-${c.id}`}
                type="button"
                role="tab"
                className={styles.tab}
                aria-selected={on}
                aria-controls="knPanel"
                tabIndex={on ? 0 : -1}
                onClick={() => onSelect(c.id, { scroll: true })}
              >
                <span>{L(c, 'name')}</span>
                {lang === 'zh' && <span className={styles.en}>{c.short}</span>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
