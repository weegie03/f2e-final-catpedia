// Vite 設定：React + PWA（離線功能）
// 部署到 GitHub Pages 時網址是 https://帳號.github.io/f2e-final-catpedia/，所以 build 時 base 要設成 repo 名稱
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const REPO_BASE = '/f2e-final-catpedia/';

export default defineConfig(({ command }) => ({
  base: command === 'build' ? REPO_BASE : '/',
  plugins: [
    react(),
    VitePWA({
      // 有新版時自動更新 Service Worker，使用者重新整理就會拿到新版
      registerType: 'autoUpdate',
      includeAssets: ['assets/images/favicon.svg', 'assets/images/placeholder.svg'],
      manifest: {
        name: 'にゃにこれ Catpedia 貓咪百科',
        short_name: 'Catpedia',
        description: '認識貓咪品種、冷知識，還能玩布偶貓養成小遊戲。',
        lang: 'zh-Hant-TW',
        theme_color: '#4A392D',
        background_color: '#FFF8F1',
        display: 'standalone',
        icons: [
          { src: 'assets/images/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
      },
      workbox: {
        // 預先快取：程式、樣式、HTML、JSON 資料、SVG（離線也能開網站、看品種資料）
        globPatterns: ['**/*.{js,css,html,svg,json,webmanifest}'],
        // HashRouter 只有一個 index.html，所有頁面離線時都回到它
        navigateFallback: 'index.html',
        runtimeCaching: [
          {
            // 照片很大，不預先快取；看過一次之後才存起來，離線時再看就有圖
            urlPattern: ({ request }) => request.destination === 'image',
            handler: 'CacheFirst',
            options: {
              cacheName: 'catpedia-images',
              expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
          {
            // Google Fonts：離線時字型一樣是手寫風
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'catpedia-fonts' },
          },
        ],
      },
    }),
  ],
}));
