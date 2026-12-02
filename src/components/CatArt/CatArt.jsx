// 手繪向量貓（坐姿）：用 breeds.json 的 look 欄位決定顏色和花紋
//   <CatArt look={breed.look} className={styles.art} />
// look：{ color, pattern: 'tabby' | 'point' | 'bicolor', ears: 'fold' | 'curl', fluffy, eye }
import styles from './CatArt.module.css';

const STROKE = 'var(--text-primary)';

export default function CatArt({ look = {}, className = '' }) {
  const { color = 'var(--accent-primary)', pattern = null, ears = null, fluffy = false, eye = 'var(--text-primary)' } = look;

  const earL = ears === 'fold' ? 'M33 32 Q30 22 40 24' : ears === 'curl' ? 'M33 34 L30 14 Q36 10 40 18 L43 25' : 'M33 34 L29 12 L44 24';
  const earR = ears === 'fold' ? 'M67 32 Q70 22 60 24' : ears === 'curl' ? 'M67 34 L70 14 Q64 10 60 18 L57 25' : 'M67 34 L71 12 L56 24';

  let marks = null;
  if (pattern === 'tabby') {
    marks = <path d="M44 26 l2 6 M50 24 v7 M56 26 l-2 6 M36 66 q6 2 10 0 M54 66 q6 2 10 0 M38 78 q5 2 9 0 M53 78 q5 2 9 0" fill="none" />;
  } else if (pattern === 'point') {
    marks = <ellipse cx="50" cy="44" rx="10" ry="8" fill="var(--text-primary)" opacity=".55" stroke="none" />;
  } else if (pattern === 'bicolor') {
    marks = <path d="M42 56 Q50 50 58 56 L60 94 L40 94 Z" fill="var(--surface-paper)" stroke="none" />;
  }

  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false" className={`${styles.cat} ${className}`}>
      <g stroke={STROKE} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill={color}>
        <path className="cat-svg__tail" d="M70 88 Q92 88 88 66 Q86 58 80 60" fill="none" strokeWidth="6" stroke={STROKE} />
        <path className="cat-svg__tail" d="M70 88 Q92 88 88 66 Q86 58 80 60" fill="none" strokeWidth="3" stroke={color} />
        <path d="M34 54 Q22 70 28 94 L72 94 Q78 70 66 54 Z" />
        <path d={earL} />
        <path d={earR} />
        <ellipse cx="50" cy="40" rx="20" ry="17" />
        {marks}
        {fluffy && (
          <g stroke={STROKE} fill="none" strokeWidth="2">
            <path d="M27 62 l-5 3 4 2 M73 62 l5 3 -4 2 M30 92 l-4 4 M70 92 l4 4" fill="none" />
          </g>
        )}
        <ellipse cx="42" cy="39" rx="2.6" ry="3.4" fill={eye} stroke="none" />
        <ellipse cx="58" cy="39" rx="2.6" ry="3.4" fill={eye} stroke="none" />
        <path d="M47.5 46 L50 48.5 L52.5 46" fill="none" strokeWidth="2" />
        <path d="M24 44 l10 1 M24 49 l10 -1 M76 44 l-10 1 M76 49 l-10 -1" fill="none" strokeWidth="1.6" />
        <path d="M42 94 v-8 M58 94 v-8" fill="none" strokeWidth="2" />
      </g>
    </svg>
  );
}
