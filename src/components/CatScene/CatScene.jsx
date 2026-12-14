// 貓咪房間：底圖上放可以點的貓（首頁主視覺、品種總覽頁共用）
// 只放 breeds.json 裡有 scene 欄位的品種：
//   scene.x / scene.y：貓腳底中心點在圖上的位置（百分比）；scene.w：貓的寬度（百分比）
//   scene.image：手繪去背圖路徑（例如 "assets/images/scene/ragdoll.png"），留空就用向量貓
// highlight：要亮起來的品種 id 陣列（首頁搜尋用）；null 或不傳 = 全部正常顯示
//
// 螢幕窄的時候房間不縮小：房間維持至少 MIN_W 寬，像 360 度環景一樣左右滑動找貓
//   一開始先捲到房間中間；搜尋讓貓亮起時，自動滑到第一隻亮起的貓
//   手機用手指滑；電腦（視窗縮小時）可以按住滑鼠左右拖曳
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import CatArt from '../CatArt/CatArt';
import Icon from '../Icon/Icon';
import { useI18n } from '../../i18n/useI18n';
import { asset, reduceMotion } from '../../utils/storage';
import styles from './CatScene.module.css';

export default function CatScene({ breeds = [], highlight = null }) {
  const { t, L } = useI18n();
  const viewRef = useRef(null);
  const [moved, setMoved] = useState(false); // 使用者滑過一次之後，就不再顯示「左右滑動」提示
  const autoScroll = useRef(false); // 程式自己捲到中間的那一次不算「使用者滑過」
  const drag = useRef({ pressing: false, dragged: false, startX: 0, startScroll: 0 });
  const [dragging, setDragging] = useState(false);

  // 滑鼠拖曳：移動和放開要聽整個視窗，拖到房間外面也能繼續拖
  useEffect(() => {
    const onMove = (e) => {
      const d = drag.current;
      if (!d.pressing) return;
      const dx = e.clientX - d.startX;
      if (!d.dragged && Math.abs(dx) < 6) return; // 移動很少就當成點擊
      if (!d.dragged) { d.dragged = true; setDragging(true); }
      viewRef.current.scrollLeft = d.startScroll - dx;
    };
    const onUp = () => {
      const d = drag.current;
      if (!d.pressing) return;
      d.pressing = false;
      if (d.dragged) setDragging(false);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  const onPointerDown = (e) => {
    const view = viewRef.current;
    // 觸控本來就能滑；房間沒有比畫面寬時也不用拖
    if (e.pointerType !== 'mouse' || e.button !== 0 || view.scrollWidth <= view.clientWidth) return;
    drag.current = { pressing: true, dragged: false, startX: e.clientX, startScroll: view.scrollLeft };
  };
  // 拖曳結束時不要誤觸貓咪連結
  const onClickCapture = (e) => {
    if (drag.current.dragged) {
      e.preventDefault();
      e.stopPropagation();
      drag.current.dragged = false;
    }
  };

  // 捲動位置是瀏覽器的狀態，所以用 ref 讀寫 scrollLeft（只捲動，不改畫面內容）
  useEffect(() => {
    const view = viewRef.current;
    const middle = (view.scrollWidth - view.clientWidth) / 2;
    if (middle <= 0) return;
    autoScroll.current = true;
    view.scrollLeft = middle;
  }, []);

  const litKey = highlight?.join(','); // 亮起的貓換了才重新捲動
  const firstLit = highlight?.[0];
  useEffect(() => {
    const view = viewRef.current;
    const first = firstLit && view.querySelector(`[data-breed="${firstLit}"]`);
    if (!first || view.scrollWidth <= view.clientWidth) return;
    // .cat 的 left 是貓腳底的中心點，把它捲到畫面中間
    view.scrollTo({ left: first.offsetLeft - view.clientWidth / 2, behavior: reduceMotion() ? 'auto' : 'smooth' });
  }, [litKey, firstLit]);

  const onScroll = () => {
    if (autoScroll.current) { autoScroll.current = false; return; }
    if (!moved) setMoved(true);
  };

  return (
    <div className={`sketch-card ${styles.scene}`}>
      <div
        ref={viewRef}
        className={`${styles.view} ${dragging ? styles.isDragging : ''}`}
        onScroll={onScroll}
        onPointerDown={onPointerDown}
        onClickCapture={onClickCapture}
        onDragStart={(e) => e.preventDefault()}
      >
        <div className={styles.stage} role="group" aria-label={t('breeds.sceneLabel')}>
          <img src={asset('assets/images/cat-room-2.jpg')} alt={t('hero.alt')} width="1376" height="768" />
          {breeds.filter((b) => b.scene).map((b) => {
            const { x, y, w, image } = b.scene;
            const name = L(b, 'name');
            const state = !highlight ? '' : highlight.includes(b.id) ? styles.isLit : styles.isDim;
            return (
              <Link
                key={b.id}
                to={`/breeds/${b.id}`}
                data-breed={b.id}
                className={`${styles.cat} ${state}`}
                style={{ '--x': `${Number(x)}%`, '--y': `${Number(y)}%`, '--w': `${Number(w)}%`, '--wq': `${Number(w)}cqw` }}
                aria-label={t('room.aria', { name, size: L(b, 'size'), coat: L(b, 'coat') })}
              >
                <span className={styles.tip} aria-hidden="true">{name} · {L(b, 'size')}</span>
                {image ? <img src={asset(image)} alt="" className={styles.art} /> : <CatArt look={b.look} className={styles.art} />}
              </Link>
            );
          })}
        </div>
      </div>
      {/* 只有房間比畫面寬（手機、小平板）時才會出現 */}
      <p className={`${styles.panHint} ${moved ? styles.isHidden : ''}`} aria-hidden="true">
        <Icon name="chevronLeft" />
        {t('room.pan')}
        <Icon name="chevronRight" />
      </p>
    </div>
  );
}
