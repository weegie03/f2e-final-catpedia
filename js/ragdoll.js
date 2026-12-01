(() => {
  'use strict';

  const C = window.Catpedia;
  const escapeHTML = C.escapeHTML;
  const coatVisual = document.getElementById('coatVisual');
  const coatTitle = document.getElementById('coatTitle');
  const tabs = Array.from(document.querySelectorAll('[role="tab"][data-tab]'));
  const tabPanel = document.getElementById('ragdollTabPanel');
  const tabContent = document.getElementById('ragdollTabContent');
  const modal = document.getElementById('ragdollModal');
  const partsModal = document.getElementById('ragdollPartsModal');
  const mythList = document.getElementById('ragdollMythList');
  let activeTab = 'overview';

  const coats = {
    seal: {
      titleKey: 'ragdoll.sealName',
      visualKey: 'ragdoll.sealVisual',
      look: { color: 'var(--surface-paper)', pattern: 'bicolor', fluffy: true, eye: 'var(--accent-primary)' },
    },
    bluegray: {
      titleKey: 'ragdoll.bluegrayName',
      visualKey: 'ragdoll.bluegrayVisual',
      look: { color: 'var(--surface-inset)', pattern: 'bicolor', fluffy: true, eye: 'var(--accent-primary)' },
    },
    chocolate: {
      titleKey: 'ragdoll.chocolateName',
      visualKey: 'ragdoll.chocolateVisual',
      look: { color: 'var(--surface-paper)', pattern: 'point', fluffy: true, eye: 'var(--accent-primary)' },
    },
  };

  const tabKeys = {
    overview: { title: 'ragdoll.overviewTitle', items: 'ragdoll.overviewItems' },
    personality: { title: 'ragdoll.personalityTitle', items: 'ragdoll.personalityItems' },
    health: { title: 'ragdoll.healthTitle', items: 'ragdoll.healthItems' },
    diet: { title: 'ragdoll.dietTitle', items: 'ragdoll.dietItems' },
  };

  const renderCoat = (id) => {
    const coat = coats[id];
    if (!coat) return;
    document.querySelectorAll('.ragdoll-coat').forEach((button) => {
      const active = button.dataset.coat === id;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    coatTitle.textContent = C.t(coat.titleKey);
    coatVisual.setAttribute('aria-label', C.t(coat.visualKey));
    coatVisual.innerHTML = C.catSVG(coat.look);
  };

  document.querySelector('.ragdoll-profile__colors').addEventListener('click', (event) => {
    const button = event.target.closest('.ragdoll-coat');
    if (!button) return;
    renderCoat(button.dataset.coat);
  });

  const renderTab = () => {
    const keys = tabKeys[activeTab];
    const items = C.t(keys.items);
    const list = Array.isArray(items)
      ? items.map((item) => `<li>${escapeHTML(item)}</li>`).join('')
      : '';
    tabContent.innerHTML = `
      <div class="ragdoll-tab-content">
        <h2>${escapeHTML(C.t(keys.title))}</h2>
        <ul>${list}</ul>
      </div>`;
    C.observeReveal(tabContent);
  };

  const selectTab = (id, { focus = false } = {}) => {
    if (!tabKeys[id]) return;
    activeTab = id;
    tabs.forEach((tab) => {
      const active = tab.dataset.tab === id;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active) {
        tabPanel.setAttribute('aria-labelledby', tab.id);
        if (focus) tab.focus();
      }
    });
    renderTab();
  };

  document.querySelector('.ragdoll-tabs').addEventListener('click', (event) => {
    const tab = event.target.closest('[role="tab"]');
    if (tab) selectTab(tab.dataset.tab);
  });

  document.querySelector('.ragdoll-tabs').addEventListener('keydown', (event) => {
    const index = tabs.findIndex((tab) => tab.dataset.tab === activeTab);
    let nextIndex = null;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = tabs.length - 1;
    if (nextIndex !== null) {
      event.preventDefault();
      selectTab(tabs[nextIndex].dataset.tab, { focus: true });
    }
  });

  const renderMyths = () => {
    const myths = C.t('ragdoll.mythItems');
    if (!Array.isArray(myths)) return;
    mythList.innerHTML = myths.map((myth) => `
      <article class="ragdoll-myth">
        <p><strong>${escapeHTML(myth.myth)}</strong></p>
        <p>${escapeHTML(myth.fact)}</p>
      </article>`).join('');
  };

  document.getElementById('ragdollMyths').addEventListener('click', () => {
    renderMyths();
    if (typeof modal.showModal === 'function') modal.showModal();
  });
  document.getElementById('ragdollModalClose').addEventListener('click', () => modal.close());
  modal.addEventListener('click', (event) => {
    if (event.target === modal) modal.close();
  });

  document.getElementById('ragdollPartsOpen').addEventListener('click', () => {
    if (typeof partsModal.showModal === 'function') partsModal.showModal();
  });
  document.getElementById('ragdollPartsClose').addEventListener('click', () => partsModal.close());
  partsModal.addEventListener('cancel', (event) => {
    event.preventDefault();
    partsModal.close();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && partsModal.open) partsModal.close();
  });
  partsModal.addEventListener('click', (event) => {
    if (event.target === partsModal) partsModal.close();
  });

  C.loadJSON('./data/breeds.json').then((data) => {
    const breeds = data.breeds || [];
    const index = breeds.findIndex((breed) => breed.id === 'ragdoll');
    if (index < 0) return;
    const prev = breeds[(index - 1 + breeds.length) % breeds.length];
    const next = breeds[(index + 1) % breeds.length];
    const prevLink = document.getElementById('ragdollPrev');
    const nextLink = document.getElementById('ragdollNext');
    prevLink.href = `./breeds.html#${encodeURIComponent(prev.id)}`;
    nextLink.href = `./breeds.html#${encodeURIComponent(next.id)}`;
  }).catch(() => C.toast(C.t('error.load'), 'error'));

  document.addEventListener('catpedia:langchange', () => {
    renderCoat(document.querySelector('.ragdoll-coat.is-active')?.dataset.coat || 'seal');
    renderTab();
    if (modal.open) renderMyths();
  });

  renderCoat('seal');
  selectTab('overview');
})();
