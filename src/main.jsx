// 程式進入點：掛上 Redux、react-query、提示訊息，再畫出 App
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import { store } from './store';
import { ToastProvider } from './components/Toast/ToastProvider';
import './styles/global.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // offlineFirst：離線時也先試著讀（Service Worker 有快取、示範模式資料在本機）
      networkMode: 'offlineFirst',
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: { networkMode: 'offlineFirst' },
  },
});

// PWA：註冊 Service Worker，讓網站可以離線開啟（有新版時自動更新）
registerSW({ immediate: true });

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <App />
        </ToastProvider>
      </QueryClientProvider>
    </Provider>
  </StrictMode>,
);
