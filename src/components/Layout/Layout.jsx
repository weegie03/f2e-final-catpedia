// 全站外框：載入動畫、導覽列、主要內容（各頁面）、頁尾（登入頁不放頁尾，表單和註冊不用往下滑）
// 也負責：換頁回到頂端、換頁淡入動畫、爪痕、離線提示、<html lang> 跟著語言切換、同步 Firebase 登入狀態
import { Suspense, useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import Header from '../Header/Header';
import Footer from '../Footer/Footer';
import Loader from '../Loader/Loader';
import { useToast } from '../Toast/ToastProvider';
import { useI18n } from '../../i18n/useI18n';
import { useScratch } from '../../hooks/useScratch';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { authService } from '../../api/auth';
import { setUser } from '../../store/authSlice';
import styles from './Layout.module.css';

// 不顯示頁尾的頁面
const NO_FOOTER = ['/signin'];

export default function Layout() {
  const { t, lang } = useI18n();
  const { pathname, state } = useLocation();
  const dispatch = useDispatch();
  const toast = useToast();
  const online = useOnlineStatus();
  const wasOffline = useRef(false);

  useScratch();

  // <html lang> 跟著語言切換（螢幕閱讀器才會用正確的語言念）
  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-Hant-TW';
  }, [lang]);

  // 換頁時回到頂端；要回到某張品種卡片時（state.focusBreed）不捲，交給品種頁自己捲到卡片
  const keepScroll = Boolean(state?.focusBreed);
  useEffect(() => {
    if (!keepScroll) window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, keepScroll]);

  // Firebase 模式：登入狀態有變化（例如在別的分頁登出）就同步到 Redux
  useEffect(() => authService.watch((user) => dispatch(setUser(user))), [dispatch]);

  // 網路恢復時提示一下
  useEffect(() => {
    if (!online) wasOffline.current = true;
    else if (wasOffline.current) {
      wasOffline.current = false;
      toast(t('offline.back'), 'success');
    }
  }, [online, toast, t]);

  return (
    <>
      <Loader />
      <Header />
      {!online && <p className={styles.offline} role="status">{t('offline.banner')}</p>}
      <main id="main" className={styles.main} tabIndex={-1}>
        {/* 換頁時內容淡入（偏好減少動態時，MotionConfig 會自動關掉位移） */}
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 0.9, 0.3, 1] }}
        >
          {/* 延後載入的頁面（遊戲、我的貓窩）下載時，導覽列和頁尾照常顯示 */}
          <Suspense fallback={<p className="state-msg">{t('room.loading')}</p>}>
            <Outlet />
          </Suspense>
        </motion.div>
      </main>
      {!NO_FOOTER.includes(pathname) && <Footer />}
    </>
  );
}
