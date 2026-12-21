// Entry point: DOM wiring and UI event bindings
(function () {
  'use strict';

  const { Audio, createEngine } = window.TypingRush;

  const dom = {
    timeButtons: document.querySelectorAll('.time-btn'),
    soundToggle: document.getElementById('sound-toggle'),
    soundIconOn: document.getElementById('sound-icon-on'),
    soundIconOff: document.getElementById('sound-icon-off'),
    statTime: document.getElementById('stat-time'),
    statWpm: document.getElementById('stat-wpm'),
    statAcc: document.getElementById('stat-acc'),
    typingStage: document.getElementById('typing-stage'),
    wordsViewport: document.getElementById('words-viewport'),
    wordsContainer: document.getElementById('words-container'),
    caret: document.getElementById('caret'),
    typingInput: document.getElementById('typing-input'),
    focusOverlay: document.getElementById('focus-overlay'),
    statusDot: document.getElementById('status-dot'),
    statusText: document.getElementById('status-text'),
    restartBtn: document.getElementById('restart-btn'),
    resultsPanel: document.getElementById('results-panel'),
    newBestBadge: document.getElementById('new-best-badge'),
    resWpm: document.getElementById('res-wpm'),
    resAcc: document.getElementById('res-acc'),
    resCorrect: document.getElementById('res-correct'),
    resIncorrect: document.getElementById('res-incorrect'),
    resBest: document.getElementById('res-best'),
    playAgainBtn: document.getElementById('play-again-btn'),
    footerDuration: document.getElementById('footer-duration'),
    footerBest: document.getElementById('footer-best')
  };

  const engine = createEngine(dom);

  dom.typingInput.addEventListener('input', engine.handleInput);

  dom.typingInput.addEventListener('blur', () => {
    if (engine.getStatus() !== 'finished') {
      dom.focusOverlay.classList.remove('hidden');
    }
  });

  dom.typingInput.addEventListener('focus', () => {
    dom.focusOverlay.classList.add('hidden');
  });

  dom.wordsViewport.addEventListener('click', engine.focusInput);
  dom.focusOverlay.addEventListener('click', engine.focusInput);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      engine.resetGame();
      return;
    }

    if (engine.getStatus() === 'finished' && e.key === 'Enter') {
      e.preventDefault();
      engine.resetGame();
      return;
    }

    if (
      engine.getStatus() !== 'finished' &&
      document.activeElement !== dom.typingInput &&
      e.key.length === 1 &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey
    ) {
      engine.focusInput();
    }
  });

  dom.restartBtn.addEventListener('click', engine.resetGame);
  dom.playAgainBtn.addEventListener('click', engine.resetGame);

  dom.timeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const duration = parseInt(btn.dataset.time, 10);
      dom.timeButtons.forEach((b) => b.classList.toggle('active', b === btn));
      engine.setDuration(duration);
    });
  });

  dom.soundToggle.addEventListener('click', () => {
    const isOn = Audio.toggle();
    dom.soundIconOn.classList.toggle('hidden', !isOn);
    dom.soundIconOff.classList.toggle('hidden', isOn);
    engine.focusInput();
  });

  window.addEventListener('resize', () => {
    if (engine.getStatus() !== 'finished') {
      engine.updateCaretPosition();
    }
  });

  window.addEventListener('load', engine.resetGame);
})();
