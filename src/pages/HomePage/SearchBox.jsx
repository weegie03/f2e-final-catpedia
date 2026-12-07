// 首頁搜尋框：輸入時即時列出結果（品種＋冷知識）
// 鍵盤：↑↓ 選擇、Enter 前往、Esc 關閉結果（再按一次清空）
import { Fragment, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CatArt from '../../components/CatArt/CatArt';
import Icon from '../../components/Icon/Icon';
import { useToast } from '../../components/Toast/ToastProvider';
import { useI18n } from '../../i18n/useI18n';
import { buildIndex, search, MAX_RESULTS } from './searchIndex';
import styles from './SearchBox.module.css';

// 把關鍵字用 <mark> 標出來（用 React 元素，不用 innerHTML，比較安全）
function Highlight({ text = '', keyword }) {
  if (!keyword) return text;
  const lower = text.toLowerCase();
  const parts = [];
  let from = 0;
  let at = lower.indexOf(keyword);
  while (at !== -1) {
    if (at > from) parts.push(text.slice(from, at));
    parts.push(<mark key={at}>{text.slice(at, at + keyword.length)}</mark>);
    from = at + keyword.length;
    at = lower.indexOf(keyword, from);
  }
  parts.push(text.slice(from));
  return parts;
}

// initialQuery：從 Nav 搜尋帶過來的關鍵字（網址 ?q=）
// onMatch(ids | null)：目前符合的品種 id，讓首頁把房間裡的貓點亮；沒在搜尋時回傳 null
export default function SearchBox({ breeds, knowledge, initialQuery = '', onMatch, inputRef: outerRef }) {
  const { t, lang } = useI18n();
  const toast = useToast();
  const navigate = useNavigate();
  const formRef = useRef(null);
  const ownRef = useRef(null);
  const inputRef = outerRef ?? ownRef;
  const listRef = useRef(null);

  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  // 打字很快時，先更新輸入框，結果晚一點再算（取代舊版的 setTimeout 延遲）
  const deferred = useDeferredValue(query);

  const index = useMemo(() => buildIndex(breeds, knowledge, lang), [breeds, knowledge, lang]);
  const { keyword, items } = useMemo(() => search(index, deferred, lang, t), [index, deferred, lang, t]);
  const shown = items.slice(0, MAX_RESULTS);
  const showPanel = open && Boolean(query.trim()) && index.length > 0;

  // 結果變了就取消選取
  useEffect(() => { setActive(-1); }, [deferred]);

  // 把符合的品種告訴首頁（房間裡的貓會亮起來）
  useEffect(() => {
    if (!onMatch) return;
    onMatch(deferred.trim() ? items.filter((it) => it.type === 'breed').map((it) => it.raw.id) : null);
  }, [items, deferred, onMatch]);

  // 點搜尋框外面就關閉結果
  useEffect(() => {
    const onClick = (e) => { if (!formRef.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  // 鍵盤選取的那一筆要捲進可見範圍
  useEffect(() => {
    if (active < 0) return;
    listRef.current?.querySelector(`#result-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const runQuery = (value) => {
    setQuery(value);
    setOpen(true);
    inputRef.current?.focus();
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown' && shown.length) {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % shown.length);
    } else if (e.key === 'ArrowUp' && shown.length) {
      e.preventDefault();
      setActive((i) => (i <= 0 ? shown.length - 1 : i - 1));
    } else if (e.key === 'Escape') {
      if (showPanel) { e.preventDefault(); setOpen(false); }
      else if (query) setQuery('');
    }
  };

  // 送出：前往目前選取（或第一筆）的結果
  const onSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) {
      inputRef.current?.focus();
      toast(t('search.empty'));
      return;
    }
    const target = search(index, query, lang, t).items[active >= 0 ? active : 0];
    if (target) navigate(target.url);
    else setOpen(true);
  };

  const status = items.length > MAX_RESULTS
    ? t('search.countMore', { n: items.length, max: MAX_RESULTS })
    : t('search.count', { n: items.length });
  const try3 = t('search.try3');

  return (
    <form ref={formRef} className={styles.search} role="search" autoComplete="off" onSubmit={onSubmit}>
      <label className="sr-only" htmlFor="searchInput">{t('search.label')}</label>
      <div className={styles.box}>
        <input
          ref={inputRef}
          id="searchInput"
          className={styles.input}
          type="search"
          value={query}
          placeholder={t('search.placeholder')}
          role="combobox"
          aria-expanded={showPanel}
          aria-controls="searchResults"
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `result-${active}` : undefined}
          enterKeyHint="search"
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
        {query && (
          <button className={styles.clear} type="button" aria-label={t('search.clear')} onClick={() => runQuery('')}>
            <Icon name="clear" />
          </button>
        )}
        <button className={styles.submit} type="submit" aria-label={t('search.submit')}>
          <Icon name="search" />
        </button>
      </div>

      {showPanel && (
        <div className={styles.panel}>
          <p className={styles.status} aria-live="polite">
            {items.length ? status : (
              <>
                {t('search.none', { q: query.trim() })}
                {['#breed', '#eye', try3].map((s) => (
                  <button key={s} type="button" className={styles.try} onClick={() => runQuery(s)}>{s}</button>
                ))}
              </>
            )}
          </p>
          <ul ref={listRef} className={styles.results} id="searchResults" role="listbox" aria-label={t('search.results')}>
            {shown.map((it, i) => (
              <Fragment key={it.key}>
                {(i === 0 || shown[i - 1].type !== it.type) && (
                  <li className={styles.group} role="presentation">
                    {t(it.type === 'breed' ? 'search.groupBreed' : 'search.groupKnowledge')}
                  </li>
                )}
                <li id={`result-${i}`} className={`${styles.result} ${i === active ? styles.isActive : ''}`} role="option" aria-selected={i === active}>
                  <Link to={it.url} tabIndex={-1}>
                    {it.type === 'breed'
                      ? <CatArt look={it.raw.look} className={styles.resultCat} />
                      : <span className={styles.resultIcon}><Icon name="book" /></span>}
                    <span className={styles.resultText}>
                      <span className={styles.resultTitle}><Highlight text={it.title} keyword={keyword} /></span>
                      <span className={styles.resultMeta}><Highlight text={it.meta || ''} keyword={keyword} /></span>
                    </span>
                  </Link>
                </li>
              </Fragment>
            ))}
          </ul>
        </div>
      )}
    </form>
  );
}
