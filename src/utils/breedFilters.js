// 品種篩選規則（品種總覽頁使用；首頁移植時也可以直接用）
// breeds.json 的中文欄位值 → 篩選選項 key（選項文字在字典的 opt.* ）
const LEVEL = { 低: 'low', 中: 'medium', 高: 'high' };
const SHED = { 少: 'low', 中: 'medium', 多: 'high' };
const SIZE = { 小型: ['small'], 中型: ['medium'], 中大型: ['medium', 'large'], 大型: ['large'] };
const COAT = { 短毛: 'short', 長毛: 'long', 無毛: 'hairless' };

// get(b)：這隻貓符合哪些選項；options：選項 key 和字典 key
export const FILTERS = [
  { key: 'size', title: 'filter.size', get: (b) => SIZE[b.size] || [], options: ['small', 'medium', 'large'].map((v) => ({ value: v, label: `opt.size.${v}` })) },
  { key: 'coat', title: 'filter.coat', get: (b) => String(b.coat).split('／').map((c) => COAT[c]).filter(Boolean), options: ['short', 'long', 'hairless'].map((v) => ({ value: v, label: `opt.coat.${v}` })) },
  { key: 'energy', title: 'filter.energy', get: (b) => [LEVEL[b.energy]], options: ['low', 'medium', 'high'].map((v) => ({ value: v, label: `opt.level.${v}` })) },
  { key: 'shedding', title: 'filter.shedding', get: (b) => [SHED[b.shedding]], options: ['low', 'medium', 'high'].map((v) => ({ value: v, label: `opt.shed.${v}` })) },
];

export const emptySelection = () => Object.fromEntries(FILTERS.map((f) => [f.key, []]));

// 同一組選項之間是「或」，不同組之間是「且」
export const matchesFilters = (breed, selection) => FILTERS.every((f) => {
  const picked = selection[f.key] || [];
  return !picked.length || f.get(breed).some((v) => picked.includes(v));
});

export const countSelected = (selection) => Object.values(selection).reduce((n, list) => n + list.length, 0);
