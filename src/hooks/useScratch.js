// 貓掌點擊留下爪痕（每次形狀都不一樣）—— 從舊版 common.js 第 6 節搬過來
// 只在有滑鼠的裝置啟用；在按鈕、連結、輸入框上點擊不留爪痕
// .scratch 的樣式在 styles/ui.css
import { useEffect } from 'react';
import { reduceMotion } from '../utils/storage';

const rand = (min, max) => min + Math.random() * (max - min);

// 沿著二次曲線算出一道「中間粗、兩端尖」的抓痕外框
const clawPath = (x0, y0, x1, y1, bend, width) => {
  const cx = (x0 + x1) / 2 + bend;
  const cy = (y0 + y1) / 2;
  const left = [];
  const right = [];
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const s = i / steps;
    const x = (1 - s) ** 2 * x0 + 2 * (1 - s) * s * cx + s ** 2 * x1;
    const y = (1 - s) ** 2 * y0 + 2 * (1 - s) * s * cy + s ** 2 * y1;
    const dx = 2 * (1 - s) * (cx - x0) + 2 * s * (x1 - cx);
    const dy = 2 * (1 - s) * (cy - y0) + 2 * s * (y1 - cy);
    const len = Math.hypot(dx, dy) || 1;
    const w = width * Math.pow(Math.sin(Math.PI * Math.min(1, s * 1.1)), 0.6) * (1 - s * 0.35);
    left.push(`${(x - (dy / len) * w).toFixed(1)},${(y + (dx / len) * w).toFixed(1)}`);
    right.unshift(`${(x + (dy / len) * w).toFixed(1)},${(y - (dx / len) * w).toFixed(1)}`);
  }
  return `M${left.join(' L')} L${right.join(' L')} Z`;
};

// 產生的 SVG 只有我們自己算的數字，沒有任何使用者輸入，可以安全地用 innerHTML
const makeScratchSVG = () => {
  const count = Math.random() < 0.55 ? 3 : 4;
  const gap = rand(9, 13);
  const baseLen = rand(44, 62);
  const bend = rand(-9, 9);
  const startX = 40 - (gap * (count - 1)) / 2;
  let claws = '';
  let gouges = '';
  let chips = '';
  for (let i = 0; i < count; i++) {
    const mid = 1 - Math.abs(i - (count - 1) / 2) / count;
    const len = baseLen * (0.75 + mid * 0.35) * rand(0.9, 1.08);
    const x0 = startX + i * gap + rand(-1.5, 1.5);
    const y0 = 10 + rand(0, 8) + (1 - mid) * 6;
    const x1 = x0 + rand(-4, 4) + bend * 0.3;
    const y1 = y0 + len;
    const w = rand(3, 4.4);
    const b = bend + rand(-2, 2);
    claws += `<path d="${clawPath(x0, y0, x1, y1, b, w)}" style="--i:${i}"/>`;
    gouges += `<path d="${clawPath(x0 + 0.3, y0 + 5, x1, y1 - 8, b, w * 0.3)}" style="--i:${i}"/>`;
    for (let k = 0; k < 2; k++) {
      const px = x1 + rand(-6, 6);
      const py = y1 + rand(2, 10);
      const r = rand(0.8, 1.8);
      chips += `<path d="M${px} ${py} l${r * 1.6} ${-r} l${r} ${r * 1.4} l${-r * 1.8} ${r * 0.5}Z" style="--i:${i}"/>`;
    }
  }
  return `<svg viewBox="0 0 80 100" aria-hidden="true">
    <g class="scratch__claws">${claws}</g>
    <g class="scratch__gouges">${gouges}</g>
    <g class="scratch__chips">${chips}</g>
  </svg>`;
};

export function useScratch() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || reduceMotion()) return undefined;
    const onDown = (e) => {
      if (e.button !== 0 || e.target.closest('a, button, input, select, textarea, label, [role="tab"], .no-scratch')) return;
      const mark = document.createElement('div');
      mark.className = 'scratch';
      mark.style.left = `${e.clientX}px`;
      mark.style.top = `${e.clientY}px`;
      mark.style.setProperty('--rot', `${rand(-40, 10).toFixed(1)}deg`);
      mark.style.setProperty('--size', `${rand(78, 100).toFixed(0)}px`);
      if (Math.random() < 0.5) mark.classList.add('is-mirrored');
      mark.innerHTML = makeScratchSVG();
      document.body.appendChild(mark);
      setTimeout(() => mark.remove(), 1600);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, []);
}
