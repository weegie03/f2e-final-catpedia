// 建議搜尋項目：品種標籤（可複選的勾選選單）＋ 冷知識標籤（題目連結）＋ 篩選結果
// 滑鼠移上去由 CSS :hover 展開；點擊、鍵盤用 openKey 狀態展開
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import CatArt from '../../components/CatArt/CatArt';
import Icon from '../../components/Icon/Icon';
import { useI18n } from '../../i18n/useI18n';
import { FILTERS } from '../../utils/breedFilters';
import { knowledgeUrl } from './searchIndex';
import styles from './SuggestFilters.module.css';

const KNOWLEDGE_TAGS = [
  { key: 'color', category: 'coat_color' },
  { key: 'fur', category: 'fur_pattern' },
  { key: 'eye', category: 'eye_features' },
  { key: 'body', category: 'body_shape' },
];

// 首頁比品種頁多一個「原產地」篩選（選項來自資料，所以在這裡組）
const originFilter = (breeds, L) => ({
  key: 'breed',
  title: 'filter.breed',
  get: (b) => [b.origin],
  options: [...new Set(breeds.map((b) => b.origin))]
    .map((o) => ({ value: o, text: L(breeds.find((b) => b.origin === o), 'origin') })),
});

const emptyHomeSelection = () => ({ breed: [], ...Object.fromEntries(FILTERS.map((f) => [f.key, []])) });

function FilterMenu({ id, open, wide, title, hint, children }) {
  const ref = useRef(null);
  const [right, setRight] = useState(false);
  // 選單超出螢幕右邊時改成靠右對齊
  useEffect(() => {
    if (!open) { setRight(false); return; }
    if (ref.current && ref.current.getBoundingClientRect().right > window.innerWidth - 8) setRight(true);
  }, [open]);
  return (
    <div ref={ref} id={id} role="group" aria-label={title}
      className={`${styles.menu} ${wide ? styles.wide : ''} ${right ? styles.isRight : ''}`}>
      <p className={styles.title}>{title}{hint && <span>{hint}</span>}</p>
      {children}
    </div>
  );
}

export default function SuggestFilters({ breeds, knowledge }) {
  const { t, L } = useI18n();
  const [selection, setSelection] = useState(emptyHomeSelection);
  const [openKey, setOpenKey] = useState(null);
  const rootRef = useRef(null);

  const filters = useMemo(() => [
    originFilter(breeds, L),
    ...FILTERS.map((f) => ({ ...f, options: f.options.map((o) => ({ value: o.value, text: t(o.label) })) })),
  ], [breeds, L, t]);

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

  // 用 Tab 離開某個選單時收起
  const onBlurItem = (key) => (e) => {
    if (!e.currentTarget.contains(e.relatedTarget) && openKey === key) setOpenKey(null);
  };

  const itemProps = (key) => ({
    'data-filter': key,
    className: `${styles.filter} ${openKey === key ? styles.isOpen : ''}`,
    onBlur: onBlurItem(key),
  });

  const toggleProps = (key, extra = '') => ({
    type: 'button',
    className: `tag ${styles.toggle} ${extra}`,
    'aria-expanded': openKey === key,
    'aria-controls': `menu-${key}`,
    onClick: () => setOpenKey((k) => (k === key ? null : key)),
  });

  const chips = filters.flatMap((f) => selection[f.key].map((v) => ({
    key: f.key, value: v, text: `${t(f.title)}：${f.options.find((o) => o.value === v)?.text ?? v}`,
  })));
  const matched = chips.length ? breeds.filter((b) => filters.every((f) => {
    const picked = selection[f.key];
    return !picked.length || f.get(b).some((v) => picked.includes(v));
  })) : [];

  return (
    <div ref={rootRef} className={styles.suggest} onMouseLeave={() => setOpenKey(null)}>
      <p className={styles.label}>{t('suggest.label')}</p>
      <div className={styles.groups}>
        <div className={styles.group}>
          <span className={styles.caption}>{t('suggest.breed')}</span>
          <ul className={styles.tags}>
            {filters.map((f) => {
              const count = selection[f.key].length;
              return (
                <li key={f.key} {...itemProps(f.key)}>
                  <button {...toggleProps(f.key, count ? styles.isSelected : '')}>
                    {t(`tag.${f.key}`)}
                    {count > 0 && <span className={styles.count}>{count}</span>}
                    <Icon name="chevronDown" className={styles.chevron} />
                  </button>
                  <FilterMenu id={`menu-${f.key}`} open={openKey === f.key} title={t(f.title)} hint={t('filter.menuHint')}>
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

        <div className={styles.group}>
          <span className={styles.caption}>{t('suggest.knowledge')}</span>
          <ul className={styles.tags}>
            {KNOWLEDGE_TAGS.map(({ key, category }) => {
              const cat = knowledge.categories.find((c) => c.id === category);
              if (!cat) return null;
              return (
                <li key={key} {...itemProps(key)}>
                  <button {...toggleProps(key)}>
                    {t(`tag.${key}`)}
                    <Icon name="chevronDown" className={styles.chevron} />
                  </button>
                  <FilterMenu id={`menu-${key}`} open={openKey === key} wide title={L(cat, 'name')}>
                    <ul className={styles.links}>
                      {knowledge.items.filter((it) => it.category === category).map((it) => (
                        <li key={it.id}><Link to={knowledgeUrl(category, it.id)}>{L(it, 'question')}</Link></li>
                      ))}
                    </ul>
                    <Link className={styles.all} to={knowledgeUrl(category)}>{t('filter.seeAll')}</Link>
                  </FilterMenu>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {chips.length > 0 && (
        <div className={styles.summary}>
          <span>{t('filter.active')}</span>
          {chips.map((c) => (
            <button key={`${c.key}-${c.value}`} type="button" className={styles.chip} onClick={() => toggleValue(c.key, c.value)}>
              {c.text} <span aria-hidden="true">✕</span>
            </button>
          ))}
          <button type="button" className="text-btn" onClick={() => setSelection(emptyHomeSelection())}>{t('filter.clear')}</button>
          <span className={styles.status} aria-live="polite">
            {matched.length ? t('filter.result', { n: matched.length }) : t('filter.none')}
          </span>
          {matched.length > 0 && (
            <span className={styles.results}>
              {matched.map((b) => (
                <Link key={b.id} className={styles.miniCat} to={`/breeds/${b.id}`}>
                  <CatArt look={b.look} className={styles.miniArt} />
                  <span>{L(b, 'name')}</span>
                </Link>
              ))}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
