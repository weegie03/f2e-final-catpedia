/* =========================================================
   knowledge.js — 貓咪冷知識頁互動
   1. 依 data/knowledge.json 產生 4 個分類頁籤
   2. 頁籤切換（滑鼠點擊、鍵盤 ← → Home End）
   3. 翻牌卡片：點擊翻面、全部翻開 / 蓋回、已翻開進度
   4. 網址同步：knowledge.html?tab=eye_features&card=eye-02
   5. 切換中英文時重新產生內容（保留目前翻開的卡片）
   6. 每個分類的小節（文字＋插圖預留位置，左右交錯）、表格與資料來源
   ========================================================= */

(() => {
  'use strict';

  const C = window.Catpedia;
  const { escapeHTML, loadJSON, catSVG, reduceMotion, observeReveal, t, L } = C;

  const tabsEl = document.getElementById('knTabs');
  const panelEl = document.getElementById('knPanel');
  const introEl = document.getElementById('knIntro');
  const articleEl = document.getElementById('knArticle');
  const cardsEl = document.getElementById('knCards');
  const progressEl = document.getElementById('knProgress');
  const flipAllBtn = document.getElementById('knFlipAll');

  // 每個分類介紹區的插圖（用三隻貓表現該主題）
  const INTRO_ART = {
    coat_color: [
      { color: 'var(--text-primary)', eye: 'var(--bg-main)' },
      { color: 'var(--accent-primary)' },
      { color: 'var(--surface-paper)' },
    ],
    fur_pattern: [
      { color: 'var(--accent-secondary)', pattern: 'tabby' },
      { color: 'var(--text-primary)', pattern: 'bicolor', eye: 'var(--bg-main)' },
      { color: 'var(--surface-paper)', pattern: 'point' },
    ],
    eye_features: [
      { color: 'var(--surface-paper)', eye: 'var(--accent-primary)' },
      { color: 'var(--text-primary)', eye: 'var(--surface-paper)' },
      { color: 'var(--accent-primary)', eye: 'var(--text-primary)' },
    ],
    body_shape: [
      { color: 'var(--accent-primary)', ears: 'curl' },
      { color: 'var(--accent-secondary)', fluffy: true, pattern: 'tabby' },
      { color: 'var(--surface-paper)', ears: 'fold' },
    ],
  };

  const flipIcon = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 0 1 14-5.3L20 9"/><path d="M20 4v5h-5"/><path d="M20 12a8 8 0 0 1-14 5.3L4 15"/><path d="M4 20v-5h5"/></svg>';

  let data = null;
  let currentTab = null;
  const flipped = new Set(); // 記住翻開的卡片 id（換語言時保留）

  /* ---------- 頁籤 ---------- */
  const renderTabs = () => {
    tabsEl.innerHTML = data.categories.map((c) => `
      <button class="kn-tab" type="button" role="tab" id="tab-${c.id}" data-tab="${c.id}"
              aria-selected="${c.id === currentTab}" aria-controls="knPanel" tabindex="${c.id === currentTab ? 0 : -1}">
        <span>${escapeHTML(L(c, 'name'))}</span>${C.lang === 'zh' ? `<span class="kn-tab__en">${escapeHTML(c.short)}</span>` : ''}
      </button>`).join('');
  };

  tabsEl.addEventListener('click', (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (tab) selectTab(tab.dataset.tab, { scroll: true });
  });

  // 鍵盤：左右鍵切換、Home / End 到第一個 / 最後一個
  tabsEl.addEventListener('keydown', (e) => {
    if (!data) return;
    const ids = data.categories.map((c) => c.id);
    const i = ids.indexOf(currentTab);
    const next = {
      ArrowRight: ids[(i + 1) % ids.length],
      ArrowLeft: ids[(i - 1 + ids.length) % ids.length],
      Home: ids[0],
      End: ids[ids.length - 1],
    }[e.key];
    if (next) {
      e.preventDefault();
      selectTab(next, { focus: true });
    }
  });

  const selectTab = (id, { focus = false, scroll = false, cardId = null, animate = true } = {}) => {
    const category = data.categories.find((c) => c.id === id) || data.categories[0];
    const index = data.categories.indexOf(category);
    if (category.id !== currentTab) flipped.clear();
    currentTab = category.id;

    tabsEl.querySelectorAll('[role="tab"]').forEach((tab) => {
      const on = tab.dataset.tab === currentTab;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      if (on) {
        if (focus) tab.focus();
        tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduceMotion() ? 'auto' : 'smooth' });
      }
    });
    panelEl.setAttribute('aria-labelledby', `tab-${currentTab}`);

    renderIntro(category, index, animate);
    renderArticle(category);
    renderCards(category, animate);

    // 網址同步（重新整理或分享連結時會停在同一個分類）
    const url = new URL(window.location.href);
    url.searchParams.set('tab', currentTab);
    if (cardId) url.searchParams.set('card', cardId); else url.searchParams.delete('card');
    history.replaceState(null, '', url);

    if (scroll && panelEl.getBoundingClientRect().top < 0) {
      panelEl.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth' });
    }
  };

  /* ---------- 分類介紹 ---------- */
  const renderIntro = (category, index, animate) => {
    const art = (INTRO_ART[category.id] || [{}, {}, {}]).map((look) => catSVG(look)).join('');
    introEl.className = `kn-intro sketch-card${index % 2 ? ' is-flipped' : ''}`;
    introEl.innerHTML = `
      <div class="kn-intro__text">
        <span class="eyebrow">${escapeHTML(C.lang === 'zh' ? category.name_en : category.short)}</span>
        <h2>${escapeHTML(L(category, 'name'))}</h2>
        <p>${escapeHTML(L(category, 'intro'))}</p>
      </div>
      <div class="kn-intro__art" aria-hidden="true">${art}</div>`;
    if (animate) replayEnter(introEl);
  };

  /* ---------- 小節、表格、資料來源 ----------
     小節照 wireframe 左右交錯：文字｜插圖、插圖｜文字……
     figure.image 還是空字串時，先顯示「插圖準備中」的預留框，之後填入圖片路徑就會自動換成圖 */
  const PLACEHOLDER_LOOKS = [
    { color: 'var(--surface-paper)' },
    { color: 'var(--surface-inset)', pattern: 'tabby' },
    { color: 'var(--accent-secondary)' },
    { color: 'var(--surface-paper)', pattern: 'point' },
  ];

  const renderFigure = (figure = {}, i) => {
    const caption = L(figure, 'caption');
    const media = figure.image
      ? `<img src="${escapeHTML(figure.image)}" alt="${escapeHTML(caption || '')}" loading="lazy">`
      : `<div class="kn-figure__placeholder">${catSVG(PLACEHOLDER_LOOKS[i % PLACEHOLDER_LOOKS.length])}<span>${t('kn.figurePending')}</span></div>`;
    return `
      <figure class="kn-figure">
        ${media}
        ${caption ? `<figcaption>${escapeHTML(caption)}</figcaption>` : ''}
      </figure>`;
  };

  // 表格的格子可以是文字，或 [名稱, 基因代號]
  const renderCell = (cell) => (Array.isArray(cell)
    ? `${escapeHTML(cell[0])}<span class="kn-gene">${escapeHTML(cell[1])}</span>`
    : escapeHTML(cell));

  const renderTable = (table) => {
    const head = L(table, 'head') || [];
    const rows = L(table, 'rows') || [];
    const title = L(table, 'title');
    const note = L(table, 'note');
    return `
      <figure class="kn-table reveal">
        <h3 class="kn-table__title">${escapeHTML(title)}</h3>
        <p class="kn-table__hint" aria-hidden="true">${t('kn.tableHint')}</p>
        <div class="kn-table__scroll" tabindex="0" role="region" aria-label="${escapeHTML(title)}">
          <table>
            <thead><tr>${head.map((h) => `<th scope="col">${escapeHTML(h)}</th>`).join('')}</tr></thead>
            <tbody>
              ${rows.map((row) => `<tr>${row.map((cell, c) => (c === 0
                ? `<th scope="row">${renderCell(cell)}</th>`
                : `<td>${renderCell(cell)}</td>`)).join('')}</tr>`).join('')}
            </tbody>
          </table>
        </div>
        ${note ? `<figcaption class="kn-table__note">${escapeHTML(note)}</figcaption>` : ''}
      </figure>`;
  };

  const renderArticle = (category) => {
    const sections = category.sections || [];
    const tables = category.tables || [];
    const source = L(category, 'source');
    if (!sections.length && !tables.length) {
      articleEl.innerHTML = '';
      return;
    }
    articleEl.innerHTML = `
      ${sections.map((s, i) => `
        <article class="kn-section reveal${i % 2 ? ' is-flipped' : ''}">
          <div class="kn-section__text">
            <h3>${escapeHTML(L(s, 'title'))}</h3>
            ${(L(s, 'body') || []).map((p) => `<p>${escapeHTML(p)}</p>`).join('')}
          </div>
          ${renderFigure(s.figure, i)}
        </article>`).join('')}
      ${tables.map(renderTable).join('')}
      ${source ? `<p class="kn-source">${escapeHTML(source)}</p>` : ''}`;
    observeReveal(articleEl);
  };

  /* ---------- 翻牌卡片 ---------- */
  const renderCards = (category, animate) => {
    const items = data.items.filter((it) => it.category === category.id);
    if (!items.length) {
      cardsEl.innerHTML = `<li class="kn-state">${t('kn.empty')}</li>`;
      updateProgress();
      return;
    }
    cardsEl.innerHTML = items.map((it, i) => {
      const open = flipped.has(it.id);
      return `
      <li>
        <button class="flip-card" type="button" id="card-${escapeHTML(it.id)}" data-id="${escapeHTML(it.id)}" aria-pressed="${open}">
          <span class="flip-card__inner">
            <span class="flip-card__face flip-card__front" aria-hidden="${open}">
              <span class="flip-card__badge" aria-hidden="true">Q${i + 1}</span>
              <span class="flip-card__question">${escapeHTML(L(it, 'question'))}</span>
              <span class="flip-card__hint">${flipIcon}${t('kn.hintFront')}</span>
            </span>
            <span class="flip-card__face flip-card__back" aria-hidden="${!open}">
              <span class="flip-card__badge">A</span>
              <span class="flip-card__answer">${escapeHTML(L(it, 'answer'))}</span>
              <span>${escapeHTML(L(it, 'detail'))}</span>
              <span class="flip-card__hint">${flipIcon}${t('kn.hintBack')}</span>
            </span>
          </span>
        </button>
      </li>`;
    }).join('');
    if (animate) replayEnter(cardsEl);
    updateProgress();
  };

  // 翻轉單張卡片（同時切換螢幕閱讀器讀得到的那一面）
  const setFlipped = (card, open) => {
    card.setAttribute('aria-pressed', String(open));
    card.querySelector('.flip-card__front').setAttribute('aria-hidden', String(open));
    card.querySelector('.flip-card__back').setAttribute('aria-hidden', String(!open));
    if (open) flipped.add(card.dataset.id); else flipped.delete(card.dataset.id);
  };

  const updateProgress = () => {
    const cards = cardsEl.querySelectorAll('.flip-card');
    const opened = cardsEl.querySelectorAll('.flip-card[aria-pressed="true"]').length;
    const all = cards.length && opened === cards.length;
    progressEl.innerHTML = cards.length ? t('kn.progress', { a: opened, b: cards.length }) + (all ? t('kn.done') : '') : '';
    flipAllBtn.hidden = !cards.length;
    flipAllBtn.dataset.i18n = all ? 'kn.closeAll' : 'kn.flipAll';
    flipAllBtn.textContent = t(flipAllBtn.dataset.i18n);
  };

  cardsEl.addEventListener('click', (e) => {
    const card = e.target.closest('.flip-card');
    if (!card) return;
    setFlipped(card, card.getAttribute('aria-pressed') !== 'true');
    updateProgress();
  });

  flipAllBtn.addEventListener('click', () => {
    const cards = [...cardsEl.querySelectorAll('.flip-card')];
    const openAll = cards.some((c) => c.getAttribute('aria-pressed') !== 'true');
    // 一張接一張翻，比較有節奏感
    cards.forEach((card, i) => setTimeout(() => {
      setFlipped(card, openAll);
      if (i === cards.length - 1) updateProgress();
    }, reduceMotion() ? 0 : i * 90));
  });

  const replayEnter = (el) => {
    el.classList.remove('is-entering');
    void el.offsetWidth; // 強制重新計算，動畫才會重新開始
    el.classList.add('is-entering');
  };

  // 從搜尋結果跳過來：等載入動畫結束後捲到指定卡片並翻開
  const focusCard = (cardId) => {
    const go = () => {
      const card = document.getElementById(`card-${cardId}`);
      if (!card) return;
      card.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'center' });
      card.classList.add('is-target');
      setFlipped(card, true);
      updateProgress();
      card.focus({ preventScroll: true });
    };
    const loader = document.getElementById('loader');
    if (!loader || loader.classList.contains('is-hidden')) setTimeout(go, 300);
    else document.addEventListener('catpedia:loaded', () => setTimeout(go, 300), { once: true });
  };

  /* ---------- 啟動 ---------- */
  const init = () => {
    loadJSON('./data/knowledge.json')
      .then((json) => {
        data = json;
        const params = new URLSearchParams(window.location.search);
        const cardId = params.get('card');
        const wanted = params.get('tab') || window.location.hash.slice(1);
        currentTab = (data.categories.find((c) => c.id === wanted) || data.categories[0]).id;
        renderTabs();
        selectTab(currentTab, { cardId });
        if (cardId) focusCard(cardId);

        // 換語言：重新產生頁籤和內容，但保留目前分類與翻開狀態
        document.addEventListener('catpedia:langchange', () => {
          renderTabs();
          selectTab(currentTab, { animate: false });
        });
      })
      .catch((err) => {
        console.error(err);
        cardsEl.innerHTML = `<li class="kn-state">${C.loadErrorText()}</li>`;
        flipAllBtn.hidden = true;
      });
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
