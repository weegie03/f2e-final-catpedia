// 毛玻璃浮動導覽列：Logo、主選單、放大鏡搜尋、中 / EN 切換、手機漢堡選單
// 登入後「登入」會變成會員名稱，並連到「我的貓窩」
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Icon from '../Icon/Icon';
import { useI18n } from '../../i18n/useI18n';
import { toggleLang } from '../../store/uiSlice';
import { selectUser } from '../../store/authSlice';
import { NAV_ITEMS } from './navItems';
import NavSearch from './NavSearch';
import styles from './Header.module.css';

export default function Header() {
  const { t, lang } = useI18n();
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef(null);
  const toggleRef = useRef(null);

  // 換頁時關閉手機選單
  useEffect(() => { setOpen(false); }, [location.pathname]);

  // 捲動後導覽列陰影加深
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // 手機選單：點外面或按 Esc 關閉
  useEffect(() => {
    if (!open) return undefined;
    const onClick = (e) => {
      if (!navRef.current?.contains(e.target) && !toggleRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { setOpen(false); toggleRef.current?.focus(); }
    };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // 登入後最後一個選單項目改成「我的貓窩」
  const items = NAV_ITEMS.map((item) => (item.key === 'nav.signin' && user
    ? { ...item, to: '/profile', label: user.name || t('nav.profile') }
    : { ...item, label: t(item.key) }));

  return (
    <>
      <a className="skip-link" href="#main">{t('skip')}</a>
      <header className={`${styles.header} ${scrolled ? styles.isScrolled : ''}`}>
        <div className={styles.wrap}>
          <Link className={styles.logo} to="/" aria-label={t('logo.aria')}>
            <Icon name="paw" />
            <span>にゃにこれ</span>
          </Link>

          <nav ref={navRef} id="siteNav" className={`${styles.nav} ${open ? styles.isOpen : ''}`} aria-label={t('nav.label')}>
            <ul>
              {items.map((item) => (
                <li key={item.key}>
                  <NavLink to={item.to} end={item.to === '/'} className={styles.link}>
                    <Icon name={item.icon} />
                    <span className={styles.label}>{item.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className={styles.tools}>
            <NavSearch />
            <button
              className={styles.lang}
              type="button"
              aria-label={t('lang.aria')}
              onClick={() => dispatch(toggleLang())}
            >
              <span className={lang === 'zh' ? styles.langOn : ''}>中</span>
              <span className={lang === 'en' ? styles.langOn : ''}>EN</span>
            </button>
            <button
              ref={toggleRef}
              className={styles.burger}
              type="button"
              aria-expanded={open}
              aria-controls="siteNav"
              onClick={() => setOpen((v) => !v)}
            >
              <span className={styles.bar} /><span className={styles.bar} /><span className={styles.bar} />
              <span className="sr-only">{t(open ? 'menu.close' : 'menu.open')}</span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
