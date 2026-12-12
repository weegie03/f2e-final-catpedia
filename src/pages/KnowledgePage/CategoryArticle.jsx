// 分類內容：介紹卡（文字＋各分類專屬大圖）、小節（文字＋插圖左右交錯）、表格、資料來源
import { motion } from 'framer-motion';
import CatArt from '../../components/CatArt/CatArt';
import Reveal from '../../components/Reveal/Reveal';
import { useI18n } from '../../i18n/useI18n';
import { asset } from '../../utils/storage';
import styles from './CategoryArticle.module.css';

// 四個分頁各自對應的一張介紹卡大圖
// pos: '水平% 垂直%'（預設 '50% 50%'）；scale: 放大倍率（預設 1，想特寫拉近可設 1.2 ~ 1.5）
const INTRO_IMAGES = {
  coat_color: {
    src: 'assets/images/knowledge/intro-coat.jpg',
    pos: '50% 20%',
    scale: 1,
  },
  fur_pattern: {
    src: 'assets/images/knowledge/intro-pattern.jpg',
    pos: '50% 35%',
    scale: 1,
  },
  eye_features: {
    src: 'assets/images/knowledge/intro-eyes.jpg',
    pos: '50% 40%',
    scale: 1,
  },
  body_shape: {
    src: 'assets/images/knowledge/intro-body.jpg',
    pos: '50% 65%',
    scale: 1,
  },
};

// 還沒有插圖時的預留框用的貓
const PLACEHOLDER_LOOKS = [
  { color: 'var(--surface-paper)' },
  { color: 'var(--surface-inset)', pattern: 'tabby' },
  { color: 'var(--accent-secondary)' },
  { color: 'var(--surface-paper)', pattern: 'point' },
];

// 小節插圖：支援在 knowledge.json 的 figure 裡加上 "pos": "50% 20%" 與 "scale": 1.2 調整裁切位置
function Figure({ figure = {}, index }) {
  const { t, L } = useI18n();
  const caption = L(figure, 'caption');
  return (
    <figure className={styles.figure}>
      {figure.image
        ? (
          <div className={styles.figureFrame}>
            <img
              src={asset(figure.image)}
              alt={caption || ''}
              loading="lazy"
              style={{
                '--img-pos': figure.pos || '50% 50%',
                '--img-scale': figure.scale || 1,
              }}
            />
          </div>
        )
        : (
          <div className={styles.placeholder}>
            <CatArt look={PLACEHOLDER_LOOKS[index % PLACEHOLDER_LOOKS.length]} className={styles.placeholderCat} />
            <span>{t('kn.figurePending')}</span>
          </div>
        )}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

// 表格的格子可以是文字，或 [名稱, 基因代號]
const Cell = ({ cell }) => (Array.isArray(cell)
  ? <>{cell[0]}<span className={styles.gene}>{cell[1]}</span></>
  : cell);

function KnowledgeTable({ table }) {
  const { t, L } = useI18n();
  const title = L(table, 'title');
  const note = L(table, 'note');
  const head = L(table, 'head') || [];
  const rows = L(table, 'rows') || [];
  return (
    <Reveal as="figure" className={styles.table}>
      <h3 className={styles.tableTitle}>{title}</h3>
      <p className={styles.tableHint} aria-hidden="true">{t('kn.tableHint')}</p>
      {/* 可以左右捲動的區域要能用鍵盤 focus（tabIndex=0） */}
      <div className={styles.tableScroll} tabIndex={0} role="region" aria-label={title}>
        <table>
          <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, c) => (c === 0
                  ? <th key={c} scope="row"><Cell cell={cell} /></th>
                  : <td key={c}><Cell cell={cell} /></td>))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {note && <figcaption className={styles.note}>{note}</figcaption>}
    </Reveal>
  );
}

export default function CategoryArticle({ category, index }) {
  const { L, lang } = useI18n();
  const sections = category.sections || [];
  const tables = category.tables || [];
  const source = L(category, 'source');
  const introMedia = INTRO_IMAGES[category.id];

  return (
    <>
      {/* 換分類時整張介紹卡重新進場（key 換了 React 會重新建立） */}
      <motion.div
        key={category.id}
        className={`sketch-card ${styles.intro} ${index % 2 ? styles.isFlipped : ''}`}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 0.9, 0.3, 1] }}
      >
        <div className={styles.introText}>
          <span className="eyebrow">{lang === 'zh' ? category.name_en : category.short}</span>
          <h2>{L(category, 'name')}</h2>
          <p>{L(category, 'intro')}</p>
        </div>

        {/* 依目前分頁顯示對應的大圖，透過 CSS 變數控制對齊位置與縮放 */}
        <div className={styles.introArt} aria-hidden="true">
          {introMedia && (
            <img
              src={asset(introMedia.src)}
              alt=""
              className={styles.introImg}
              style={{
                '--img-pos': introMedia.pos || '50% 50%',
                '--img-scale': introMedia.scale || 1,
              }}
            />
          )}
        </div>
      </motion.div>

      {(sections.length > 0 || tables.length > 0) && (
        <div className={styles.article} key={`article-${category.id}`}>
          {sections.map((s, i) => (
            <Reveal as="article" key={`${category.id}-${i}`} className={`${styles.section} ${i % 2 ? styles.isFlipped : ''}`}>
              <div className={styles.sectionText}>
                <h3>{L(s, 'title')}</h3>
                {(L(s, 'body') || []).map((p, j) => <p key={j}>{p}</p>)}
              </div>
              <Figure figure={s.figure} index={i} />
            </Reveal>
          ))}
          {tables.map((tb, i) => <KnowledgeTable key={`${category.id}-t${i}`} table={tb} />)}
          {source && <p className={styles.source}>{source}</p>}
        </div>
      )}
    </>
  );
}