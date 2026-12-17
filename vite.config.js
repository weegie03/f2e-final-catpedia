// Vite 設定：React + PWA（離線功能）
// 部署到 GitHub Pages 時網址是 https://帳號.github.io/f2e-final-catpedia/，所以 base 要設成 repo 名稱
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const REPO_BASE = '/f2e-final-catpedia/';

// 開發、預覽、正式版都用同一個路徑，本機網址是 http://localhost:5173/f2e-final-catpedia/
export default defineConfig({
  base: REPO_BASE,
  build: {
    rollupOptions: {
      output: {
        // 套件拆成獨立檔案：我們改程式時，使用者不用重新下載這些很少變動的套件
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          state: ['@reduxjs/toolkit', 'react-redux', '@tanstack/react-query'],
          motion: ['framer-motion'],
        },
      },
    },
  },
  plugins: [
    react(),
    VitePWA({
      // 有新版時自動更新 Service Worker，使用者重新整理就會拿到新版
      registerType: 'autoUpdate',
      // SVG 已經由下方 globPatterns 預先快取，這裡不要再加，否則同一個檔案會重複登記而出錯
      includeManifestIcons: false,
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
        // 但直接開檔案網址（例如封面圖 cover.jpg）時，要給檔案本身，不要被導回首頁
        navigateFallbackDenylist: [/\.(?:png|jpe?g|gif|webp|svg|ico|json|webmanifest|pdf)$/i],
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
});
