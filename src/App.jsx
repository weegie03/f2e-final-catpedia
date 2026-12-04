// 網站路由（React Router）
// GitHub Pages 沒辦法把所有網址都導回 index.html，所以用 HashRouter：網址長得像 /#/breeds
//
//   /                 首頁            組員 A
//   /breeds           品種總覽         組員 A（篩選、收藏已完成）
//   /breeds/:breedId  品種介紹頁       組員 B（布偶貓），其他品種自動產生基本頁
//   /game/ragdoll     布偶貓養成遊戲   組員 B
//   /knowledge        冷知識          組員 A
//   /about            關於            組員 A
//   /signin           登入 / 註冊      組員 A
//   /profile          我的貓窩（要登入）
import { lazy, Suspense } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import Layout from './components/Layout/Layout';
import RequireAuth from './components/RequireAuth/RequireAuth';
import HomePage from './pages/HomePage/HomePage';
import BreedsPage from './pages/BreedsPage/BreedsPage';
import BreedDetailPage from './pages/BreedDetailPage/BreedDetailPage';
import KnowledgePage from './pages/KnowledgePage/KnowledgePage';
import AboutPage from './pages/AboutPage/AboutPage';
import SignInPage from './pages/SignInPage/SignInPage';
import NotFoundPage from './pages/NotFoundPage/NotFoundPage';

// 比較大、不是每個人都會用到的頁面，等到要看的時候才下載
const GamePage = lazy(() => import('./pages/GamePage/GamePage'));
const BritishGamePage = lazy(() => import('./pages/BritishGamePage/BritishGamePage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage/ProfilePage'));

export default function App() {
  return (
    // reducedMotion="user"：使用者系統設定「減少動態」時，Framer Motion 自動關掉位移與縮放動畫
    <MotionConfig reducedMotion="user">
      <HashRouter>
        <Suspense fallback={null}>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="breeds" element={<BreedsPage />} />
              <Route path="breeds/:breedId" element={<BreedDetailPage />} />
              <Route path="game/ragdoll" element={<GamePage />} />
              <Route path="game/british" element={<BritishGamePage />} />
              <Route path="knowledge" element={<KnowledgePage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="signin" element={<SignInPage />} />
              <Route path="profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Suspense>
      </HashRouter>
    </MotionConfig>
  );
}
