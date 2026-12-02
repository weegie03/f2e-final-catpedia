(() => {
  'use strict';

  const C = window.Catpedia;
  const { escapeHTML, catSVG, store, t } = C;
  const SAVE_KEY = 'catpedia-game-save';
  const INITIAL_STATS = { health: 88, hunger: 72, bond: 58, happy: 78 };
  const STAT_KEYS = ['health', 'hunger', 'bond', 'happy'];
  const METER_KEYS = ['health', 'hunger', 'bond', 'happy'];
  const STAGES = [
    { title: 'game.stage1Title', prompt: 'game.stage1Prompt', choices: [
      { label: 'game.stage1A', feedback: 'game.feedback1A', good: true, effects: { health: 4, hunger: 18, bond: 6, happy: 5 } },
      { label: 'game.stage1B', feedback: 'game.feedback1B', good: false, effects: { health: -4, hunger: 0, bond: -18, happy: -10 } },
    ] },
    { title: 'game.stage2Title', prompt: 'game.stage2Prompt', choices: [
      { label: 'game.stage2A', feedback: 'game.feedback2A', good: true, effects: { health: 5, hunger: 3, bond: 8, happy: 6 } },
      { label: 'game.stage2B', feedback: 'game.feedback2B', good: false, effects: { health: -15, hunger: -3, bond: -8, happy: -8 } },
    ] },
    { title: 'game.stage3Title', prompt: 'game.stage3Prompt', choices: [
      { label: 'game.stage3A', feedback: 'game.feedback3A', good: true, effects: { health: 14, hunger: 0, bond: 3, happy: -2 } },
      { label: 'game.stage3B', feedback: 'game.feedback3B', good: false, effects: { health: -55, hunger: 0, bond: -5, happy: -10 } },
    ] },
    { title: 'game.stage4Title', prompt: 'game.stage4Prompt', choices: [
      { label: 'game.stage4A', feedback: 'game.feedback4A', good: true, effects: { health: 3, hunger: 16, bond: -5, happy: 3 } },
      { label: 'game.stage4B', feedback: 'game.feedback4B', good: false, effects: { health: -12, hunger: -35, bond: -10, happy: -8 } },
    ] },
    { title: 'game.stage5Title', prompt: 'game.stage5Prompt', choices: [
      { label: 'game.stage5A', feedback: 'game.feedback5A', good: true, effects: { health: 14, hunger: 0, bond: 2, happy: -3 } },
      { label: 'game.stage5B', feedback: 'game.feedback5B', good: false, effects: { health: -25, hunger: -45, bond: -10, happy: -8 } },
    ] },
    { title: 'game.stage6Title', prompt: 'game.stage6Prompt', choices: [
      { label: 'game.stage6A', feedback: 'game.feedback6A', good: true, effects: { health: 5, hunger: 8, bond: 20, happy: 14 } },
      { label: 'game.stage6B', feedback: 'game.feedback6B', good: false, effects: { health: -5, hunger: -10, bond: -8, happy: -53 } },
    ] },
  ];

  const metersLeft = document.getElementById('gameMetersLeft');
  const metersRight = document.getElementById('gameMetersRight');
  const petArt = document.getElementById('gamePetArt');
  const stageCount = document.getElementById('gameStageCount');
  const scenarioTitle = document.getElementById('gameScenarioTitle');
  const scenarioText = document.getElementById('gameScenarioText');
  const feedbackText = document.getElementById('gameFeedback');
  const choices = [
    document.getElementById('gameChoiceA'),
    document.getElementById('gameChoiceB'),
  ];
  const gameActions = document.getElementById('gameActions');
  const endingDialog = document.getElementById('gameEnding');
  const endingContent = document.getElementById('gameEndingContent');
  const choiceFeedbackDialog = document.getElementById('gameChoiceFeedbackDialog');
  const choiceFeedbackText = document.getElementById('gameChoiceFeedbackText');
  const endInline = document.getElementById('gameEndInline');
  const returnUrl = getReturnUrl();

  let state = loadInitialState();
  let ending = null;

  function hasLongChoiceRun(indexes) {
    return indexes.some((value, i) =>
      i > 1 && value === indexes[i - 1] && value === indexes[i - 2]);
  }

  function createGoodChoiceIndexes() {
    let indexes;
    do {
      indexes = [0, 0, 0, 1, 1, 1];
      for (let i = indexes.length - 1; i > 0; i -= 1) {
        const swapIndex = Math.floor(Math.random() * (i + 1));
        [indexes[i], indexes[swapIndex]] = [indexes[swapIndex], indexes[i]];
      }
    } while (hasLongChoiceRun(indexes));
    return indexes;
  }

  function createNewState() {
    return {
      stage: 0,
      stats: { ...INITIAL_STATS },
      ended: false,
      goodChoiceIndexes: createGoodChoiceIndexes(),
      feedbackKey: null,
      pendingFeedback: false,
    };
  }

  function getDisplayedChoices(stageIndex) {
    const stageChoices = STAGES[stageIndex].choices;
    const goodChoice = stageChoices.find((choice) => choice.good);
    const badChoice = stageChoices.find((choice) => !choice.good);
    return state.goodChoiceIndexes[stageIndex] === 0
      ? [goodChoice, badChoice]
      : [badChoice, goodChoice];
  }

  function getReturnUrl() {
    const candidate = new URLSearchParams(window.location.search).get('from');
    if (!candidate) return './ragdoll.html';
    const url = new URL(candidate, window.location.href);
    if (url.origin !== window.location.origin || !url.pathname.endsWith('.html') || url.pathname.endsWith('/cat_game.html')) {
      return './ragdoll.html';
    }
    return `${url.pathname}${url.search}${url.hash}`;
  }

  function validState(value) {
    return value
      && Number.isInteger(value.stage)
      && value.stage >= 0
      && value.stage <= STAGES.length
      && STAT_KEYS.every((key) => Number.isInteger(value.stats?.[key]) && value.stats[key] >= 0 && value.stats[key] <= 100)
      && typeof value.ended === 'boolean'
      && Array.isArray(value.goodChoiceIndexes)
      && value.goodChoiceIndexes.length === STAGES.length
      && value.goodChoiceIndexes.every((index) => index === 0 || index === 1)
      && value.goodChoiceIndexes.filter((index) => index === 0).length === STAGES.length / 2
      && !hasLongChoiceRun(value.goodChoiceIndexes)
      && (value.feedbackKey === null || typeof value.feedbackKey === 'string')
      && (value.pendingFeedback === undefined || typeof value.pendingFeedback === 'boolean')
      && (value.pendingFeedback !== true
        || (!value.ended && value.stage < STAGES.length && typeof value.feedbackKey === 'string'));
  }

  function loadState() {
    const saved = store.get(SAVE_KEY);
    if (validState(saved)) return saved;
    const freshState = createNewState();
    store.set(SAVE_KEY, freshState);
    return freshState;
  }

  function loadInitialState() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('new') !== '1') return loadState();

    params.delete('new');
    const query = params.toString();
    const cleanUrl = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
    window.history.replaceState(window.history.state, '', cleanUrl);

    const freshState = createNewState();
    store.set(SAVE_KEY, freshState);
    return freshState;
  }

  function saveState() {
    store.set(SAVE_KEY, state);
  }

  function clamp(value) {
    return Math.max(0, Math.min(100, value));
  }

  function animateMeter(key, fromValue, toValue) {
    const ring = metersLeft.querySelector(`[data-stat="${key}"]`) || metersRight.querySelector(`[data-stat="${key}"]`);
    if (!ring) return;
    const valueElement = ring.querySelector('.game-meter__value');
    const difference = toValue - fromValue;
    ring.classList.remove('is-increase', 'is-decrease');
    void ring.offsetWidth;
    if (difference > 0) ring.classList.add('is-increase');
    if (difference < 0) ring.classList.add('is-decrease');

    const updateRing = (value) => {
      const rounded = Math.round(value);
      ring.style.setProperty('--progress', `${rounded}%`);
      ring.setAttribute('aria-valuenow', String(rounded));
      valueElement.textContent = `${rounded}%`;
    };

    if (C.reduceMotion() || difference === 0) {
      updateRing(toValue);
      return;
    }

    const startedAt = performance.now();
    const duration = 560;
    const step = (now) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      updateRing(fromValue + ((toValue - fromValue) * eased));
      if (progress < 1) requestAnimationFrame(step);
      else ring.classList.remove('is-increase', 'is-decrease');
    };
    requestAnimationFrame(step);
  }

  function renderMeters(previousStats = null) {
    const renderMeter = (key) => {
      const value = state.stats[key];
      return `
        <div class="game-meter">
          <div class="game-meter__ring" data-stat="${key}" style="--progress:${value}%" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${value}" aria-label="${escapeHTML(t(`game.stat.${key}`))}">
            <span class="game-meter__value">${value}%</span>
          </div>
          <span class="game-meter__label">${escapeHTML(t(`game.stat.${key}`))}</span>
        </div>`;
    };
    metersLeft.innerHTML = METER_KEYS.slice(0, 2).map(renderMeter).join('');
    metersRight.innerHTML = METER_KEYS.slice(2).map(renderMeter).join('');
    if (previousStats) {
      STAT_KEYS.forEach((key) => animateMeter(key, previousStats[key], state.stats[key]));
    }
  }

  function renderPet() {
    const kitten = state.stage < 3 && !state.ended;
    petArt.classList.toggle('is-kitten', kitten);
    petArt.innerHTML = catSVG({
      color: state.stats.health < 35 ? 'var(--surface-inset)' : 'var(--surface-paper)',
      pattern: state.stats.bond >= 82 ? 'bicolor' : 'point',
      fluffy: !kitten,
      eye: 'var(--accent-primary)',
    });
    petArt.setAttribute('aria-label', t(kitten ? 'game.kittenAlt' : 'game.adultAlt'));
  }

  function renderStage() {
    renderMeters();
    renderPet();
    endInline.hidden = !state.ended;
    gameActions.hidden = state.ended;
    feedbackText.textContent = state.feedbackKey ? t(state.feedbackKey) : '';

    if (state.ended) {
      const endedEarly = state.stage < STAGES.length;
      stageCount.textContent = t(endedEarly ? 'game.endedEarly' : 'game.completed');
      scenarioTitle.textContent = t(endedEarly ? 'game.endedEarlyTitle' : 'game.grownTitle');
      scenarioText.textContent = ending ? t(ending.summaryKey) : t('game.completedText');
      choices.forEach((button) => { button.disabled = true; });
      return;
    }

    const stage = STAGES[state.stage];
    const phaseKey = state.stage < 3 ? 'game.phaseJuvenile' : 'game.phaseAdult';
    stageCount.textContent = `${t(phaseKey)}・${t('game.stageCount', { current: state.stage + 1, total: STAGES.length })}`;
    scenarioTitle.textContent = t(stage.title);
    scenarioText.textContent = t(stage.prompt);
    const displayedChoices = getDisplayedChoices(state.stage);
    choices.forEach((button, index) => {
      button.disabled = Boolean(state.pendingFeedback);
      button.innerHTML = `<span class="game-choice__letter" aria-hidden="true">${index === 0 ? 'A' : 'B'}</span><span class="game-choice__text">${escapeHTML(t(displayedChoices[index].label))}</span>`;
    });
  }

  function getEarlyEnding() {
    const stats = state.stats;
    const minimum = Math.min(...STAT_KEYS.map((key) => stats[key]));
    if (minimum === 0) return { titleKey: 'game.endingCriticalTitle', summaryKey: 'game.endingCriticalText' };
    if (state.stage >= STAGES.length) return null;
    if (state.stage >= 3 && stats.health <= 20) {
      return { titleKey: 'game.endingEarlyHealthTitle', summaryKey: 'game.endingEarlyHealthText' };
    }
    if (state.stage >= 4 && stats.hunger <= 10) {
      return { titleKey: 'game.endingEarlyHungerTitle', summaryKey: 'game.endingEarlyHungerText' };
    }
    if (state.stage >= 4 && stats.bond <= 22) {
      return { titleKey: 'game.endingEarlyBondTitle', summaryKey: 'game.endingEarlyBondText' };
    }
    if (state.stage >= 4 && stats.happy <= 22) {
      return { titleKey: 'game.endingEarlyHappyTitle', summaryKey: 'game.endingEarlyHappyText' };
    }
    return null;
  }

  function getEnding() {
    const stats = state.stats;
    const earlyEnding = getEarlyEnding();
    if (earlyEnding) return earlyEnding;
    if (stats.health < 40) return { titleKey: 'game.endingSickTitle', summaryKey: 'game.endingSickText' };
    if (stats.hunger < 35) return { titleKey: 'game.endingPickyTitle', summaryKey: 'game.endingPickyText' };
    if (stats.bond < 35) return { titleKey: 'game.endingDistantTitle', summaryKey: 'game.endingDistantText' };
    if (stats.happy < 35) return { titleKey: 'game.endingBoredTitle', summaryKey: 'game.endingBoredText' };
    if (stats.health >= 70 && stats.hunger >= 65 && stats.bond >= 70 && stats.happy >= 70) {
      return { titleKey: 'game.endingBestTitle', summaryKey: 'game.endingBestText' };
    }
    if (stats.happy >= 90 && stats.health >= 70 && stats.hunger >= 60) {
      return { titleKey: 'game.endingPlayfulTitle', summaryKey: 'game.endingPlayfulText' };
    }
    if (stats.bond >= 85 && stats.happy >= 80) {
      return { titleKey: 'game.endingClingyTitle', summaryKey: 'game.endingClingyText' };
    }
    if (stats.bond < 45 && stats.happy < 55) return { titleKey: 'game.endingCoolTitle', summaryKey: 'game.endingCoolText' };
    return { titleKey: 'game.endingGentleTitle', summaryKey: 'game.endingGentleText' };
  }

  function renderEnding() {
    ending = getEnding();
    const statsMarkup = STAT_KEYS.map((key) => `<span class="tag">${escapeHTML(t(`game.stat.${key}`))} ${state.stats[key]}%</span>`).join('');
    endingContent.innerHTML = `
      <p class="eyebrow">${escapeHTML(t('game.endingEyebrow'))}</p>
      <h2 class="game-ending__title" id="gameEndingTitle">${escapeHTML(t(ending.titleKey))}</h2>
      <p class="game-ending__summary">${escapeHTML(t(ending.summaryKey))}</p>
      <div class="game-ending__stats" aria-label="${escapeHTML(t('game.finalStats'))}">${statsMarkup}</div>
      <div class="game-ending__actions">
        <button class="btn" type="button" data-ending-restart>${escapeHTML(t('game.restartFromStart'))}</button>
        <a class="btn btn--paper" href="${escapeHTML(returnUrl)}">${escapeHTML(t('game.returnBreed'))}</a>
      </div>`;
    endingContent.querySelector('[data-ending-restart]').addEventListener('click', restart);
  }

  function finishGame() {
    state.ended = true;
    saveState();
    renderEnding();
    renderStage();
    if (typeof endingDialog.showModal === 'function') {
      endingDialog.showModal();
    } else {
      C.toast(t('game.endingReady'), 'success');
    }
  }

  function choose(index) {
    if (state.ended || state.pendingFeedback) return;
    const stage = STAGES[state.stage];
    if (!stage) return;
    const choice = getDisplayedChoices(state.stage)[index];
    if (!choice) return;

    const previousStats = { ...state.stats };
    const effects = choice.effects;
    STAT_KEYS.forEach((key) => {
      state.stats[key] = clamp(state.stats[key] + effects[key]);
    });
    state.feedbackKey = choice.feedback;
    state.pendingFeedback = true;
    saveState();
    renderMeters(previousStats);
    showChoiceFeedback();
  }

  function showChoiceFeedback() {
    if (!choiceFeedbackDialog) return;
    choiceFeedbackText.textContent = t(state.feedbackKey);
    if (choiceFeedbackDialog.open) return;

    try {
      if (typeof choiceFeedbackDialog.showModal === 'function') {
        choiceFeedbackDialog.showModal();
        document.getElementById('gameChoiceFeedbackContinue').focus();
        return;
      }
    } catch (error) {
      choiceFeedbackDialog.setAttribute('open', '');
    }

    if (!choiceFeedbackDialog.open) choiceFeedbackDialog.setAttribute('open', '');
    document.getElementById('gameChoiceFeedbackContinue').focus();
  }

  function advanceAfterFeedback() {
    if (!state.pendingFeedback) return;
    state.pendingFeedback = false;
    state.feedbackKey = null;
    state.stage += 1;

    if (getEarlyEnding() || state.stage >= STAGES.length) {
      finishGame();
      return;
    }

    saveState();
    renderStage();
    choices[0].focus();
  }

  function restart() {
    state.pendingFeedback = false;
    if (choiceFeedbackDialog.open) choiceFeedbackDialog.close();
    if (endingDialog.open) endingDialog.close();
    state = createNewState();
    ending = null;
    saveState();
    renderStage();
    choices[0].focus();
    C.toast(t('game.restarted'), 'success');
  }

  document.getElementById('gameRestart').addEventListener('click', restart);
  document.getElementById('gameClose').addEventListener('click', () => {
    window.location.href = returnUrl;
  });
  document.getElementById('gameShowEnding').addEventListener('click', () => {
    if (state.ended && typeof endingDialog.showModal === 'function') endingDialog.showModal();
  });
  document.getElementById('gameEndRestart').addEventListener('click', restart);
  document.getElementById('gameEndReturn').href = returnUrl;
  choices.forEach((button, index) => button.addEventListener('click', () => choose(index)));

  endingDialog.addEventListener('click', (event) => {
    if (event.target === endingDialog) endingDialog.close();
  });
  endingDialog.addEventListener('close', () => {
    if (state.ended) endInline.hidden = false;
  });
  document.getElementById('gameChoiceFeedbackContinue').addEventListener('click', () => {
    choiceFeedbackDialog.close();
  });
  choiceFeedbackDialog.addEventListener('close', advanceAfterFeedback);
  choiceFeedbackDialog.addEventListener('click', (event) => {
    if (event.target === choiceFeedbackDialog) choiceFeedbackDialog.close();
  });
  document.addEventListener('catpedia:langchange', () => {
    renderStage();
    if (state.ended) renderEnding();
    if (state.pendingFeedback) choiceFeedbackText.textContent = t(state.feedbackKey);
  });

  if (state.ended) ending = getEnding();
  renderStage();
  if (state.pendingFeedback) showChoiceFeedback();
  if (state.ended) renderEnding();
})();
