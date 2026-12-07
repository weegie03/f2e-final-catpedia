// 線條手繪風圖示：<Icon name="paw" className={styles.icon} />
// 可用：paw home cat book info user arrow search clear chevronDown chevronLeft chevronRight flip eye eyeOff chat
// 圖示都是裝飾用（aria-hidden），按鈕只有圖示時要另外加 aria-label
const PAW = (
  <>
    <path d="M12 10.5c-2.3 0-4.2 1.8-4.2 4 0 1.8 1.4 3.5 4.2 3.5s4.2-1.7 4.2-3.5c0-2.2-1.9-4-4.2-4z" />
    <ellipse cx="6.5" cy="10" rx="1.6" ry="2.2" transform="rotate(-15 6.5 10)" />
    <ellipse cx="10" cy="7" rx="1.6" ry="2.2" transform="rotate(-5 10 7)" />
    <ellipse cx="14" cy="7" rx="1.6" ry="2.2" transform="rotate(5 14 7)" />
    <ellipse cx="17.5" cy="10" rx="1.6" ry="2.2" transform="rotate(15 17.5 10)" />
  </>
);

const LINE = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' };

const ICONS = {
  paw: { viewBox: '0 0 24 24', props: { fill: 'currentColor' }, body: PAW },
  home: { viewBox: '0 0 32 32', props: LINE, body: <><path d="M4 15.5 16 5l12 10.5" /><path d="M7.5 13v13.5h17V13" /><path d="M13 26.5v-7h6v7" /></> },
  cat: { viewBox: '0 0 32 32', props: LINE, body: <path d="M7 13 6 4l6 4.5q4-1 8 0L26 4l-1 9q3 5 0 10-4 5-9 5t-9-5q-3-5 0-10Z" /> },
  book: { viewBox: '0 0 32 32', props: LINE, body: <><path d="M16 8.5Q11 5 4 6v18q7-1 12 2.5Q21 23 28 24V6q-7-1-12 2.5Z" /><path d="M16 8.5v18" /></> },
  info: { viewBox: '0 0 32 32', props: LINE, body: <><circle cx="16" cy="16" r="12" /><path d="M16 14.5V23" /><circle cx="16" cy="10" r="1.2" fill="currentColor" /></> },
  user: { viewBox: '0 0 32 32', props: LINE, body: <><circle cx="16" cy="11" r="5.5" /><path d="M5.5 27.5q1.5-9 10.5-9t10.5 9" /></> },
  arrow: { viewBox: '0 0 24 24', props: { ...LINE, strokeWidth: 2.4 }, body: <path d="M4 12.5q8-1 15 0M14 7l5 5.5-5 5" /> },
  search: { viewBox: '0 0 24 24', props: { ...LINE, strokeWidth: 2.6 }, body: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></> },
  clear: { viewBox: '0 0 24 24', props: { ...LINE, strokeWidth: 2.4 }, body: <><circle cx="12" cy="12" r="9" /><path d="m8.5 8.5 7 7m0-7-7 7" /></> },
  chevronDown: { viewBox: '0 0 24 24', props: { ...LINE, strokeWidth: 2.4 }, body: <path d="m6 9.5 6 6 6-6" /> },
  chevronLeft: { viewBox: '0 0 24 24', props: { ...LINE, strokeWidth: 2.6 }, body: <path d="m15 5-7 7 7 7" /> },
  chevronRight: { viewBox: '0 0 24 24', props: { ...LINE, strokeWidth: 2.6 }, body: <path d="m9 5 7 7-7 7" /> },
  eye: { viewBox: '0 0 24 24', props: LINE, body: <><path d="M2.5 12Q7 5 12 5t9.5 7Q17 19 12 19t-9.5-7Z" /><circle cx="12" cy="12" r="3" /></> },
  eyeOff: { viewBox: '0 0 24 24', props: LINE, body: <><path d="M2.5 12Q7 5 12 5t9.5 7Q17 19 12 19t-9.5-7Z" /><circle cx="12" cy="12" r="3" /><path d="m4 4 16 16" /></> },
  chat: { viewBox: '0 0 32 32', props: LINE, body: <><path d="M5 7.5q0-2 2-2h18q2 0 2 2v12q0 2-2 2H13l-6 5v-5H7q-2 0-2-2Z" /><path d="M11 12.5h10M11 16.5h6" /></> },
  flip: { viewBox: '0 0 24 24', props: LINE, body: <><path d="M4 12a8 8 0 0 1 14-5.3L20 9" /><path d="M20 4v5h-5" /><path d="M20 12a8 8 0 0 1-14 5.3L4 15" /><path d="M4 20v-5h5" /></> },
};

export default function Icon({ name, className }) {
  const icon = ICONS[name];
  if (!icon) return null;
  return (
    <svg viewBox={icon.viewBox} aria-hidden="true" focusable="false" className={className} {...icon.props}>
      {icon.body}
    </svg>
  );
}
