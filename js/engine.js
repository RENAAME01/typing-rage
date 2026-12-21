// Core typing engine: state, word stream, caret tracking, metrics, and timer
window.TypingRush = window.TypingRush || {};

window.TypingRush.createEngine = function (dom) {
  'use strict';

  const { CONFIG, WORD_BANK, Audio, Storage } = window.TypingRush;

  const state = {
    duration: CONFIG.defaultDuration,
    timeLeft: CONFIG.defaultDuration,
    status: 'idle', // 'idle' | 'running' | 'finished'
    words: [],
    wordIndex: 0,
    typedWords: [],
    currentInput: '',
    totalKeystrokes: 0,
    correctKeystrokes: 0,
    startTime: null,
    timerId: null,
    lineOffset: 0
  };

  function generateWords(count) {
    const list = [];
    let lastWord = '';

    for (let i = 0; i < count; i++) {
      let pick = WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)];
      if (pick === lastWord) {
        pick = WORD_BANK[(WORD_BANK.indexOf(pick) + 1) % WORD_BANK.length];
      }
      list.push(pick);
      lastWord = pick;
    }
    return list;
  }

  function createWordElement(word, index) {
    const wordEl = document.createElement('div');
    wordEl.className = 'word';
    wordEl.dataset.index = String(index);

    for (let i = 0; i < word.length; i++) {
      const span = document.createElement('span');
      span.className = 'letter';
      span.textContent = word[i];
      wordEl.appendChild(span);
    }
    return wordEl;
  }

  function appendWords(count) {
    const startIdx = state.words.length;
    const newWords = generateWords(count);
    const frag = document.createDocumentFragment();

    newWords.forEach((word, idx) => {
      state.words.push(word);
      state.typedWords.push('');
      frag.appendChild(createWordElement(word, startIdx + idx));
    });

    dom.wordsContainer.appendChild(frag);
  }

  function updateCaretPosition() {
    const wordEl = dom.wordsContainer.children[state.wordIndex];
    if (!wordEl) return;

    const wordTopInContainer = wordEl.offsetTop;
    const lineHeight = wordEl.offsetHeight || 36;
    const targetOffset = Math.max(0, wordTopInContainer - lineHeight - 6);

    if (targetOffset !== state.lineOffset) {
      state.lineOffset = targetOffset;
      dom.wordsContainer.style.transform = `translateY(-${state.lineOffset}px)`;
    }

    const typedLen = Math.min(
      state.currentInput.length,
      state.words[state.wordIndex].length + CONFIG.maxExtraChars
    );
    const allSpans = wordEl.querySelectorAll('.letter');

    let caretLeft = wordEl.offsetLeft;
    const caretTop = wordEl.offsetTop - state.lineOffset + 4;

    if (typedLen === 0) {
      caretLeft = wordEl.offsetLeft;
    } else if (typedLen < allSpans.length) {
      const nextSpan = allSpans[typedLen];
      caretLeft = wordEl.offsetLeft + nextSpan.offsetLeft;
    } else {
      const lastSpan = allSpans[allSpans.length - 1];
      caretLeft = wordEl.offsetLeft + lastSpan.offsetLeft + lastSpan.offsetWidth;
    }

    dom.caret.style.left = `${caretLeft}px`;
    dom.caret.style.top = `${caretTop}px`;
  }

  function renderCurrentWord() {
    const wordEl = dom.wordsContainer.children[state.wordIndex];
    if (!wordEl) return;

    const target = state.words[state.wordIndex];
    const typed = state.currentInput;

    wordEl.querySelectorAll('.letter.extra').forEach((el) => el.remove());

    const letterSpans = wordEl.querySelectorAll('.letter');
    let hasError = false;

    for (let i = 0; i < target.length; i++) {
      const span = letterSpans[i];
      if (i < typed.length) {
        if (typed[i] === target[i]) {
          span.className = 'letter correct';
        } else {
          span.className = 'letter incorrect';
          hasError = true;
        }
      } else {
        span.className = 'letter';
      }
    }

    if (typed.length > target.length) {
      hasError = true;
      const extraStr = typed.slice(target.length, target.length + CONFIG.maxExtraChars);
      for (let i = 0; i < extraStr.length; i++) {
        const extraSpan = document.createElement('span');
        extraSpan.className = 'letter extra';
        extraSpan.textContent = extraStr[i];
        wordEl.appendChild(extraSpan);
      }
    }

    wordEl.classList.toggle('has-error', hasError);
    updateCaretPosition();
  }

  function computeMetrics() {
    const elapsedMs = state.startTime ? Date.now() - state.startTime : 0;
    const elapsedMin = Math.max(elapsedMs / 60000, 1 / 60);

    let correct = 0;
    let incorrect = 0;

    for (let w = 0; w < state.wordIndex; w++) {
      const target = state.words[w];
      const typed = state.typedWords[w] || '';
      const maxLen = Math.max(target.length, typed.length);

      for (let i = 0; i < maxLen; i++) {
        if (i < target.length && i < typed.length && typed[i] === target[i]) {
          correct++;
        } else {
          incorrect++;
        }
      }

      if (typed === target) {
        correct++;
      } else {
        incorrect++;
      }
    }

    const curTarget = state.words[state.wordIndex] || '';
    const curTyped = state.currentInput;
    for (let i = 0; i < curTyped.length; i++) {
      if (i < curTarget.length && curTyped[i] === curTarget[i]) {
        correct++;
      } else {
        incorrect++;
      }
    }

    const wpm = state.status === 'idle' ? 0 : Math.round((correct / 5) / elapsedMin);
    const accuracy = state.totalKeystrokes > 0
      ? Math.round((state.correctKeystrokes / state.totalKeystrokes) * 100)
      : 100;

    return {
      wpm: Math.max(0, wpm),
      accuracy: Math.max(0, Math.min(100, accuracy)),
      correct,
      incorrect
    };
  }

  function updateLiveHud() {
    const { wpm, accuracy } = computeMetrics();
    dom.statTime.textContent = String(state.timeLeft);
    dom.statWpm.textContent = String(wpm);
    dom.statAcc.textContent = `${accuracy}%`;
  }

  function finishGame() {
    clearInterval(state.timerId);
    state.timerId = null;
    state.status = 'finished';

    const { wpm, accuracy, correct, incorrect } = computeMetrics();
    const prevBest = Storage.getBestWpm(state.duration);
    const isNewBest = wpm > prevBest && wpm > 0;
    const bestWpm = isNewBest ? wpm : prevBest;

    if (isNewBest) {
      Storage.saveBestWpm(state.duration, bestWpm);
    }

    dom.resWpm.textContent = String(wpm);
    dom.resAcc.textContent = `${accuracy}%`;
    dom.resCorrect.textContent = String(correct);
    dom.resIncorrect.textContent = String(incorrect);
    dom.resBest.textContent = String(bestWpm);
    dom.newBestBadge.classList.toggle('hidden', !isNewBest);
    dom.footerBest.textContent = String(bestWpm);

    dom.typingStage.classList.add('hidden');
    dom.resultsPanel.classList.remove('hidden');
    dom.typingInput.blur();
  }

  function startTimer() {
    if (state.status === 'running') return;
    state.status = 'running';
    state.startTime = Date.now();

    dom.caret.classList.remove('blink');
    dom.statusDot.className = 'w-2 h-2 rounded-full bg-emerald-400 animate-pulse';
    dom.statusText.textContent = 'Typing... keep your rhythm!';

    clearInterval(state.timerId);
    state.timerId = setInterval(() => {
      const elapsedSec = Math.floor((Date.now() - state.startTime) / 1000);
      state.timeLeft = Math.max(0, state.duration - elapsedSec);
      updateLiveHud();

      if (state.timeLeft <= 0) {
        finishGame();
      }
    }, 200);
  }

  function focusInput() {
    if (state.status === 'finished') return;
    dom.typingInput.focus({ preventScroll: true });
    dom.focusOverlay.classList.add('hidden');
  }

  function resetGame() {
    clearInterval(state.timerId);
    state.timerId = null;

    state.status = 'idle';
    state.timeLeft = state.duration;
    state.words = [];
    state.typedWords = [];
    state.wordIndex = 0;
    state.currentInput = '';
    state.totalKeystrokes = 0;
    state.correctKeystrokes = 0;
    state.startTime = null;
    state.lineOffset = 0;

    dom.wordsContainer.innerHTML = '';
    dom.wordsContainer.style.transform = 'translateY(0px)';
    appendWords(CONFIG.initialWordCount);

    dom.typingInput.value = '';
    dom.caret.classList.add('blink');
    dom.statusDot.className = 'w-2 h-2 rounded-full bg-slate-600';
    dom.statusText.textContent = 'Start typing to begin the timer';

    dom.resultsPanel.classList.add('hidden');
    dom.typingStage.classList.remove('hidden');

    dom.footerDuration.textContent = String(state.duration);
    dom.footerBest.textContent = String(Storage.getBestWpm(state.duration));

    updateLiveHud();
    requestAnimationFrame(() => {
      updateCaretPosition();
      focusInput();
    });
  }

  function setDuration(newDuration) {
    if (!newDuration || newDuration === state.duration) {
      focusInput();
      return;
    }
    state.duration = newDuration;
    resetGame();
  }

  function handleInput() {
    if (state.status === 'finished') return;

    const val = dom.typingInput.value;

    // Advance to next word on space
    if (val.endsWith(' ')) {
      const trimmed = val.trim();
      if (trimmed.length === 0) {
        dom.typingInput.value = '';
        return;
      }

      if (state.status === 'idle') {
        startTimer();
      }

      const target = state.words[state.wordIndex];
      state.typedWords[state.wordIndex] = trimmed;

      const wordEl = dom.wordsContainer.children[state.wordIndex];
      if (wordEl) {
        wordEl.classList.toggle('has-error', trimmed !== target);
      }

      state.totalKeystrokes++;
      if (trimmed === target) {
        state.correctKeystrokes++;
        Audio.playKeySound(false);
      } else {
        Audio.playKeySound(true);
      }

      state.wordIndex++;
      state.currentInput = '';
      dom.typingInput.value = '';

      if (state.words.length - state.wordIndex < CONFIG.appendWordThreshold) {
        appendWords(CONFIG.appendWordBatch);
      }

      updateCaretPosition();
      updateLiveHud();
      return;
    }

    if (state.status === 'idle' && val.length > 0) {
      startTimer();
    }

    const prevLen = state.currentInput.length;
    const target = state.words[state.wordIndex] || '';
    const clamped = val.slice(0, target.length + CONFIG.maxExtraChars);

    if (clamped.length > prevLen) {
      const newCharIdx = clamped.length - 1;
      const typedChar = clamped[newCharIdx];
      const isMatch = newCharIdx < target.length && typedChar === target[newCharIdx];

      state.totalKeystrokes++;
      if (isMatch) {
        state.correctKeystrokes++;
      }
      Audio.playKeySound(!isMatch);
    } else if (clamped.length < prevLen) {
      Audio.playKeySound(false);
    }

    state.currentInput = clamped;
    if (dom.typingInput.value !== clamped) {
      dom.typingInput.value = clamped;
    }

    renderCurrentWord();
    updateLiveHud();
  }

  function getStatus() {
    return state.status;
  }

  return {
    resetGame,
    setDuration,
    handleInput,
    focusInput,
    updateCaretPosition,
    getStatus
  };
};
