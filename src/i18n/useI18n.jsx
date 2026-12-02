// 多語系工具
//   const { t, L, lang } = useI18n();
//   t('breeds.listDesc', { n: 13 })  → 取字典文字並替換 {n}
//   L(breed, 'summary')              → 取資料欄位的目前語言版本（英文讀 summary_en）
//   <Html as="h1" k="breeds.title" /> → 字典裡含 HTML 標籤的文字
import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import DICT from './dictionary';

export const translate = (lang, key, vars = {}) => {
  const value = DICT[lang]?.[key] ?? DICT.zh[key] ?? key;
  if (typeof value !== 'string') return value; // 陣列（例如 quotes）直接回傳
  return value.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`));
};

export const pickLang = (lang, obj, base) => {
  if (!obj) return '';
  if (lang === 'en') return obj[`${base}_en`] ?? obj[base] ?? obj[`${base}_zh`] ?? '';
  return obj[base] ?? obj[`${base}_zh`] ?? '';
};

export function useI18n() {
  const lang = useSelector((state) => state.ui.lang);
  const t = useCallback((key, vars) => translate(lang, key, vars), [lang]);
  const L = useCallback((obj, base) => pickLang(lang, obj, base), [lang]);
  return useMemo(() => ({ t, L, lang }), [t, L, lang]);
}

// 字典文字是我們自己寫的（不是使用者輸入），可以安全地當 HTML 放進去
// ※ 資料或使用者輸入絕對不能用這個元件
export function Html({ as: Tag = 'span', k, vars, ...rest }) {
  const { t } = useI18n();
  return <Tag {...rest} dangerouslySetInnerHTML={{ __html: t(k, vars) }} />;
}
