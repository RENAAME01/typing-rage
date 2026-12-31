(function () {
  'use strict';

  const { Storage, Audio, Share, createEngine, createMultiplayer } = window.TypingRage;

  const dom = {
    brandHomeBtn: document.getElementById('brand-home-btn'),
    headerModeSwitch: document.getElementById('header-mode-switch'),
    navSingleBtn: document.getElementById('nav-single-btn'),
    navRaceBtn: document.getElementById('nav-race-btn'),
    entryScreen: document.getElementById('entry-screen'),
    entrySingleBtn: document.getElementById('entry-single-btn'),
    entryMultiBtn: document.getElementById('entry-multi-btn'),
    gameWorkspace: document.getElementById('game-workspace'),
    spToolbar: document.getElementById('sp-toolbar'),
    customizeToggle: document.getElementById('customize-toggle'),
    customizeDrawer: document.getElementById('customize-drawer'),
    themeChoiceBtns: document.querySelectorAll('.theme-choice-btn'),
    caretBtns: document.querySelectorAll('.caret-btn'),
    soundPackBtns: document.querySelectorAll('.sound-pack-btn'),
    ghostBtns: document.querySelectorAll('.ghost-btn'),
    themeToggle: document.getElementById('theme-toggle'),
    themeIconSun: document.getElementById('theme-icon-sun'),
    themeIconMoon: document.getElementById('theme-icon-moon'),
    themeLabel: document.getElementById('theme-label'),
    soundToggle: document.getElementById('sound-toggle'),
    soundIconOn: document.getElementById('sound-icon-on'),
    soundIconOff: document.getElementById('sound-icon-off'),
    modeButtons: document.querySelectorAll('.mode-btn'),
    timeButtons: document.querySelectorAll('.time-btn'),
    wordsButtons: document.querySelectorAll('.words-btn'),
    quoteButtons: document.querySelectorAll('.quote-btn'),
    codeButtons: document.querySelectorAll('.code-btn'),
    optsTime: document.getElementById('opts-time'),
    optsWords: document.getElementById('opts-words'),
    optsQuote: document.getElementById('opts-quote'),
    optsCode: document.getElementById('opts-code'),
    optsCustom: document.getElementById('opts-custom'),
    optsMultiplayer: document.getElementById('opts-multiplayer'),
    mpPanel: document.getElementById('mp-panel'),
    raceSubmodeBtns: document.querySelectorAll('.race-tab-btn'),
    mpRoomHeader: document.getElementById('mp-room-header'),
    mpAiBar: document.getElementById('mp-ai-bar'),
    mpAiDiffBtns: document.querySelectorAll('.mp-ai-diff-btn'),
    mpGhostBar: document.getElementById('mp-ghost-bar'),
    mpGhostPaceBtns: document.querySelectorAll('.mp-ghost-pace-btn'),
    mpGhostPbLabel: document.getElementById('mp-ghost-pb-label'),
    mpConnectView: document.getElementById('mp-connect-view'),
    mpRoomView: document.getElementById('mp-room-view'),
    mpServerToggle: document.getElementById('mp-server-toggle'),
    mpServerRow: document.getElementById('mp-server-row'),
    mpServerInput: document.getElementById('mp-server-input'),
    mpNameInput: document.getElementById('mp-name-input'),
    mpCreateBtn: document.getElementById('mp-create-btn'),
    mpRoomCodeInput: document.getElementById('mp-room-code-input'),
    mpJoinBtn: document.getElementById('mp-join-btn'),
    mpRoomCodeBadge: document.getElementById('mp-room-code-badge'),
    mpPlayerCount: document.getElementById('mp-player-count'),
    mpCopyInviteBtn: document.getElementById('mp-copy-invite-btn'),
    mpLeaveBtn: document.getElementById('mp-leave-btn'),
    mpWordCountBtns: document.querySelectorAll('.mp-words-btn'),
    mpGarage: document.getElementById('mp-garage'),
    mpCarBtns: document.querySelectorAll('.mp-car-choice-btn'),
    mpColorBtns: document.querySelectorAll('.mp-swatch-btn'),
    mpRoomStatusText: document.getElementById('mp-room-status-text'),
    mpReadyBtn: document.getElementById('mp-ready-btn'),
    mpStartBtn: document.getElementById('mp-start-btn'),
    mpRematchBtn: document.getElementById('mp-rematch-btn'),
    mpCountdownBanner: document.getElementById('mp-countdown-banner'),
    mpCountdownText: document.getElementById('mp-countdown-text'),
    mpHudDots: document.getElementById('mp-hud-dots'),
    mpHudPct: document.getElementById('mp-hud-pct'),
    mpHudRank: document.getElementById('mp-hud-rank'),
    mpHudName: document.getElementById('mp-hud-name'),
    mpTrackList: document.getElementById('mp-track-list'),
    mpFeedback: document.getElementById('mp-feedback'),
    editCustomBtn: document.getElementById('edit-custom-btn'),
    customTextPanel: document.getElementById('custom-text-panel'),
    customTextarea: document.getElementById('custom-textarea'),
    customTextError: document.getElementById('custom-text-error'),
    applyCustomBtn: document.getElementById('apply-custom-btn'),
    closeCustomBtn: document.getElementById('close-custom-btn'),
    modifierGroup: document.getElementById('modifier-group'),
    modPunctuation: document.getElementById('mod-punctuation'),
    modNumbers: document.getElementById('mod-numbers'),
    statPrimaryLabel: document.getElementById('stat-primary-label'),
    statTime: document.getElementById('stat-time'),
    statWpm: document.getElementById('stat-wpm'),
    statAcc: document.getElementById('stat-acc'),
    statStreak: document.getElementById('stat-streak'),
    progressBar: document.getElementById('progress-bar'),
    capslockBadge: document.getElementById('capslock-badge'),
    ghostActiveBadge: document.getElementById('ghost-active-badge'),
    ghostBadgeText: document.getElementById('ghost-badge-text'),
    drillBadge: document.getElementById('drill-badge'),
    typingStage: document.getElementById('typing-stage'),
    wordsViewport: document.getElementById('words-viewport'),
    wordsContainer: document.getElementById('words-container'),
    quoteAuthor: document.getElementById('quote-author'),
    caret: document.getElementById('caret'),
    ghostCaret: document.getElementById('ghost-caret'),
    typingInput: document.getElementById('typing-input'),
    focusOverlay: document.getElementById('focus-overlay'),
    statusDot: document.getElementById('status-dot'),
    statusText: document.getElementById('status-text'),
    restartBtn: document.getElementById('restart-btn'),
    resultsPanel: document.getElementById('results-panel'),
    resModeLabel: document.getElementById('res-mode-label'),
    ghostResultBadge: document.getElementById('ghost-result-badge'),
    newBestBadge: document.getElementById('new-best-badge'),
    resWpm: document.getElementById('res-wpm'),
    resAcc: document.getElementById('res-acc'),
    resRaw: document.getElementById('res-raw'),
    resConsistency: document.getElementById('res-consistency'),
    wpmChart: document.getElementById('wpm-chart'),
    chartPeakLabel: document.getElementById('chart-peak-label'),
    weakKeysSummary: document.getElementById('weak-keys-summary'),
    keyboardHeatmap: document.getElementById('keyboard-heatmap'),
    resCorrect: document.getElementById('res-correct'),
    resIncorrect: document.getElementById('res-incorrect'),
    resStreak: document.getElementById('res-streak'),
    resBest: document.getElementById('res-best'),
    practiceMissedBtn: document.getElementById('practice-missed-btn'),
    sharePngBtn: document.getElementById('share-png-btn'),
    playAgainBtn: document.getElementById('play-again-btn'),
    shareModal: document.getElementById('share-modal'),
    shareCloseBtn: document.getElementById('share-close-btn'),
    shareCanvas: document.getElementById('share-canvas'),
    shareDownloadBtn: document.getElementById('share-download-btn'),
    shareCopyImgBtn: document.getElementById('share-copy-img-btn'),
    shareCopyTextBtn: document.getElementById('share-copy-text-btn'),
    shareFeedback: document.getElementById('share-feedback'),
    historyPanel: document.getElementById('history-panel'),
    historyList: document.getElementById('history-list'),
    clearHistoryBtn: document.getElementById('clear-history-btn'),
    footerMode: document.getElementById('footer-duration'),
    footerBest: document.getElementById('footer-best')
  };

  const engine = createEngine(dom);
  const { state } = engine;
  const multiplayer = createMultiplayer(dom, engine);
  state.onMpProgress = multiplayer.reportProgress;
  state.onMpFinish = multiplayer.reportFinish;

  let appView = 'entry';
  let lastSingleMode = 'time';

  function setAppView(view, raceSubmode) {
    appView = view;
    const isEntry = view === 'entry';

    if (dom.entryScreen) dom.entryScreen.classList.toggle('hidden', !isEntry);
    if (dom.gameWorkspace) dom.gameWorkspace.classList.toggle('hidden', isEntry);
    if (dom.headerModeSwitch) dom.headerModeSwitch.classList.toggle('hidden', isEntry);

    if (dom.navSingleBtn) dom.navSingleBtn.classList.toggle('active', view === 'single');
    if (dom.navRaceBtn) dom.navRaceBtn.classList.toggle('active', view === 'race');

    if (isEntry) {
      multiplayer.disconnect(true);
      dom.typingInput.blur();
      return;
    }

    if (view === 'single') {
      selectMode(lastSingleMode || 'time');
    } else if (view === 'race') {
      selectMode('multiplayer', raceSubmode || multiplayer.state.submode || 'ai');
    }
  }

  dom.typingInput.addEventListener('input', engine.handleInput);

  dom.typingInput.addEventListener('blur', () => {
    if (appView === 'entry') return;
    if (state.mode === 'multiplayer' && state.mpLocked) return;
    if (state.status !== 'finished' && dom.customTextPanel.classList.contains('hidden')) {
      dom.focusOverlay.classList.remove('hidden');
    }
  });

  dom.typingInput.addEventListener('focus', () => {
    dom.focusOverlay.classList.add('hidden');
  });

  dom.wordsViewport.addEventListener('click', engine.focusInput);
  dom.focusOverlay.addEventListener('click', engine.focusInput);

  function checkCapsLock(e) {
    if (typeof e.getModifierState === 'function') {
      dom.capslockBadge.classList.toggle('hidden', !e.getModifierState('CapsLock'));
    }
  }

  function closeShareModal() {
    if (dom.shareModal) dom.shareModal.classList.add('hidden');
  }

  function setShareFeedback(msg) {
    if (!dom.shareFeedback) return;
    dom.shareFeedback.textContent = msg;
  }

  document.addEventListener('keydown', (e) => {
    checkCapsLock(e);
    if (appView === 'entry') return;

    if (dom.shareModal && !dom.shareModal.classList.contains('hidden')) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeShareModal();
      }
      return;
    }
    const activeEl = document.activeElement;
    if (
      activeEl === dom.customTextarea ||
      activeEl === dom.mpNameInput ||
      activeEl === dom.mpRoomCodeInput ||
      activeEl === dom.mpServerInput
    ) {
      return;
    }

    if (e.key === 'Tab') {
      if (state.mode === 'multiplayer') return;
      e.preventDefault();
      engine.resetGame();
      return;
    }

    if (state.status === 'finished' && e.key === 'Enter') {
      if (state.mode === 'multiplayer') return;
      e.preventDefault();
      engine.resetGame();
      return;
    }

    if (
      state.status !== 'finished' &&
      !(state.mode === 'multiplayer' && state.mpLocked) &&
      activeEl !== dom.typingInput &&
      dom.customTextPanel.classList.contains('hidden') &&
      e.key.length === 1 &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey
    ) {
      engine.focusInput();
    }
  });

  document.addEventListener('keyup', checkCapsLock);

  dom.restartBtn.addEventListener('click', () => {
    if (state.mode === 'multiplayer') {
      multiplayer.handleRematch();
    } else {
      engine.resetGame();
    }
  });

  dom.playAgainBtn.addEventListener('click', () => {
    if (state.mode === 'multiplayer') {
      multiplayer.handleRematch();
    } else {
      engine.resetGame();
    }
  });

  dom.practiceMissedBtn.addEventListener('click', () => {
    state.drillWords = Array.from(new Set(state.missedWords));
    engine.resetGame({ drill: true });
  });

  if (dom.sharePngBtn && dom.shareModal) {
    dom.sharePngBtn.addEventListener('click', () => {
      if (!state.lastResult) return;
      Share.renderScoreCardCanvas(dom.shareCanvas, state.lastResult);
      setShareFeedback('');
      dom.shareModal.classList.remove('hidden');
    });

    dom.shareCloseBtn.addEventListener('click', closeShareModal);

    dom.shareModal.addEventListener('click', (e) => {
      if (e.target === dom.shareModal) closeShareModal();
    });

    dom.shareDownloadBtn.addEventListener('click', () => {
      if (Share.downloadPng(dom.shareCanvas, state.lastResult)) {
        setShareFeedback('PNG score card downloaded!');
      }
    });

    dom.shareCopyImgBtn.addEventListener('click', async () => {
      const res = await Share.copyImage(dom.shareCanvas);
      setShareFeedback(res.message);
    });

    dom.shareCopyTextBtn.addEventListener('click', async () => {
      const res = await Share.copyText(state.lastResult);
      setShareFeedback(res.message);
    });
  }

  dom.customizeToggle.addEventListener('click', () => {
    const isHidden = dom.customizeDrawer.classList.toggle('hidden');
    dom.customizeToggle.setAttribute('aria-expanded', String(!isHidden));
    if (appView !== 'entry') engine.focusInput();
  });

  dom.themeToggle.addEventListener('click', () => {
    engine.applyTheme(state.theme === 'light' ? 'dark' : 'light');
    if (appView !== 'entry') engine.focusInput();
  });

  dom.themeChoiceBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      engine.applyTheme(btn.dataset.themeChoice);
      if (appView !== 'entry') engine.focusInput();
    });
  });

  dom.caretBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      engine.applyCaretStyle(btn.dataset.caret);
      if (appView !== 'entry') engine.focusInput();
    });
  });

  dom.soundToggle.addEventListener('click', () => {
    if (state.soundPack === 'off') {
      engine.applySoundPack(state.lastActiveSoundPack || 'thock');
    } else {
      engine.applySoundPack('off');
    }
    if (appView !== 'entry') engine.focusInput();
  });

  dom.soundPackBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      engine.applySoundPack(btn.dataset.sound);
      Audio.playKeySound(false);
      if (appView !== 'entry') engine.focusInput();
    });
  });

  dom.ghostBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      engine.applyGhostMode(btn.dataset.ghost);
      if (state.status === 'idle') engine.updateGhostBadge();
      else if (state.status === 'running') engine.resetGame();
      if (appView !== 'entry') engine.focusInput();
    });
  });

  function selectMode(newMode, raceSubmode) {
    if (!newMode) return;
    if (state.mode === 'multiplayer' && newMode !== 'multiplayer') {
      multiplayer.disconnect(true);
    }
    state.mode = newMode;
    if (newMode !== 'multiplayer') {
      lastSingleMode = newMode;
    }
    dom.modeButtons.forEach((b) => b.classList.toggle('active', b.dataset.mode === newMode));

    if (newMode === 'custom') {
      dom.customTextarea.value = state.customText;
      dom.customTextError.classList.add('hidden');
      dom.customTextPanel.classList.remove('hidden');
      engine.resetGame();
      dom.customTextarea.focus();
    } else if (newMode === 'multiplayer') {
      dom.customTextPanel.classList.add('hidden');
      multiplayer.setSubmode(raceSubmode || multiplayer.state.submode || 'ai');
    } else {
      dom.customTextPanel.classList.add('hidden');
      engine.resetGame();
    }
  }

  dom.modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => selectMode(btn.dataset.mode));
  });

  if (dom.entrySingleBtn) {
    dom.entrySingleBtn.addEventListener('click', () => setAppView('single'));
  }
  if (dom.entryMultiBtn) {
    dom.entryMultiBtn.addEventListener('click', () => setAppView('race', 'ai'));
  }
  if (dom.brandHomeBtn) {
    dom.brandHomeBtn.addEventListener('click', () => setAppView('entry'));
  }
  if (dom.navSingleBtn) {
    dom.navSingleBtn.addEventListener('click', () => setAppView('single'));
  }
  if (dom.navRaceBtn) {
    dom.navRaceBtn.addEventListener('click', () => setAppView('race'));
  }

  dom.editCustomBtn.addEventListener('click', () => {
    dom.customTextarea.value = state.customText;
    dom.customTextError.classList.add('hidden');
    dom.customTextPanel.classList.remove('hidden');
    dom.customTextarea.focus();
  });

  dom.closeCustomBtn.addEventListener('click', () => {
    dom.customTextPanel.classList.add('hidden');
    engine.focusInput();
  });

  dom.applyCustomBtn.addEventListener('click', () => {
    const text = dom.customTextarea.value.trim();
    const words = text.split(/\s+/).filter(Boolean);
    if (words.length < 3) {
      dom.customTextError.classList.remove('hidden');
      return;
    }
    dom.customTextError.classList.add('hidden');
    state.customText = text;
    engine.persistPrefs();
    dom.customTextPanel.classList.add('hidden');
    engine.resetGame();
  });

  dom.timeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const newDuration = parseInt(btn.dataset.time, 10);
      if (!newDuration || newDuration === state.duration) {
        engine.focusInput();
        return;
      }
      state.duration = newDuration;
      dom.timeButtons.forEach((b) => b.classList.toggle('active', b === btn));
      engine.resetGame();
    });
  });

  dom.wordsButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const count = parseInt(btn.dataset.words, 10);
      if (!count || count === state.wordTarget) {
        engine.focusInput();
        return;
      }
      state.wordTarget = count;
      dom.wordsButtons.forEach((b) => b.classList.toggle('active', b === btn));
      engine.resetGame();
    });
  });

  dom.quoteButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.quote;
      if (!filter || filter === state.quoteFilter) {
        engine.focusInput();
        return;
      }
      state.quoteFilter = filter;
      dom.quoteButtons.forEach((b) => b.classList.toggle('active', b === btn));
      engine.resetGame();
    });
  });

  dom.codeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const lang = btn.dataset.code;
      if (!lang || lang === state.codeLang) {
        engine.focusInput();
        return;
      }
      state.codeLang = lang;
      dom.codeButtons.forEach((b) => b.classList.toggle('active', b === btn));
      engine.resetGame();
    });
  });

  dom.modPunctuation.addEventListener('click', () => {
    state.includePunctuation = !state.includePunctuation;
    dom.modPunctuation.classList.toggle('active', state.includePunctuation);
    engine.resetGame();
  });

  dom.modNumbers.addEventListener('click', () => {
    state.includeNumbers = !state.includeNumbers;
    dom.modNumbers.classList.toggle('active', state.includeNumbers);
    engine.resetGame();
  });

  dom.clearHistoryBtn.addEventListener('click', () => {
    engine.renderHistory(Storage.clearHistory());
    engine.focusInput();
  });

  window.addEventListener('resize', () => {
    if (appView !== 'entry' && state.status !== 'finished') {
      engine.updateCaretPosition();
      engine.updateGhostCaret();
    }
  });

  const installBtn = document.getElementById('install-app-btn');
  let deferredInstallPrompt = null;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (installBtn) installBtn.classList.remove('hidden');
  });

  if (installBtn) {
    installBtn.addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      try {
        await deferredInstallPrompt.userChoice;
      } catch (_) {}
      deferredInstallPrompt = null;
      installBtn.classList.add('hidden');
    });
  }

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    if (installBtn) installBtn.classList.add('hidden');
  });

  window.addEventListener('load', () => {
    engine.init();
    const inviteRoom = multiplayer.init();
    if (inviteRoom) {
      setAppView('race', 'room');
    } else {
      setAppView('entry');
    }

    if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  });
})();
