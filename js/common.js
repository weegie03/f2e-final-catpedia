/* =========================================================
   common.js — 全站共用功能
   1. 中英文切換（字典在 js/i18n.js）
   2. 插入導覽列與頁尾（全站同一份）
   3. 手機漢堡選單開關
   4. 載入動畫（Loading… 上面有小黑貓跳來跳去）
   5. 頁尾吸貓金句輪播、數字動畫、回到頂端
   6. 貓掌點擊留下爪痕（每次形狀都不一樣）
   7. 玻璃筆引導線（往下滑拉長、滑過去縮回）
   8. 共用小工具：toast 提示、讀取 JSON、畫貓咪 SVG
   ※ 頁面需要：<div id="site-header"></div>、<div id="site-footer"></div>、
     <div class="loader" id="loader"></div>，<body data-page="index | breeds | knowledge | about | signin">
     並且在 common.js 之前載入 js/i18n.js
   ========================================================= */

const Catpedia = (() => {
  'use strict';

  /* =====================================================
     小工具
     ===================================================== */

  // 避免把使用者輸入直接塞進 HTML（防止 XSS）
  const escapeHTML = (str = '') =>
    String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 安全的 localStorage / sessionStorage（無痕模式可能會丟錯）
  const makeStore = (type) => ({
    get(key, fallback = null) {
      try { const v = window[type].getItem(key); return v === null ? fallback : JSON.parse(v); }
      catch { return fallback; }
    },
    set(key, value) { try { window[type].setItem(key, JSON.stringify(value)); } catch { /* 忽略 */ } },
    remove(key) { try { window[type].removeItem(key); } catch { /* 忽略 */ } },
  });
  const store = makeStore('localStorage');
  const session = makeStore('sessionStorage');

  // 讀取 JSON（同一個檔案只抓一次）
  const jsonCache = {};
  const loadJSON = (url) => {
    if (!jsonCache[url]) {
      jsonCache[url] = fetch(url).then((res) => {
        if (!res.ok) throw new Error(`讀取 ${url} 失敗（${res.status}）`);
        return res.json();
      });
      jsonCache[url].catch(() => delete jsonCache[url]);
    }
    return jsonCache[url];
  };

  /* =====================================================
     1. 中英文切換
     ===================================================== */
  const DICT = window.CATPEDIA_I18N || { zh: {}, en: {} };
  let lang = store.get('catpedia-lang') === 'en' ? 'en' : 'zh';

  // 取得翻譯文字，{n} 這類變數會被替換
  const t = (key, vars = {}) => {
    const value = DICT[lang][key] ?? DICT.zh[key] ?? key;
    if (typeof value !== 'string') return value;
    return value.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`));
  };

  // 取資料裡對應語言的欄位：L(breed, 'summary') → 英文版讀 summary_en
  const L = (obj, base) => {
    if (!obj) return '';
    if (lang === 'en') return obj[`${base}_en`] ?? obj[base] ?? obj[`${base}_zh`] ?? '';
    return obj[base] ?? obj[`${base}_zh`] ?? '';
  };

  // 套用翻譯到畫面上所有有 data-i18n 的元素
  const applyI18n = (root = document) => {
    root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    root.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
    root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
      el.dataset.i18nAttr.split('|').forEach((pair) => {
        const [attr, key] = pair.split(':');
        el.setAttribute(attr.trim(), t(key.trim()));
      });
    });
  };

  const setLang = (next) => {
    lang = next === 'en' ? 'en' : 'zh';
    store.set('catpedia-lang', lang);
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-Hant-TW';
    document.documentElement.dataset.lang = lang;
    applyI18n();
    updateNavUser();
    restartQuotes();
    // 通知各頁面的 JS 重新渲染動態內容
    document.dispatchEvent(new CustomEvent('catpedia:langchange', { detail: { lang } }));
  };

  /* =====================================================
     圖示（線條手繪風）
     ===================================================== */
  const icon = {
    paw: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 10.5c-2.3 0-4.2 1.8-4.2 4 0 1.8 1.4 3.5 4.2 3.5s4.2-1.7 4.2-3.5c0-2.2-1.9-4-4.2-4z"/><ellipse cx="6.5" cy="10" rx="1.6" ry="2.2" transform="rotate(-15 6.5 10)"/><ellipse cx="10" cy="7" rx="1.6" ry="2.2" transform="rotate(-5 10 7)"/><ellipse cx="14" cy="7" rx="1.6" ry="2.2" transform="rotate(5 14 7)"/><ellipse cx="17.5" cy="10" rx="1.6" ry="2.2" transform="rotate(15 17.5 10)"/></svg>',
    // Logo 與 favicon 一致，都用肉球
    logo: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 10.5c-2.3 0-4.2 1.8-4.2 4 0 1.8 1.4 3.5 4.2 3.5s4.2-1.7 4.2-3.5c0-2.2-1.9-4-4.2-4z"/><ellipse cx="6.5" cy="10" rx="1.6" ry="2.2" transform="rotate(-15 6.5 10)"/><ellipse cx="10" cy="7" rx="1.6" ry="2.2" transform="rotate(-5 10 7)"/><ellipse cx="14" cy="7" rx="1.6" ry="2.2" transform="rotate(5 14 7)"/><ellipse cx="17.5" cy="10" rx="1.6" ry="2.2" transform="rotate(15 17.5 10)"/></svg>',
    home: '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15.5 16 5l12 10.5"/><path d="M7.5 13v13.5h17V13"/><path d="M13 26.5v-7h6v7"/></svg>',
    // 品種：只有貓頭外框線，不畫臉
    cat: '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 13 6 4l6 4.5q4-1 8 0L26 4l-1 9q3 5 0 10-4 5-9 5t-9-5q-3-5 0-10Z"/></svg>',
    book: '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8.5Q11 5 4 6v18q7-1 12 2.5Q21 23 28 24V6q-7-1-12 2.5Z"/><path d="M16 8.5v18"/></svg>',
    info: '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="16" r="12"/><path d="M16 14.5V23"/><circle cx="16" cy="10" r="1.2" fill="currentColor"/></svg>',
    user: '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="11" r="5.5"/><path d="M5.5 27.5q1.5-9 10.5-9t10.5 9"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5q8-1 15 0M14 7l5 5.5-5 5"/></svg>',
  };

  /* ---------- 畫一隻坐著的貓 ---------- */
  const catSVG = ({ color = 'var(--accent-primary)', pattern = null, ears = null, fluffy = false, eye = 'var(--text-primary)' } = {}) => {
    const stroke = 'var(--text-primary)';
    const earL = ears === 'fold' ? 'M33 32 Q30 22 40 24' : ears === 'curl' ? 'M33 34 L30 14 Q36 10 40 18 L43 25' : 'M33 34 L29 12 L44 24';
    const earR = ears === 'fold' ? 'M67 32 Q70 22 60 24' : ears === 'curl' ? 'M67 34 L70 14 Q64 10 60 18 L57 25' : 'M67 34 L71 12 L56 24';
    const fur = fluffy ? '<path d="M27 62 l-5 3 4 2 M73 62 l5 3 -4 2 M30 92 l-4 4 M70 92 l4 4" fill="none"/>' : '';
    let marks = '';
    if (pattern === 'tabby') {
      marks = '<path d="M44 26 l2 6 M50 24 v7 M56 26 l-2 6 M36 66 q6 2 10 0 M54 66 q6 2 10 0 M38 78 q5 2 9 0 M53 78 q5 2 9 0" fill="none"/>';
    } else if (pattern === 'point') {
      marks = '<ellipse cx="50" cy="44" rx="10" ry="8" fill="var(--text-primary)" opacity=".55" stroke="none"/>';
    } else if (pattern === 'bicolor') {
      marks = '<path d="M42 56 Q50 50 58 56 L60 94 L40 94 Z" fill="var(--surface-paper)" stroke="none"/>';
    }
    return `<svg viewBox="0 0 100 100" aria-hidden="true" class="cat-svg">
      <g stroke="${stroke}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="${color}">
        <path class="cat-svg__tail" d="M70 88 Q92 88 88 66 Q86 58 80 60" fill="none" stroke-width="6" stroke="${stroke}"/>
        <path class="cat-svg__tail" d="M70 88 Q92 88 88 66 Q86 58 80 60" fill="none" stroke-width="3" stroke="${color}"/>
        <path d="M34 54 Q22 70 28 94 L72 94 Q78 70 66 54 Z"/>
        <path d="${earL}"/><path d="${earR}"/>
        <ellipse cx="50" cy="40" rx="20" ry="17"/>
        ${marks}
        <g stroke="${stroke}" fill="none" stroke-width="2">${fur}</g>
        <ellipse class="cat-svg__eye" cx="42" cy="39" rx="2.6" ry="3.4" fill="${eye}" stroke="none"/>
        <ellipse class="cat-svg__eye" cx="58" cy="39" rx="2.6" ry="3.4" fill="${eye}" stroke="none"/>
        <path d="M47.5 46 L50 48.5 L52.5 46" fill="none" stroke-width="2"/>
        <path d="M24 44 l10 1 M24 49 l10 -1 M76 44 l-10 1 M76 49 l-10 -1" fill="none" stroke-width="1.6"/>
        <path d="M42 94 v-8 M58 94 v-8" fill="none" stroke-width="2"/>
      </g>
    </svg>`;
  };

  // 跳躍中的小黑貓（載入動畫用，面向右邊）
  const leapingCatSVG = `<svg viewBox="0 0 120 72" aria-hidden="true" class="leap-cat">
    <g fill="var(--text-primary)" stroke="var(--text-primary)" stroke-linecap="round" stroke-linejoin="round">
      <path d="M26 36 Q8 30 12 10" fill="none" stroke-width="6"/>
      <path d="M32 44 L10 58" fill="none" stroke-width="7"/>
      <path d="M44 48 L30 64" fill="none" stroke-width="6"/>
      <ellipse cx="56" cy="38" rx="32" ry="13" stroke-width="2"/>
      <path d="M78 46 L102 58" fill="none" stroke-width="7"/>
      <path d="M72 48 L92 64" fill="none" stroke-width="6"/>
      <circle cx="92" cy="28" r="14" stroke-width="2"/>
      <path d="M82 20 L83 4 L93 15Z" stroke-width="2"/>
      <path d="M96 15 L106 5 L105 22Z" stroke-width="2"/>
    </g>
    <ellipse cx="98" cy="26" rx="2.6" ry="3.2" fill="var(--bg-main)"/>
    <path d="M104 33 l10 -1 M104 36 l9 2" stroke="var(--text-primary)" stroke-width="1.4" stroke-linecap="round"/>
  </svg>`;

  /* =====================================================
     2. 導覽列
     ===================================================== */
  const NAV_ITEMS = [
    { page: 'index', href: './index.html', key: 'nav.home', icon: icon.home },
    { page: 'breeds', href: './breeds.html', key: 'nav.breeds', icon: icon.cat },
    { page: 'knowledge', href: './knowledge.html', key: 'nav.knowledge', icon: icon.book },
    { page: 'about', href: './about.html', key: 'nav.about', icon: icon.info },
    { page: 'signin', href: './signin.html', key: 'nav.signin', icon: icon.user },
  ];

  const renderHeader = () => {
    const slot = document.getElementById('site-header');
    if (!slot) return;
    const current = document.body.dataset.page;

    const links = NAV_ITEMS.map((item) => `
      <li><a class="nav-link" href="${item.href}" ${item.page === current ? 'aria-current="page"' : ''} ${item.page === 'signin' ? 'data-nav-user' : ''}>
        ${item.icon}<span class="nav-label" data-i18n="${item.key}">${t(item.key)}</span></a></li>`).join('');

    slot.outerHTML = `
      <a class="skip-link" href="#main" data-i18n="skip">${t('skip')}</a>
      <header class="site-header" id="siteHeader">
        <div class="nav-wrap">
          <a class="logo" href="./index.html" data-i18n-attr="aria-label:logo.aria">${icon.logo}<span>にゃにこれ</span></a>
          <nav class="site-nav" id="siteNav" data-i18n-attr="aria-label:nav.label"><ul>${links}</ul></nav>
          <div class="nav-tools">
            <button class="lang-toggle" id="langToggle" type="button" data-i18n-attr="aria-label:lang.aria">
              <span data-lang-option="zh">中</span><span data-lang-option="en">EN</span>
            </button>
            <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="siteNav">
              <span class="bar"></span><span class="bar"></span><span class="bar"></span>
              <span class="sr-only" data-i18n="menu.open">${t('menu.open')}</span>
            </button>
          </div>
        </div>
      </header>`;
  };

  // 已登入時，「登入」改成顯示會員名稱
  const updateNavUser = () => {
    const label = document.querySelector('[data-nav-user] .nav-label');
    if (!label) return;
    const user = store.get('catpedia-user');
    if (user) {
      label.removeAttribute('data-i18n');
      label.textContent = user.name || 'Member';
    } else {
      label.setAttribute('data-i18n', 'nav.signin');
      label.textContent = t('nav.signin');
    }
  };

  const initLangToggle = () => {
    document.getElementById('langToggle')?.addEventListener('click', () => {
      setLang(lang === 'zh' ? 'en' : 'zh');
    });
  };

  // 手機漢堡選單：點按鈕開關、點外面或按 Esc 關閉
  const initNavToggle = () => {
    const btn = document.querySelector('.nav-toggle');
    const nav = document.getElementById('siteNav');
    if (!btn || !nav) return;
    const label = btn.querySelector('.sr-only');

    const setOpen = (open) => {
      btn.setAttribute('aria-expanded', String(open));
      label.dataset.i18n = open ? 'menu.close' : 'menu.open';
      label.textContent = t(label.dataset.i18n);
      nav.classList.toggle('is-open', open);
    };

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      setOpen(btn.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('click', (e) => { if (!nav.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); btn.focus(); }
    });
    window.matchMedia('(min-width: 768px)').addEventListener('change', () => setOpen(false));
  };

  /* =====================================================
     5. 頁尾
     ===================================================== */
  const renderFooter = () => {
    const slot = document.getElementById('site-footer');
    if (!slot) return;

    slot.outerHTML = `
      <footer class="site-footer">
        <div class="container">
          <figure class="quote-box" data-i18n-attr="aria-label:footer.quoteLabel">
            <span class="quote-box__paw">${icon.paw}</span>
            <blockquote class="quote-box__text" id="quoteText" aria-live="polite"></blockquote>
          </figure>
        </div>
        <div class="container footer-main">
          <div class="footer-brand">
            <p class="footer-title">にゃにこれ · Catpedia</p>
            <p class="footer-counter">
              <span data-i18n="footer.counterPre">${t('footer.counterPre')}</span>
              <strong data-counter data-target="13">0</strong>
              <span data-i18n="footer.counterPost">${t('footer.counterPost')}</span>
            </p>
          </div>
          <nav data-i18n-attr="aria-label:footer.linksLabel">
            <p class="footer-title" data-i18n="footer.links">${t('footer.links')}</p>
            <ul class="footer-links">
              ${NAV_ITEMS.map((n) => `<li><a href="${n.href}" data-i18n="${n.key}">${t(n.key)}</a></li>`).join('')}
            </ul>
          </nav>
          <div>
            <p class="footer-title" data-i18n="footer.team">${t('footer.team')}</p>
            <ul class="footer-links">
              <li data-i18n="footer.teamA">${t('footer.teamA')}</li>
              <li data-i18n="footer.teamB">${t('footer.teamB')}</li>
            </ul>
          </div>
        </div>
        <p class="footer-bottom" data-i18n="footer.copy">${t('footer.copy')}</p>
      </footer>
      <button class="back-to-top" type="button" data-i18n-attr="aria-label:backToTop">${icon.paw}</button>`;
  };

  // 吸貓金句：每 10 秒淡出、隨機換一句（不和上一句重複）、再淡入（沿用期中作品的效果）
  let quoteTimer = null;
  let quoteIndex = -1;
  const showQuote = (animate = true) => {
    const el = document.getElementById('quoteText');
    if (!el) return;
    const quotes = t('quotes');
    let next;
    do { next = Math.floor(Math.random() * quotes.length); } while (next === quoteIndex && quotes.length > 1);
    quoteIndex = next;
    if (!animate || reduceMotion()) { el.textContent = quotes[quoteIndex]; return; }
    el.classList.add('is-fading');
    setTimeout(() => {
      el.textContent = quotes[quoteIndex];
      el.classList.remove('is-fading');
    }, 500);
  };
  const restartQuotes = () => {
    clearInterval(quoteTimer);
    if (!document.getElementById('quoteText')) return;
    showQuote(false);
    quoteTimer = setInterval(showQuote, 10000);
  };

  // 捲動時要執行的工作清單（由 initScrollUI 的唯一 scroll 監聽統一呼叫）
  const onScrollTasks = new Set();

  // 頁尾數字：整個數字滑進畫面、而且載入動畫結束後，才慢慢從 0 數到品種總數
  const COUNT_MS = 2600;
  const initCounter = () => {
    const el = document.querySelector('[data-counter]');
    if (!el) return;
    loadJSON('./data/breeds.json')
      .then((data) => { el.dataset.target = (data.breeds || data).length; })
      .catch(() => {});

    const run = () => {
      const target = Number(el.dataset.target) || 0;
      if (reduceMotion()) { el.textContent = target; return; }
      const start = performance.now();
      let last = -1;
      const tick = (now) => {
        const p = Math.min((now - start) / COUNT_MS, 1);
        // 先快後慢，最後幾個數字一個一個跳
        const value = Math.round(target * (1 - Math.pow(1 - p, 4)));
        if (value !== last) { el.textContent = value; last = value; }
        if (p < 1) requestAnimationFrame(tick);
        else el.classList.add('is-done');
      };
      requestAnimationFrame(tick);
    };

    // 每次捲動檢查：整個數字都在畫面內（且離底部有一點距離）才開始數
    const start = () => {
      const check = () => {
        const r = el.getBoundingClientRect();
        if (r.top >= 0 && r.bottom <= window.innerHeight - 40) {
          onScrollTasks.delete(check);
          run();
        }
      };
      onScrollTasks.add(check);
      check();
    };
    if (loaderDone) start();
    else document.addEventListener('catpedia:loaded', start, { once: true });
  };

  /* ---------- 平滑捲動（自己用 JS 做，不受瀏覽器或系統設定影響，一定會「滑」過去） ---------- */
  let scrollAnim = null;
  const smoothScrollTo = (targetY, onDone) => {
    cancelAnimationFrame(scrollAnim);
    const startY = window.scrollY;
    const maxY = document.documentElement.scrollHeight - window.innerHeight;
    const endY = Math.max(0, Math.min(targetY, maxY));
    const distance = endY - startY;
    // 距離越遠時間稍微越長，但最多 1.1 秒
    const duration = Math.min(1100, 450 + Math.abs(distance) * 0.25);
    const startTime = performance.now();
    const ease = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2); // easeInOutCubic
    const step = (now) => {
      const p = Math.min((now - startTime) / duration, 1);
      window.scrollTo({ top: startY + distance * ease(p), behavior: 'instant' });
      if (p < 1) scrollAnim = requestAnimationFrame(step);
      else onDone?.();
    };
    scrollAnim = requestAnimationFrame(step);
    // 使用者自己滾動滑鼠時，立刻停止自動捲動
    const stop = () => { cancelAnimationFrame(scrollAnim); window.removeEventListener('wheel', stop); window.removeEventListener('touchstart', stop); };
    window.addEventListener('wheel', stop, { passive: true, once: true });
    window.addEventListener('touchstart', stop, { passive: true, once: true });
  };

  // 捲到某個元素（扣掉浮動導覽列的高度），結束後把焦點移過去方便鍵盤使用者
  const scrollToElement = (el) => {
    const offset = (document.getElementById('siteHeader')?.offsetHeight || 0) + 32;
    const y = el.getBoundingClientRect().top + window.scrollY - offset;
    smoothScrollTo(y, () => {
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
      el.focus({ preventScroll: true });
    });
  };

  // 同一頁的 #錨點連結（例如 See more、跳到主要內容）都改用平滑捲動
  const initAnchorLinks = () => {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href*="#"]');
      if (!link || e.defaultPrevented) return;
      const url = new URL(link.href, location.href);
      if (url.pathname !== location.pathname || !url.hash) return;
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;
      e.preventDefault();
      history.pushState(null, '', url.hash);
      scrollToElement(target);
    });
  };

  // 回到頂端按鈕 + 導覽列捲動後的樣式
  // 全站只有這一個 scroll 監聽，其他需要跟著捲動更新的功能（計數、引導線）都加到 onScrollTasks
  const initScrollUI = () => {
    const btn = document.querySelector('.back-to-top');
    const header = document.getElementById('siteHeader');
    const onScroll = () => {
      const y = window.scrollY;
      btn?.classList.toggle('is-visible', y > 500);
      header?.classList.toggle('is-scrolled', y > 8);
      onScrollTasks.forEach((task) => task());
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
    btn?.addEventListener('click', () => {
      smoothScrollTo(0, () => document.querySelector('.logo')?.focus({ preventScroll: true }));
    });
  };

  /* =====================================================
     4. 載入動畫
     只有「第一次開網站」（這個分頁第一次進站）播放 5 秒：Loading… 上方小黑貓來回跳
     站內切換頁面不再顯示載入畫面；也可以按「跳過」或 Esc 提早結束
     ===================================================== */
  const INTRO_MS = 5000;
  let loaderDone = false;

  const initLoader = () => {
    const loader = document.getElementById('loader');
    const finish = () => {
      loaderDone = true;
      document.dispatchEvent(new CustomEvent('catpedia:loaded'));
    };
    if (!loader) { finish(); return; }

    const isIntro = !session.get('catpedia-intro-played') && !reduceMotion();
    if (!isIntro) {
      // 不是第一次：直接拿掉載入畫面
      loader.remove();
      finish();
      return;
    }

    loader.innerHTML = `
      <div class="loader__stage">
        <div class="loader__cat-x"><div class="loader__cat-y">${leapingCatSVG}</div></div>
        <span class="loader__shadow"></span>
      </div>
      <p class="loader__text">Loading<span class="loader__dots"><i>.</i><i>.</i><i>.</i></span></p>
      <button class="loader__skip" type="button">${t('loader.skip')} ›</button>`;
    loader.classList.add('is-intro');
    document.documentElement.classList.add('is-loading'); // 載入中先不能捲動

    let hidden = false;
    const hide = () => {
      if (hidden) return;
      hidden = true;
      loader.classList.add('is-hidden');
      loader.setAttribute('aria-hidden', 'true');
      document.documentElement.classList.remove('is-loading');
      setTimeout(() => loader.remove(), 600);
      finish();
    };

    session.set('catpedia-intro-played', true);
    setTimeout(hide, INTRO_MS);
    const skip = loader.querySelector('.loader__skip');
    skip.addEventListener('click', hide);
    skip.focus({ preventScroll: true });
    document.addEventListener('keydown', function onEsc(e) {
      if (e.key === 'Escape') { hide(); document.removeEventListener('keydown', onEsc); }
    });
  };

  /* =====================================================
     捲動進場動畫
     ===================================================== */
  const revealObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' })
    : null;

  const observeReveal = (root = document) => {
    root.querySelectorAll('.reveal:not(.is-in)').forEach((el) => {
      if (revealObserver) revealObserver.observe(el);
      else el.classList.add('is-in');
    });
  };

  /* =====================================================
     6. 爪痕：每次點擊隨機產生 3～4 道粗細不一、兩端尖細的抓痕，
        中間露出淺色「紙底」，旁邊再噴出幾片紙屑
     ===================================================== */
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
      // 曲線上的點
      const x = (1 - s) ** 2 * x0 + 2 * (1 - s) * s * cx + s ** 2 * x1;
      const y = (1 - s) ** 2 * y0 + 2 * (1 - s) * s * cy + s ** 2 * y1;
      // 切線方向 → 法線方向
      const dx = 2 * (1 - s) * (cx - x0) + 2 * s * (x1 - cx);
      const dy = 2 * (1 - s) * (cy - y0) + 2 * s * (y1 - cy);
      const len = Math.hypot(dx, dy) || 1;
      // 起點處下爪較重，尾端慢慢變細
      const w = width * Math.pow(Math.sin(Math.PI * Math.min(1, s * 1.1)), 0.6) * (1 - s * 0.35);
      left.push(`${(x - (dy / len) * w).toFixed(1)},${(y + (dx / len) * w).toFixed(1)}`);
      right.unshift(`${(x + (dy / len) * w).toFixed(1)},${(y - (dx / len) * w).toFixed(1)}`);
    }
    return `M${left.join(' L')} L${right.join(' L')} Z`;
  };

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
      const mid = 1 - Math.abs(i - (count - 1) / 2) / count; // 中間的爪痕比較長
      const len = baseLen * (0.75 + mid * 0.35) * rand(0.9, 1.08);
      const x0 = startX + i * gap + rand(-1.5, 1.5);
      const y0 = 10 + rand(0, 8) + (1 - mid) * 6;
      const x1 = x0 + rand(-4, 4) + bend * 0.3;
      const y1 = y0 + len;
      const w = rand(3, 4.4);
      const b = bend + rand(-2, 2);
      claws += `<path d="${clawPath(x0, y0, x1, y1, b, w)}" style="--i:${i}"/>`;
      gouges += `<path d="${clawPath(x0 + 0.3, y0 + 5, x1, y1 - 8, b, w * 0.3)}" style="--i:${i}"/>`;
      // 爪痕尾端噴出的小紙屑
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

  const initScratch = () => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || reduceMotion()) return;
    document.addEventListener('pointerdown', (e) => {
      // 在按鈕、連結、輸入框上點擊時不留爪痕，避免干擾閱讀
      if (e.button !== 0 || e.target.closest('a, button, input, label, [role="tab"], .no-scratch, .loader')) return;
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
    });
  };

  /* =====================================================
     7. 玻璃筆引導線
     頁面上每個 <div class="ink-gap" data-ink> 會畫一條細細的直線，像用玻璃沾水筆畫的：
     - 這段區域捲進畫面 → 線從上往下「拉長」
     - 繼續往下捲、這段快離開畫面 → 線從上面「縮回去」
     - 往回捲時動作相反
     筆觸：下筆處有一點墨水暈開、尾端收尖；墨色從上到下慢慢變淡（墨水用完的感覺），
     再加一條很細的亮光，表現玻璃筆濕潤的墨水光澤
     ===================================================== */
  const NS = 'http://www.w3.org/2000/svg';
  const INK_W = 1.25; // 線的半寬（px），越小越細

  // 計算一段筆畫的外框：s = 0 是下筆處，s = 1 是收筆處
  const inkPath = (y0, y1, maxW, seed, x0 = 20) => {
    const len = y1 - y0;
    if (len < 1) return '';
    const steps = Math.max(10, Math.round(len / 5));
    const left = [];
    const right = [];
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const y = y0 + len * s;
      const taperIn = Math.min(1, s / 0.04) ** 0.5;           // 下筆：很快變粗
      const taperOut = Math.min(1, (1 - s) / 0.3) ** 0.8;     // 收筆：慢慢收尖
      const pool = 0.9 * Math.exp(-s * len / 6);              // 下筆處墨水暈開
      const w = maxW * taperIn * taperOut + pool * taperIn;
      const x = x0 + Math.sin(y * 0.03 + seed) * 0.35;        // 幾乎是直線，只有手的微微抖動
      left.push(`${(x - w).toFixed(2)},${y.toFixed(1)}`);
      right.unshift(`${(x + w).toFixed(2)},${y.toFixed(1)}`);
    }
    return `M${left.join(' L')} L${right.join(' L')} Z`;
  };

  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  const initInkLines = () => {
    const gaps = [...document.querySelectorAll('[data-ink]')];
    if (!gaps.length) return;

    const lines = gaps.map((gap, i) => {
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('aria-hidden', 'true');
      // 墨色漸層：上面濃、下面淡
      svg.innerHTML = `
        <defs>
          <linearGradient id="inkGrad${i}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="100">
            <stop offset="0" stop-color="#4A392D" stop-opacity=".95"/>
            <stop offset="1" stop-color="#6E5848" stop-opacity=".55"/>
          </linearGradient>
        </defs>
        <path class="ink-gap__ink" fill="url(#inkGrad${i})"/>
        <path class="ink-gap__shine"/>`;
      gap.appendChild(svg);
      return {
        svg,
        grad: svg.querySelector('linearGradient'),
        ink: svg.querySelector('.ink-gap__ink'),
        shine: svg.querySelector('.ink-gap__shine'),
        seed: i * 1.7,
      };
    });

    const update = () => {
      const vh = window.innerHeight;
      lines.forEach(({ svg, grad, ink, shine, seed }) => {
        const r = svg.getBoundingClientRect();
        const h = r.height;
        svg.setAttribute('viewBox', `0 0 40 ${h}`);
        // 進度：線頂端碰到畫面 85% 高度時開始(0)，線底部超過畫面 20% 高度時結束(1)
        const p = clamp01((vh * 0.85 - r.top) / (h + vh * 0.65));
        let head = clamp01(p / 0.5);          // 前半段：往下拉長
        let tail = clamp01((p - 0.6) / 0.4);  // 後半段：從上面縮回去
        if (reduceMotion()) { head = 1; tail = 0; }
        const y0 = tail * h;
        const y1 = head * h;
        grad.setAttribute('y1', y0);
        grad.setAttribute('y2', Math.max(y1, y0 + 1));
        ink.setAttribute('d', inkPath(y0, y1, INK_W, seed));
        // 墨水的亮光：比線更細、稍微偏左，只出現在中段
        shine.setAttribute('d', inkPath(y0 + (y1 - y0) * 0.12, y1 - (y1 - y0) * 0.3, 0.28, seed, 19.55));
      });
    };

    onScrollTasks.add(update);
    update();
  };

  /* =====================================================
     Toast 提示訊息
     ===================================================== */
  let toastArea;
  const toast = (message, type = 'info', duration = 2800) => {
    if (!toastArea) {
      toastArea = document.createElement('div');
      toastArea.className = 'toast-area';
      toastArea.setAttribute('role', 'status');
      toastArea.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastArea);
    }
    const el = document.createElement('div');
    el.className = `toast toast--${type}`;
    el.textContent = message;
    toastArea.appendChild(el);
    setTimeout(() => {
      el.classList.add('is-leaving');
      el.addEventListener('animationend', () => el.remove(), { once: true });
    }, duration);
  };

  // 讀取資料失敗時的說明文字
  const loadErrorText = () => t(location.protocol === 'file:' ? 'error.file' : 'error.load');

  // 圖片載入失敗時換成預設圖
  const initImageFallback = () => {
    document.addEventListener('error', (e) => {
      const img = e.target;
      if (img.tagName === 'IMG' && !img.dataset.fallback) {
        img.dataset.fallback = '1';
        img.src = './assets/images/placeholder.svg';
      }
    }, true);
  };

  /* =====================================================
     啟動
     ===================================================== */
  const init = () => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-Hant-TW';
    document.documentElement.dataset.lang = lang;
    renderHeader();
    renderFooter();
    applyI18n();
    updateNavUser();
    initLangToggle();
    initNavToggle();
    initLoader();
    initScrollUI();
    initCounter();
    restartQuotes();
    initScratch();
    initImageFallback();
    initInkLines();
    initAnchorLinks();
    observeReveal();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  return {
    escapeHTML, loadJSON, store, toast, catSVG, icon, observeReveal, reduceMotion,
    t, L, applyI18n, setLang, loadErrorText, updateNavUser,
    get lang() { return lang; },
  };
})();

window.Catpedia = Catpedia;
