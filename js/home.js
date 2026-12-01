/* =========================================================
   home.js — 首頁互動
   1. 讀取品種與冷知識資料
   2. 產生「貓房間」與「Feature 冷知識卡片」
   3. 搜尋：即時下拉結果、鍵盤操作
   4. 建議搜尋標籤：滑鼠移上去（或點一下）展開勾選選單，篩選品種
   5. 切換中英文時重新產生以上內容
   ========================================================= */

(() => {
  'use strict';

  const C = window.Catpedia;
  const { escapeHTML, loadJSON, catSVG, icon, observeReveal, t, L } = C;

  // 各分類在首頁卡片上的貓咪造型
  const CATEGORY_LOOK = {
    coat_color: { color: 'var(--accent-primary)' },
    fur_pattern: { color: 'var(--accent-secondary)', pattern: 'tabby' },
    eye_features: { color: 'var(--surface-paper)', eye: 'var(--accent-primary)' },
    body_shape: { color: 'var(--text-primary)', eye: 'var(--bg-main)', fluffy: true },
  };

  // 建議標籤 → 要顯示哪些資料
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

  const MAX_RESULTS = 8;

  let breeds = [];
  let knowledge = null;

  // 有獨立介紹頁的品種（breeds.json 有 page 欄位）直接連過去；
  // 其他品種連到品種總覽頁上牠的卡片（breeds.html#品種id）。
  const getBreedUrl = C.breedUrl;

  /* ---------- 貓房間 ---------- */
  const renderRoom = () => {
    const grid = document.getElementById('roomGrid');
    document.getElementById('roomTitle').innerHTML = t('room.title', { n: breeds.length });
    grid.innerHTML = breeds.map((b) => `
      <li class="room-cat">
        <a href="${getBreedUrl(b)}"
           aria-label="${escapeHTML(t('room.aria', { name: L(b, 'name'), size: L(b, 'size'), coat: L(b, 'coat') }))}">
          <span class="room-cat__tip" aria-hidden="true">${escapeHTML(C.lang === 'en' ? L(b, 'size') : b.name_en)} · ${escapeHTML(C.lang === 'en' ? L(b, 'coat') : b.size)}</span>
          ${catSVG(b.look || {})}
          <span class="room-cat__name">${escapeHTML(L(b, 'name'))}</span>
        </a>
      </li>`).join('');
  };

  /* ---------- 貓房間輪播（像 banner）----------
     手機：手指直接左右滑；電腦：滑鼠按住拖曳，或按兩側的 ‹ › 箭頭；
     滑到最前面／最後面時，對應的箭頭會變淡不能按 */
  const initRoomCarousel = () => {
    const grid = document.getElementById('roomGrid');
    const prev = document.getElementById('roomPrev');
    const next = document.getElementById('roomNext');
    const smooth = () => (C.reduceMotion() ? 'auto' : 'smooth');

    const updateArrows = () => {
      const max = grid.scrollWidth - grid.clientWidth;
      prev.disabled = grid.scrollLeft <= 4;
      next.disabled = grid.scrollLeft >= max - 4;
    };

    // 捲到離目前位置最近的那隻貓（拖曳放開後自動對齊）
    const snapToNearest = () => {
      const pad = parseFloat(getComputedStyle(grid).scrollPaddingLeft) || 0;
      const items = [...grid.children];
      const target = items.reduce((best, item) => {
        const dist = Math.abs(item.offsetLeft - pad - grid.scrollLeft);
        return dist < best.dist ? { item, dist } : best;
      }, { item: null, dist: Infinity }).item;
      if (target) grid.scrollTo({ left: target.offsetLeft - pad, behavior: smooth() });
    };

    // 箭頭：一次捲動大約一個畫面寬
    const page = (dir) => {
      grid.scrollBy({ left: dir * grid.clientWidth * 0.8, behavior: smooth() });
      setTimeout(updateArrows, 500); // 平滑捲動結束後再確認一次箭頭狀態
    };
    prev.addEventListener('click', () => page(-1));
    next.addEventListener('click', () => page(1));

    // 滑鼠拖曳（觸控裝置本來就能直接滑，不需要處理）
    let startX = 0;
    let startScroll = 0;
    let pressing = false;
    let dragged = false;
    grid.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      pressing = true;
      dragged = false;
      startX = e.clientX;
      startScroll = grid.scrollLeft;
    });
    window.addEventListener('pointermove', (e) => {
      if (!pressing) return;
      const dx = e.clientX - startX;
      if (!dragged && Math.abs(dx) < 6) return; // 移動很少就當成點擊
      if (!dragged) {
        dragged = true;
        grid.classList.add('is-dragging');
      }
      grid.scrollLeft = startScroll - dx;
    });
    window.addEventListener('pointerup', () => {
      if (!pressing) return;
      pressing = false;
      if (!dragged) return;
      grid.classList.remove('is-dragging');
      snapToNearest();
    });
    // 拖曳結束時不要誤觸貓咪連結
    grid.addEventListener('click', (e) => {
      if (dragged) {
        e.preventDefault();
        e.stopPropagation();
        dragged = false;
      }
    }, true);
    // 避免瀏覽器把拖曳當成「拖動圖片／連結」
    grid.addEventListener('dragstart', (e) => e.preventDefault());

    grid.addEventListener('scroll', updateArrows, { passive: true });
    window.addEventListener('resize', updateArrows);
    updateArrows();
    return updateArrows;
  };
  let refreshRoomArrows = () => {};

  /* ---------- Feature 卡片 ---------- */
  const renderFeatures = () => {
    const grid = document.getElementById('featureGrid');
    const shorten = (text) => {
      const max = C.lang === 'en' ? 70 : 34;
      return text.length > max ? `${text.slice(0, max).trim()}…` : text;
    };
    grid.innerHTML = knowledge.categories.map((c, i) => `
      <li class="reveal" style="--delay:${i * 0.08}s">
        <a class="feature-card sketch-card is-pressable" href="./knowledge.html?tab=${encodeURIComponent(c.id)}">
          <div class="feature-card__art">${catSVG(CATEGORY_LOOK[c.id] || {})}</div>
          <span class="feature-card__en">${escapeHTML(c.short)}</span>
          <h3>${escapeHTML(L(c, 'name'))}</h3>
          <p>${escapeHTML(shorten(L(c, 'intro')))}</p>
          <span class="feature-card__more" aria-hidden="true">${t('feature.more')}</span>
        </a>
      </li>`).join('');
    observeReveal(grid);
  };

  /* ---------- 搜尋 ---------- */
  const form = document.getElementById('searchForm');
  const input = document.getElementById('searchInput');
  const clearBtn = document.getElementById('searchClear');
  const panel = document.getElementById('searchPanel');
  const list = document.getElementById('searchResults');
  const status = document.getElementById('searchStatus');

  let index = [];
  let results = [];
  let activeIndex = -1;

  // 把兩種資料整理成同一種格式；中英文的文字都放進去，用哪種語言都搜得到
  const buildIndex = () => {
    const catName = (id) => L(knowledge.categories.find((c) => c.id === id), 'name');
    index = [
      ...breeds.map((b) => ({
        type: 'breed',
        raw: b,
        title: L(b, 'name'),
        meta: C.lang === 'en' ? b.name_zh : b.name_en,
        url: getBreedUrl(b),
        haystack: [b.name_zh, b.name_en, b.origin, b.origin_en, b.size, b.size_en, b.coat, b.coat_en, b.summary, b.summary_en]
          .join(' ').toLowerCase(),
      })),
      ...knowledge.items.map((k) => ({
        type: 'knowledge',
        raw: k,
        title: L(k, 'question'),
        meta: catName(k.category),
        url: `./knowledge.html?tab=${encodeURIComponent(k.category)}&card=${encodeURIComponent(k.id)}`,
        haystack: [k.question, k.question_en, k.answer, k.answer_en, k.detail, k.detail_en, catName(k.category)]
          .join(' ').toLowerCase(),
      })),
    ];
  };

  // 把關鍵字用 <mark> 標出來
  const mark = (text, q) => {
    const safe = escapeHTML(text);
    if (!q) return safe;
    const re = new RegExp(`(${escapeHTML(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig');
    return safe.replace(re, '<mark>$1</mark>');
  };

  const search = (raw) => {
    const value = raw.trim();
    const tagMatch = value.match(/^#(\w+)$/i);
    const rule = tagMatch && TAG_RULES[tagMatch[1].toLowerCase()];

    if (rule) {
      // 標籤模式：#size → 列出所有品種並顯示體型
      const items = index.filter((it) => it.type === rule.type && (!rule.category || it.raw.category === rule.category));
      return {
        keyword: '',
        items: items.map((it) => (rule.field
          ? { ...it, meta: `${t(`field.${rule.field}`)}: ${L(it.raw, rule.field)}` }
          : it)),
      };
    }
    const q = value.replace(/^#/, '').toLowerCase();
    if (!q) return { keyword: '', items: [] };
    return { keyword: q, items: index.filter((it) => it.haystack.includes(q)) };
  };

  const openPanel = (open) => {
    panel.hidden = !open;
    input.setAttribute('aria-expanded', String(open));
  };

  const setActive = (i) => {
    const options = list.querySelectorAll('[role="option"]');
    if (!options.length) return;
    activeIndex = (i + options.length) % options.length;
    options.forEach((opt, n) => {
      const on = n === activeIndex;
      opt.classList.toggle('is-active', on);
      opt.setAttribute('aria-selected', String(on));
    });
    const active = options[activeIndex];
    input.setAttribute('aria-activedescendant', active.id);
    active.scrollIntoView({ block: 'nearest' });
  };

  const render = () => {
    const value = input.value;
    clearBtn.hidden = !value;

    if (!value.trim() || !index.length) {
      openPanel(false);
      return;
    }

    const { keyword, items } = search(value);
    results = items;
    activeIndex = -1;
    input.removeAttribute('aria-activedescendant');

    if (!items.length) {
      // 找不到：給使用者下一步的建議
      list.innerHTML = '';
      const try3 = t('search.try3');
      status.innerHTML = `${escapeHTML(t('search.none', { q: value.trim() }))}
        <button type="button" data-try="#breed">#breed</button>
        <button type="button" data-try="#eye">#eye</button>
        <button type="button" data-try="${escapeHTML(try3)}">${escapeHTML(try3)}</button>`;
      openPanel(true);
      return;
    }

    const shown = items.slice(0, MAX_RESULTS);
    status.textContent = items.length > MAX_RESULTS
      ? t('search.countMore', { n: items.length, max: MAX_RESULTS })
      : t('search.count', { n: items.length });

    let html = '';
    let lastType = '';
    shown.forEach((it, i) => {
      if (it.type !== lastType) {
        html += `<li class="search__group" role="presentation">${t(it.type === 'breed' ? 'search.groupBreed' : 'search.groupKnowledge')}</li>`;
        lastType = it.type;
      }
      const art = it.type === 'breed'
        ? catSVG(it.raw.look || {})
        : `<span class="search__result-icon">${icon.book}</span>`;
      html += `
        <li class="search__result" id="result-${i}" role="option" aria-selected="false">
          <a href="${it.url}" tabindex="-1">
            ${art}
            <span class="search__result-text">
              <span class="search__result-title">${mark(it.title, keyword)}</span>
              <span class="search__result-meta">${mark(it.meta || '', keyword)}</span>
            </span>
          </a>
        </li>`;
    });
    list.innerHTML = html;
    openPanel(true);
  };

  const runQuery = (value) => {
    input.value = value;
    render();
    input.focus();
  };

  const initSearch = () => {
    let timer;
    input.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(render, 120);
    });
    input.addEventListener('focus', () => { if (input.value.trim()) render(); });

    // 鍵盤操作：↑↓ 選擇、Enter 前往、Esc 關閉
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (panel.hidden) render(); setActive(activeIndex + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(activeIndex - 1); }
      else if (e.key === 'Escape') {
        if (!panel.hidden) { e.preventDefault(); openPanel(false); }
        else if (input.value) { input.value = ''; render(); }
      }
    });

    // 送出：前往目前選取（或第一筆）的結果
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      clearTimeout(timer);
      render();
      const target = results[activeIndex >= 0 ? activeIndex : 0];
      if (target && input.value.trim()) {
        window.location.href = target.url;
      } else if (!input.value.trim()) {
        input.focus();
        C.toast(t('search.empty'));
      }
    });

    clearBtn.addEventListener('click', () => runQuery(''));
    status.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-try]');
      if (btn) runQuery(btn.dataset.try);
    });
    document.addEventListener('click', (e) => {
      if (!form.contains(e.target) && !e.target.closest('.suggest')) openPanel(false);
    });
  };

  /* =====================================================
     建議搜尋標籤 → 勾選篩選選單（參考 Purina 的篩選方式）
     - 品種標籤：#breed 原產地、#size 體型、#coat 毛長、#energy 活力、#shedding 掉毛量
       同一個選單內可複選（符合其中一個就算），不同選單之間要同時符合
     - 冷知識標籤：展開後列出該主題的題目，點了直接跳到那張卡片
     ===================================================== */
  const LEVEL = { 低: 'low', 中: 'medium', 高: 'high' };
  const SHED = { 少: 'low', 中: 'medium', 多: 'high' };
  const SIZE = { 小型: ['small'], 中型: ['medium'], 中大型: ['medium', 'large'], 大型: ['large'] };
  const COAT = { 短毛: 'short', 長毛: 'long', 無毛: 'hairless' };

  // 每個篩選選單的設定：get(b) 回傳這隻貓符合的選項 key
  const FILTERS = [
    { key: 'breed', title: 'filter.breed', get: (b) => [b.origin], options: () => [...new Set(breeds.map((b) => b.origin))].map((o) => ({ value: o, label: L(breeds.find((b) => b.origin === o), 'origin') })) },
    { key: 'size', title: 'filter.size', get: (b) => SIZE[b.size] || [], options: () => ['small', 'medium', 'large'].map((v) => ({ value: v, label: t(`opt.size.${v}`) })) },
    { key: 'coat', title: 'filter.coat', get: (b) => b.coat.split('／').map((c) => COAT[c]).filter(Boolean), options: () => ['short', 'long', 'hairless'].map((v) => ({ value: v, label: t(`opt.coat.${v}`) })) },
    { key: 'energy', title: 'filter.energy', get: (b) => [LEVEL[b.energy]], options: () => ['low', 'medium', 'high'].map((v) => ({ value: v, label: t(`opt.level.${v}`) })) },
    { key: 'shedding', title: 'filter.shedding', get: (b) => [SHED[b.shedding]], options: () => ['low', 'medium', 'high'].map((v) => ({ value: v, label: t(`opt.shed.${v}`) })) },
  ];
  const KNOWLEDGE_TAGS = [
    { key: 'color', category: 'coat_color' },
    { key: 'fur', category: 'fur_pattern' },
    { key: 'eye', category: 'eye_features' },
    { key: 'body', category: 'body_shape' },
  ];

  const selected = Object.fromEntries(FILTERS.map((f) => [f.key, new Set()]));
  const chevron = '<svg class="filter__chevron" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9.5 6 6 6-6"/></svg>';

  const matchesFilters = (b) => FILTERS.every((f) => {
    const set = selected[f.key];
    return !set.size || f.get(b).some((v) => set.has(v));
  });

  // 產生品種的勾選選單
  const renderBreedFilters = () => {
    document.getElementById('filterBreed').innerHTML = FILTERS.map((f) => {
      const count = selected[f.key].size;
      const options = f.options().map((o) => {
        const n = breeds.filter((b) => f.get(b).includes(o.value)).length;
        return `
          <li><label class="filter__option">
            <input type="checkbox" data-filter="${f.key}" value="${escapeHTML(o.value)}" ${selected[f.key].has(o.value) ? 'checked' : ''}>
            <span class="filter__box" aria-hidden="true"></span>
            <span class="filter__label">${escapeHTML(o.label)}</span>
            <span class="filter__n">${n}</span>
          </label></li>`;
      }).join('');
      return `
        <li class="filter" data-key="${f.key}">
          <button class="tag filter__toggle${count ? ' is-selected' : ''}" type="button" aria-expanded="false" aria-controls="menu-${f.key}">
            ${t(`tag.${f.key}`)}${count ? `<span class="filter__count">${count}</span>` : ''}${chevron}
          </button>
          <div class="filter__menu" id="menu-${f.key}" role="group" aria-label="${escapeHTML(t(f.title))}">
            <p class="filter__title">${t(f.title)} <span>${t('filter.menuHint')}</span></p>
            <ul class="filter__options">${options}</ul>
          </div>
        </li>`;
    }).join('');
  };

  // 產生冷知識的題目選單
  const renderKnowledgeFilters = () => {
    document.getElementById('filterKnowledge').innerHTML = KNOWLEDGE_TAGS.map(({ key, category }) => {
      const cat = knowledge.categories.find((c) => c.id === category);
      const links = knowledge.items.filter((it) => it.category === category).map((it) => `
        <li><a class="filter__link" href="./knowledge.html?tab=${category}&card=${encodeURIComponent(it.id)}">${escapeHTML(L(it, 'question'))}</a></li>`).join('');
      return `
        <li class="filter" data-key="${key}">
          <button class="tag filter__toggle" type="button" aria-expanded="false" aria-controls="menu-${key}">${t(`tag.${key}`)}${chevron}</button>
          <div class="filter__menu filter__menu--wide" id="menu-${key}" role="group" aria-label="${escapeHTML(L(cat, 'name'))}">
            <p class="filter__title">${escapeHTML(L(cat, 'name'))}</p>
            <ul class="filter__links">${links}</ul>
            <a class="filter__all" href="./knowledge.html?tab=${category}">${t('filter.seeAll')}</a>
          </div>
        </li>`;
    }).join('');
  };

  // 篩選結果：已選條件的小標籤（可個別取消）＋ 符合的品種清單
  const renderFilterResults = () => {
    const box = document.getElementById('filterSummary');
    const chips = FILTERS.flatMap((f) => [...selected[f.key]].map((v) => {
      const opt = f.options().find((o) => o.value === v);
      return `<button class="filter-chip" type="button" data-remove="${f.key}" data-value="${escapeHTML(v)}">${escapeHTML(t(f.title))}：${escapeHTML(opt ? opt.label : v)} <span aria-hidden="true">✕</span></button>`;
    }));
    if (!chips.length) { box.hidden = true; box.innerHTML = ''; return; }

    const list = breeds.filter(matchesFilters);
    box.hidden = false;
    box.innerHTML = `
      <span class="filter-summary__head">${t('filter.active')}</span> ${chips.join('')}
      <button class="filter-summary__clear" type="button" data-clear>${t('filter.clear')}</button>
      <span class="filter-summary__status" aria-live="polite">${list.length ? t('filter.result', { n: list.length }) : t('filter.none')}</span>
      ${list.length ? `<span class="filter-results">${list.map((b) => `
        <a class="mini-cat" href="${getBreedUrl(b)}">${catSVG(b.look || {})}<span>${escapeHTML(L(b, 'name'))}</span></a>`).join('')}</span>` : ''}`;
  };

  // 打開 / 關閉選單（點擊或鍵盤用；滑鼠移上去由 CSS :hover 負責）
  const closeAllFilters = (except) => {
    document.querySelectorAll('.filter.is-open').forEach((el) => {
      if (el === except) return;
      el.classList.remove('is-open');
      el.querySelector('.filter__toggle').setAttribute('aria-expanded', 'false');
    });
  };
  const setFilterOpen = (item, open) => {
    closeAllFilters(item);
    item.classList.toggle('is-open', open);
    item.querySelector('.filter__toggle').setAttribute('aria-expanded', String(open));
    // 選單如果超出螢幕右邊，就改成靠右對齊
    const menu = item.querySelector('.filter__menu');
    menu.classList.remove('is-right');
    if (open && menu.getBoundingClientRect().right > window.innerWidth - 8) menu.classList.add('is-right');
  };

  const initFilters = () => {
    const suggest = document.querySelector('.suggest');

    suggest.addEventListener('click', (e) => {
      const toggle = e.target.closest('.filter__toggle');
      if (toggle) {
        const item = toggle.closest('.filter');
        setFilterOpen(item, !item.classList.contains('is-open'));
        return;
      }
      const chip = e.target.closest('[data-remove]');
      if (chip) {
        selected[chip.dataset.remove].delete(chip.dataset.value);
        renderBreedFilters();
        renderFilterResults();
        return;
      }
      if (e.target.closest('[data-clear]')) {
        Object.values(selected).forEach((set) => set.clear());
        renderBreedFilters();
        renderFilterResults();
      }
    });

    // 勾選 / 取消勾選
    suggest.addEventListener('change', (e) => {
      const box = e.target.closest('input[data-filter]');
      if (!box) return;
      const set = selected[box.dataset.filter];
      if (box.checked) set.add(box.value); else set.delete(box.value);
      // 只更新按鈕上的數字，不重畫選單（避免勾選時選單閃一下）
      const toggle = box.closest('.filter').querySelector('.filter__toggle');
      toggle.classList.toggle('is-selected', set.size > 0);
      toggle.querySelector('.filter__count')?.remove();
      if (set.size) toggle.insertAdjacentHTML('beforeend', `<span class="filter__count">${set.size}</span>`);
      toggle.append(toggle.querySelector('.filter__chevron'));
      renderFilterResults();
    });

    // 滑鼠移開時，收起用點擊打開的選單
    suggest.addEventListener('mouseleave', () => closeAllFilters());
    // 用 Tab 鍵離開某個選單時自動收起
    suggest.addEventListener('focusout', (e) => {
      const item = e.target.closest('.filter');
      if (item && !item.contains(e.relatedTarget)) {
        item.classList.remove('is-open');
        item.querySelector('.filter__toggle').setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('click', (e) => { if (!e.target.closest('.filter')) closeAllFilters(); });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const open = document.querySelector('.filter.is-open, .filter:focus-within');
      if (open) {
        closeAllFilters();
        open.querySelector('.filter__toggle').focus();
      }
    });
  };

  /* ---------- 全部畫一次（第一次載入或切換語言時） ---------- */
  const renderAll = () => {
    C.renderSceneCats(document.getElementById('heroScene'), breeds); // 主視覺房間裡的貓
    renderRoom();
    refreshRoomArrows();
    renderFeatures();
    renderBreedFilters();
    renderKnowledgeFilters();
    renderFilterResults();
    buildIndex();
    if (!panel.hidden) render();
  };

  const showLoadError = (err) => {
    console.error(err);
    const msg = C.loadErrorText();
    document.getElementById('roomGrid').innerHTML = `<li class="room__state">${msg}</li>`;
    document.getElementById('featureGrid').innerHTML = `<li class="room__state">${msg}</li>`;
    C.toast(msg, 'error', 5000);
  };

  const init = () => {
    document.getElementById('roomTitle').innerHTML = t('room.title', { n: 13 });
    document.getElementById('roomGrid').innerHTML = `<li class="room__state">${t('room.loading')}</li>`;
    initSearch();

    Promise.all([loadJSON('./data/breeds.json'), loadJSON('./data/knowledge.json')])
      .then(([breedData, knowledgeData]) => {
        breeds = breedData.breeds || breedData;
        knowledge = knowledgeData;
        renderAll();
        refreshRoomArrows = initRoomCarousel();
        initFilters();
        document.addEventListener('catpedia:langchange', renderAll);
      })
      .catch(showLoadError);
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
