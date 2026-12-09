// 「3 小時前」這種相對時間；超過一週就顯示日期（貼文、回覆共用）
//   timeAgo(post.createdAt, lang)
const UNITS = [['minute', 60], ['hour', 24], ['day', 7]];

export function timeAgo(ms, lang) {
  const locale = lang === 'en' ? 'en' : 'zh-TW';
  let diff = Math.round((ms - Date.now()) / 60000); // 分鐘，負數 = 過去
  if (diff > -1) return new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(0, 'minute');
  for (const [unit, next] of UNITS) {
    if (Math.abs(diff) < next) return new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(diff, unit);
    diff = Math.round(diff / next);
  }
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(ms));
}
