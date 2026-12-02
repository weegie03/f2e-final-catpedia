// 提示訊息（取代 alert）
//   const toast = useToast();
//   toast(t('fav.added', { name }), 'success');   // type：'info' | 'success' | 'error'
import { createContext, useCallback, useContext, useRef, useState } from 'react';

const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const idRef = useRef(0);

  const toast = useCallback((message, type = 'info', duration = 2800) => {
    const id = ++idRef.current;
    setItems((list) => [...list, { id, message, type, leaving: false }]);
    // 時間到先播退場動畫（.is-leaving），動畫結束再移除
    setTimeout(() => {
      setItems((list) => list.map((item) => (item.id === id ? { ...item, leaving: true } : item)));
    }, duration);
    setTimeout(() => {
      setItems((list) => list.filter((item) => item.id !== id));
    }, duration + 300);
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {/* .toast-area / .toast 的樣式在 styles/ui.css */}
      <div className="toast-area" role="status" aria-live="polite">
        {items.map((item) => (
          <div key={item.id} className={`toast toast--${item.type}${item.leaving ? ' is-leaving' : ''}`}>
            {item.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
