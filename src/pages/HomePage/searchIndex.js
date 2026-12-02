// 首頁搜尋：把品種和冷知識整理成同一種格式，中英文的文字都放進去，用哪種語言都搜得到
import { pickLang } from '../../i18n/useI18n';

export const MAX_RESULTS = 8;

// #標籤 → 要列出哪些資料（例如輸入 #size 會列出全部品種並顯示體型）
const TAG_RULES = {
  breed: { type: 'breed', field: 'origin' },
  size: { type: 'breed', field: 'size' },
  coat: { type: 'breed', field: 'coat' },
  energy: { type: 'breed', field: 'energy' },
  shedding: { type: 'breed', field: 'shedding' },
  color: { type: 'knowledge', category: 'coat_color' },
  fur: { type: 'knowledge', category: 'fur_pattern' },
  eye: { type: 'knowledge', category: 'eye_features' },
  body: { type: 'knowledge', category: 'body_shape' },
};

export const knowledgeUrl = (category, card) =>
  `/knowledge?tab=${encodeURIComponent(category)}${card ? `&card=${encodeURIComponent(card)}` : ''}`;

export function buildIndex(breeds, knowledge, lang) {
  if (!breeds.length || !knowledge) return [];
  const catName = (id) => pickLang(lang, knowledge.categories.find((c) => c.id === id), 'name');
  return [
    ...breeds.map((b) => ({
      key: `b-${b.id}`,
      type: 'breed',
      raw: b,
      title: pickLang(lang, b, 'name'),
      meta: lang === 'en' ? b.name_zh : b.name_en,
      url: `/breeds/${b.id}`,
      haystack: [b.name_zh, b.name_en, b.origin, b.origin_en, b.size, b.size_en, b.coat, b.coat_en, b.summary, b.summary_en]
        .join(' ').toLowerCase(),
    })),
    ...knowledge.items.map((k) => ({
      key: `k-${k.id}`,
      type: 'knowledge',
      raw: k,
      title: pickLang(lang, k, 'question'),
      meta: catName(k.category),
      url: knowledgeUrl(k.category, k.id),
      haystack: [k.question, k.question_en, k.answer, k.answer_en, k.detail, k.detail_en, catName(k.category)]
        .join(' ').toLowerCase(),
    })),
  ];
}

// 回傳 { keyword: 要標記的字, items: 符合的結果 }
export function search(index, raw, lang, t) {
  const value = raw.trim();
  const tagMatch = value.match(/^#(\w+)$/i);
  const rule = tagMatch && TAG_RULES[tagMatch[1].toLowerCase()];

  if (rule) {
    const items = index.filter((it) => it.type === rule.type && (!rule.category || it.raw.category === rule.category));
    return {
      keyword: '',
      items: rule.field
        ? items.map((it) => ({ ...it, meta: `${t(`field.${rule.field}`)}: ${pickLang(lang, it.raw, rule.field)}` }))
        : items,
    };
  }
  const q = value.replace(/^#/, '').toLowerCase();
  if (!q) return { keyword: '', items: [] };
  return { keyword: q, items: index.filter((it) => it.haystack.includes(q)) };
}
