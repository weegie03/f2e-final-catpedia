// ③ 貓房間：一排可以左右滑的貓（手指直接滑、滑鼠拖曳、‹ › 箭頭），點貓進品種頁
// 捲動位置是瀏覽器的狀態，所以這裡用 ref 讀寫 scrollLeft（只捲動，不改畫面內容）
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import CatArt from '../../components/CatArt/CatArt';
import Icon from '../../components/Icon/Icon';
import { useI18n } from '../../i18n/useI18n';
import { reduceMotion } from '../../utils/storage';
import styles from './RoomCarousel.module.css';

const smooth = () => (reduceMotion() ? 'auto' : 'smooth');

export default function RoomCarousel({ breeds }) {
  const { t, L, lang } = useI18n();
  const gridRef = useRef(null);
  const drag = useRef({ pressing: false, dragged: false, startX: 0, startScroll: 0 });
  const [dragging, setDragging] = useState(false);
  const [edges, setEdges] = useState({ start: true, end: false });

  const updateArrows = useCallback(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const max = grid.scrollWidth - grid.clientWidth;
    setEdges({ start: grid.scrollLeft <= 4, end: grid.scrollLeft >= max - 4 });
  }, []);

  // 捲到離目前位置最近的那隻貓（拖曳放開後自動對齊）
  const snapToNearest = useCallback(() => {
    const grid = gridRef.current;
    const pad = parseFloat(getComputedStyle(grid).scrollPaddingLeft) || 0;
    const target = [...grid.children].reduce((best, item) => {
      const dist = Math.abs(item.offsetLeft - pad - grid.scrollLeft);
      return dist < best.dist ? { item, dist } : best;
    }, { item: null, dist: Infinity }).item;
    if (target) grid.scrollTo({ left: target.offsetLeft - pad, behavior: smooth() });
  }, []);

  // 箭頭：一次捲動大約一個畫面寬（箭頭狀態由 scroll 事件更新）
  const page = (dir) => {
    const grid = gridRef.current;
    grid.scrollBy({ left: dir * grid.clientWidth * 0.8, behavior: smooth() });
  };

  // 滑鼠拖曳：移動和放開要聽整個視窗，滑出這一排也能繼續拖
  useEffect(() => {
    const onMove = (e) => {
      const d = drag.current;
      if (!d.pressing) return;
      const dx = e.clientX - d.startX;
      if (!d.dragged && Math.abs(dx) < 6) return; // 移動很少就當成點擊
      if (!d.dragged) { d.dragged = true; setDragging(true); }
      gridRef.current.scrollLeft = d.startScroll - dx;
    };
    const onUp = () => {
      const d = drag.current;
      if (!d.pressing) return;
      d.pressing = false;
      if (!d.dragged) return;
      setDragging(false);
      snapToNearest();
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('resize', updateArrows);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', updateArrows);
    };
  }, [snapToNearest, updateArrows]);

  useEffect(updateArrows, [breeds, updateArrows]);

  const onPointerDown = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return; // 觸控本來就能直接滑
    drag.current = { pressing: true, dragged: false, startX: e.clientX, startScroll: gridRef.current.scrollLeft };
  };

  // 拖曳結束時不要誤觸貓咪連結
  const onClickCapture = (e) => {
    if (drag.current.dragged) {
      e.preventDefault();
      e.stopPropagation();
      drag.current.dragged = false;
    }
  };

  return (
    <div className={`sketch-card ${styles.room}`}>
      <p className={styles.swipe} aria-hidden="true">{t('room.swipe')}</p>
      <button type="button" className={`${styles.arrow} ${styles.prev}`} aria-controls="roomGrid"
        aria-label={t('room.prev')} disabled={edges.start} onClick={() => page(-1)}>
        <Icon name="chevronLeft" />
      </button>
      <button type="button" className={`${styles.arrow} ${styles.next}`} aria-controls="roomGrid"
        aria-label={t('room.next')} disabled={edges.end} onClick={() => page(1)}>
        <Icon name="chevronRight" />
      </button>
      <ul
        ref={gridRef}
        id="roomGrid"
        className={`${styles.grid} ${dragging ? styles.isDragging : ''}`}
        aria-label={t('room.label')}
        onScroll={updateArrows}
        onPointerDown={onPointerDown}
        onClickCapture={onClickCapture}
        onDragStart={(e) => e.preventDefault()}
      >
        {breeds.map((b) => {
          const name = L(b, 'name');
          return (
            <li key={b.id} className={styles.cat}>
              <Link to={`/breeds/${b.id}`} aria-label={t('room.aria', { name, size: L(b, 'size'), coat: L(b, 'coat') })}>
                <span className={styles.tip} aria-hidden="true">
                  {lang === 'en' ? L(b, 'size') : b.name_en} · {lang === 'en' ? L(b, 'coat') : b.size}
                </span>
                <CatArt look={b.look} className={styles.art} />
                <span className={styles.name}>{name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
