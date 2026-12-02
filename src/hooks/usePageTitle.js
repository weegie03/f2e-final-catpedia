// 設定分頁標題（會跟著語言切換）：usePageTitle('breeds.pageTitle')
// 需要帶變數時：usePageTitle('breedDetail.pageTitle', { name })
import { useEffect } from 'react';
import { useI18n } from '../i18n/useI18n';

export function usePageTitle(key, vars) {
  const { t } = useI18n();
  const title = t(key, vars);
  useEffect(() => {
    document.title = title;
  }, [title]);
}
