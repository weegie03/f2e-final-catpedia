// 導覽列的放大鏡搜尋：平常只有一顆圖示
//   電腦：滑鼠移上去或 Tab 到這裡就展開輸入框（CSS :hover / :focus-within）
//   手機：沒有 hover，點一下放大鏡才展開（open 狀態），輸入框出現在導覽列下方
// 送出後回到首頁並帶上 ?q=關鍵字，首頁房間裡符合的貓會亮起來
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Icon from '../Icon/Icon';
import { useI18n } from '../../i18n/useI18n';
import styles from './NavSearch.module.css';

export default function NavSearch() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rootRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { setOpen(false); }, [pathname]);

  // 手機點開後，等輸入框出現再把游標放進去
  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);

  // 點外面就收起來
  useEffect(() => {
    if (!open) return undefined;
    const onClick = (e) => { if (!rootRef.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [open]);

  const onSubmit = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) { // 還沒打字：按放大鏡 = 展開並把游標放進輸入框
      setOpen(true);
      inputRef.current?.focus();
      return;
    }
    navigate(`/?q=${encodeURIComponent(q)}`);
    setQuery('');
    setOpen(false);
    inputRef.current?.blur();
  };

  const onKeyDown = (e) => {
    if (e.key !== 'Escape') return;
    setQuery('');
    setOpen(false);
    inputRef.current?.blur();
  };

  return (
    <form ref={rootRef} role="search" className={`${styles.search} ${open ? styles.isOpen : ''}`} onSubmit={onSubmit}>
      <input
        ref={inputRef}
        className={styles.input}
        type="search"
        value={query}
        placeholder={t('nav.searchPh')}
        aria-label={t('nav.search')}
        enterKeyHint="search"
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={onKeyDown}
      />
      <button className={styles.btn} type="submit" aria-label={t('nav.search')}>
        <Icon name="search" />
      </button>
    </form>
  );
}
