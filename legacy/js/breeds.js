/* =========================================================
   breeds.js — 品種總覽頁（貓咪房間）
   1. 在貓咪房間底圖上放可以點的貓（breeds.json 裡有 scene 欄位的品種）
   2. 列出全部品種卡片；有 page 欄位的品種可以點進介紹頁
   3. 從其他頁連到 breeds.html#品種id 時，捲到那張卡片並閃一下提示
   4. 切換中英文時重新產生
   ※ 新增品種介紹頁的組員：不用改這支程式，只要在 data/breeds.json 該品種加上
     "page": "./xxx.html"，想讓牠出現在房間裡再加 "scene": { "x", "y", "w", "image" }
   ========================================================= */

(() => {
  'use strict';

  const C = window.Catpedia;
  const { escapeHTML, loadJSON, catSVG, t, L } = C;

  const scene = document.getElementById('catScene');
  const grid = document.getElementById('breedGrid');
  const listDesc = document.getElementById('breedsListDesc');

  let breeds = [];

  // 小資訊：體型 · 毛長（和首頁貓房間的名牌一樣）
  const metaText = (b) => `${L(b, 'size')} · ${L(b, 'coat')}`;

  /* ---------- 房間裡的貓（共用的 Catpedia.renderSceneCats，首頁主視覺也用同一套） ----------
     沒有介紹頁的貓，在這頁就直接跳到下方牠的卡片 */
  const renderScene = () => {
    C.renderSceneCats(scene, breeds, (b) => b.page || `#${encodeURIComponent(b.id)}`);
  };

  /* ---------- 全部品種卡片 ---------- */
  const renderList = () => {
    listDesc.textContent = t('breeds.listDesc', { n: breeds.length });
    grid.innerHTML = breeds.map((b) => {
      const inner = `
        <div class="breed-card__art">${catSVG(b.look || {})}</div>
        <div class="breed-card__body">
          <h3>${escapeHTML(L(b, 'name'))}</h3>
          <p class="breed-card__sub">${escapeHTML(C.lang === 'en' ? b.name_zh : b.name_en)} · ${escapeHTML(L(b, 'origin'))}</p>
          <p class="breed-card__meta">${escapeHTML(metaText(b))}</p>
          <p class="breed-card__summary">${escapeHTML(L(b, 'summary'))}</p>
          ${b.page
            ? `<span class="breed-card__more">${t('breeds.more')}</span>`
            : `<span class="breed-card__soon">${t('breeds.soon')}</span>`}
        </div>`;
      // 有介紹頁的整張卡片可以點；還沒有的就是一般卡片
      return `
        <li id="${escapeHTML(b.id)}" class="breed-grid__item">
          ${b.page
            ? `<a class="breed-card sketch-card is-pressable" href="${escapeHTML(b.page)}">${inner}</a>`
            : `<article class="breed-card sketch-card is-soon">${inner}</article>`}
        </li>`;
    }).join('');
  };

  // 從其他頁面連到 #品種id：卡片是 JS 產生的，瀏覽器原本的跳轉來不及，所以自己捲過去
  const focusHash = () => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    const item = id && document.getElementById(id);
    if (!item || !item.classList.contains('breed-grid__item')) return;
    const go = () => {
      item.scrollIntoView({ block: 'center', behavior: C.reduceMotion() ? 'auto' : 'smooth' });
      item.classList.remove('is-target');
      void item.offsetWidth; // 讓閃爍動畫可以重播
      item.classList.add('is-target');
    };
    const loader = document.getElementById('loader');
    if (loader && !loader.classList.contains('is-hidden')) document.addEventListener('catpedia:loaded', go, { once: true });
    else setTimeout(go, 100);
  };

  const renderAll = () => {
    renderScene();
    renderList();
  };

  const init = () => {
    loadJSON('./data/breeds.json')
      .then((data) => {
        breeds = data.breeds || data;
        renderAll();
        focusHash();
        window.addEventListener('hashchange', focusHash);
        document.addEventListener('catpedia:langchange', renderAll);
      })
      .catch((err) => {
        console.error(err);
        grid.innerHTML = `<li class="breed-grid__state">${C.loadErrorText()}</li>`;
        C.toast(C.loadErrorText(), 'error', 5000);
      });
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
