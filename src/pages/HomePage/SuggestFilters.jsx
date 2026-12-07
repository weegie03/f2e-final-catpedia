// 搜尋框旁的品種標籤（#breed #size #coat #energy #shedding）：每個標籤是一個可複選的勾選選單
// 勾選後用 onMatch(ids | null) 告訴首頁哪些品種符合，房間裡的貓會亮起來；結果清單由首頁顯示
// 展開都用 openKey 狀態（滑鼠移上去、點擊、鍵盤），打開時才量位置，超出畫面右邊就改靠右對齊
import { useEffect, useMemo, useRef, useState } from 'react';
import Icon from '../../components/Icon/Icon';
import { useI18n } from '../../i18n/useI18n';
import { FILTERS } from '../../utils/breedFilters';
import styles from './SuggestFilters.module.css';

// 首頁比品種頁多一個「原產地」篩選（選項來自資料，所以在這裡組）
const originFilter = (breeds, L) => ({
  key: 'breed',
  title: 'filter.breed',
  get: (b) => [b.origin],
  options: [...new Set(breeds.map((b) => b.origin))]
    .map((o) => ({ value: o, text: L(breeds.find((b) => b.origin === o), 'origin') })),
});

const canHover = () => window.matchMedia('(hover: hover)').matches;

const emptySelection = () => ({ breed: [], ...Object.fromEntries(FILTERS.map((f) => [f.key, []])) });

function FilterMenu({ id, open, title, hint, children }) {
  const ref = useRef(null);
  const [right, setRight] = useState(false);
  // 選單超出螢幕右邊時改成靠右對齊
  useEffect(() => {
    if (!open) { setRight(false); return; }
    if (ref.current && ref.current.getBoundingClientRect().right > window.innerWidth - 8) setRight(true);
  }, [open]);
  return (
    <div ref={ref} id={id} role="group" aria-label={title} className={`${styles.menu} ${right ? styles.isRight : ''}`}>
      <p className={styles.title}>{title}{hint && <span>{hint}</span>}</p>
      {children}
    </div>
  );
}

export default function SuggestFilters({ breeds, onMatch }) {
  const { t, L } = useI18n();
  const [selection, setSelection] = useState(emptySelection);
  const [openKey, setOpenKey] = useState(null);
  const rootRef = useRef(null);

  const filters = useMemo(() => [
    originFilter(breeds, L),
    ...FILTERS.map((f) => ({ ...f, options: f.options.map((o) => ({ value: o.value, text: t(o.label) })) })),
  ], [breeds, L, t]);

  // 沒勾任何條件 → null；有勾 → 同時符合所有條件的品種 id
  const matchedIds = useMemo(() => {
    if (!filters.some((f) => selection[f.key].length)) return null;
    return breeds.filter((b) => filters.every((f) => {
      const picked = selection[f.key];
      return !picked.length || f.get(b).some((v) => picked.includes(v));
    })).map((b) => b.id);
  }, [breeds, filters, selection]);

  useEffect(() => { onMatch?.(matchedIds); }, [matchedIds, onMatch]);

  // 點外面或按 Esc 收起選單
  useEffect(() => {
    if (!openKey) return undefined;
    const onClick = (e) => { if (!e.target.closest?.('[data-filter]')) setOpenKey(null); };
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      rootRef.current?.querySelector(`[data-filter="${openKey}"] button`)?.focus();
      setOpenKey(null);
    };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [openKey]);

  const toggleValue = (key, value) => setSelection((s) => ({
    ...s,
    [key]: s[key].includes(value) ? s[key].filter((v) => v !== value) : [...s[key], value],
  }));

  return (
    <div ref={rootRef} className={styles.suggest} onMouseLeave={() => setOpenKey(null)}>
      <p className="sr-only">{t('suggest.label')}</p>
      <ul className={styles.tags}>
        {filters.map((f) => {
          const count = selection[f.key].length;
          const open = openKey === f.key;
          return (
            <li
              key={f.key}
              data-filter={f.key}
              className={`${styles.filter} ${open ? styles.isOpen : ''}`}
              onMouseEnter={() => { if (canHover()) setOpenKey(f.key); }}
              onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget) && open) setOpenKey(null); }}
            >
              <button
                type="button"
                className={`tag ${styles.toggle} ${count ? styles.isSelected : ''}`}
                aria-expanded={open}
                aria-controls={`menu-${f.key}`}
                // 滑鼠點：選單已經被 hover 打開了，保持打開；鍵盤、手指點：開 / 關切換
                onClick={(e) => setOpenKey((k) => (k === f.key && e.nativeEvent.pointerType !== 'mouse' ? null : f.key))}
              >
                {t(`tag.${f.key}`)}
                {count > 0 && <span className={styles.count}>{count}</span>}
                <Icon name="chevronDown" className={styles.chevron} />
              </button>
              <FilterMenu id={`menu-${f.key}`} open={open} title={t(f.title)} hint={t('filter.menuHint')}>
                <ul>
                  {f.options.map((o) => (
                    <li key={o.value}>
                      <label className={styles.option}>
                        <input type="checkbox" checked={selection[f.key].includes(o.value)} onChange={() => toggleValue(f.key, o.value)} />
                        <span className={styles.box} aria-hidden="true" />
                        <span>{o.text}</span>
                        <span className={styles.n}>{breeds.filter((b) => f.get(b).includes(o.value)).length}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </FilterMenu>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
