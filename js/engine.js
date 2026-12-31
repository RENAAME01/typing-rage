window.TypingRage = window.TypingRage || {};

window.TypingRage.createEngine = function (dom) {
  'use strict';

  const { CONFIG, WORD_BANK, QUOTES, CODE_SNIPPETS, Storage, Audio, Charts } = window.TypingRage;

  const state = {
    mode: CONFIG.defaultMode,
    duration: CONFIG.defaultDuration,
    wordTarget: CONFIG.defaultWordTarget,
    quoteFilter: CONFIG.defaultQuoteFilter,
    codeLang: CONFIG.defaultCodeLang,
    customText: CONFIG.defaultCustomText,
    isDrillRound: false,
    drillWords: [],
    includePunctuation: false,
    includeNumbers: false,
    currentCaption: '',
    timeLeft: CONFIG.defaultDuration,
    elapsedSeconds: 0,
    status: 'idle',
    words: [],
    wordIndex: 0,
    typedWords: [],
    currentInput: '',
    totalKeystrokes: 0,
    correctKeystrokes: 0,
    streak: 0,
    maxStreak: 0,
    wpmTimeline: [],
    mistakeCounts: {},
    missedWords: [],
    startTime: null,
    timerId: null,
    ghostTimerId: null,
    lineOffset: 0,
    theme: 'dark',
    caretStyle: 'line',
    soundPack: 'thock',
    lastActiveSoundPack: 'thock',
    ghostMode: 'off',
    activeGhostWpm: 0,
    mpLocked: false,
    mpWords: [],
    mpSubmode: 'ai',
    onMpProgress: null,
    onMpFinish: null
  };

  function persistPrefs() {
    Storage.savePrefs({
      theme: state.theme,
      caretStyle: state.caretStyle,
      soundPack: state.soundPack,
      ghostMode: state.ghostMode,
      customText: state.customText
    });
  }

  function getModeKey() {
    if (state.isDrillRound) return 'drill';
    if (state.mode === 'multiplayer') {
      if (state.mpSubmode === 'ai') return 'race_ai';
      if (state.mpSubmode === 'ghost') return 'race_ghost';
      return 'multiplayer';
    }
    if (state.mode === 'time') return `time_${state.duration}`;
    if (state.mode === 'words') return `words_${state.wordTarget}`;
    if (state.mode === 'quote') return `quote_${state.quoteFilter}`;
    if (state.mode === 'code') return `code_${state.codeLang}`;
    return 'custom';
  }

  function getModeDisplayName() {
    if (state.isDrillRound) return 'Missed Drill';
    if (state.mode === 'multiplayer') {
      if (state.mpSubmode === 'ai') return 'Race (AI)';
      if (state.mpSubmode === 'ghost') return 'Race (Ghost)';
      return 'Race (Room)';
    }
    if (state.mode === 'time') return `${state.duration}s`;
    if (state.mode === 'words') return `${state.wordTarget} words`;
    if (state.mode === 'quote') return `Quote (${state.quoteFilter})`;
    if (state.mode === 'code') return `Code (${state.codeLang.toUpperCase()})`;
    return 'Custom';
  }

  function renderHistory(items) {
    if (!items || items.length === 0) {
      dom.historyPanel.classList.add('hidden');
      dom.historyList.innerHTML = '';
      return;
    }

    dom.historyPanel.classList.remove('hidden');
    dom.historyList.innerHTML = '';

    items.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'surface-elevated rounded-lg px-3 py-2 flex items-center justify-between sm:flex-col sm:items-start gap-1';
      card.innerHTML = `
        <span class="text-[11px] text-dim">${item.mode}</span>
        <div class="flex items-baseline gap-2">
          <span class="font-mono-code font-bold text-sm text-accent">${item.wpm} <span class="text-[10px] font-normal text-dim">wpm</span></span>
          <span class="font-mono-code text-xs text-sub">${item.acc}%</span>
        </div>
      `;
      dom.historyList.appendChild(card);
    });
  }

  function resolveGhostWpm() {
    if (state.mode === 'multiplayer') return 0;
    if (state.ghostMode === 'off') return 0;
    if (state.ghostMode === 'pb') {
      const pb = Storage.getBestWpm(getModeKey());
      return pb > 0 ? pb : 50;
    }
    return parseInt(state.ghostMode, 10) || 60;
  }

  function updateGhostBadge() {
    const wpm = resolveGhostWpm();
    state.activeGhostWpm = wpm;
    if (wpm > 0) {
      const tag = state.ghostMode === 'pb' ? `Ghost PB: ${wpm} WPM` : `Ghost: ${wpm} WPM`;
      dom.ghostBadgeText.textContent = tag;
      dom.ghostActiveBadge.classList.remove('hidden');
      dom.ghostCaret.setAttribute('data-label', `${wpm}`);
    } else {
      dom.ghostActiveBadge.classList.add('hidden');
      dom.ghostCaret.classList.add('hidden');
    }
  }

  function applyTheme(theme) {
    const valid = ['dark', 'light', 'nord', 'matrix', 'dracula'];
    state.theme = valid.includes(theme) ? theme : 'dark';
    document.documentElement.setAttribute('data-theme', state.theme);

    const isLight = state.theme === 'light';
    dom.themeIconSun.classList.toggle('hidden', isLight);
    dom.themeIconMoon.classList.toggle('hidden', !isLight);
    dom.themeLabel.textContent = state.theme.charAt(0).toUpperCase() + state.theme.slice(1);

    dom.themeChoiceBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.themeChoice === state.theme);
    });
    persistPrefs();
  }

  function applyCaretStyle(style) {
    const valid = ['line', 'block', 'underline'];
    state.caretStyle = valid.includes(style) ? style : 'line';
    dom.caret.classList.remove('caret-line', 'caret-block', 'caret-underline');
    dom.caret.classList.add(`caret-${state.caretStyle}`);
    dom.caretBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.caret === state.caretStyle);
    });
    persistPrefs();
  }

  function applySoundPack(pack) {
    const valid = ['thock', 'clicky', 'soft', 'off'];
    state.soundPack = valid.includes(pack) ? pack : 'thock';
    if (state.soundPack !== 'off') {
      state.lastActiveSoundPack = state.soundPack;
    }
    Audio.setPack(state.soundPack);

    const isMuted = state.soundPack === 'off';
    dom.soundIconOn.classList.toggle('hidden', isMuted);
    dom.soundIconOff.classList.toggle('hidden', !isMuted);
    dom.soundPackBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.sound === state.soundPack);
    });
    persistPrefs();
  }

  function applyGhostMode(mode) {
    const valid = ['off', 'pb', '50', '75', '100'];
    state.ghostMode = valid.includes(mode) ? mode : 'off';
    dom.ghostBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.ghost === state.ghostMode);
    });
    updateGhostBadge();
    persistPrefs();
  }

  function generateWords(count) {
    const list = [];
    let lastWord = '';
    let capitalizeNext = state.includePunctuation;
    const punctEndings = ['.', ',', '.', ',', '?', '!'];

    for (let i = 0; i < count; i++) {
      let word = '';
      if (state.includeNumbers && Math.random() < 0.14) {
        word = String(Math.floor(Math.random() * 990) + 10);
      } else {
        let pick = WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)];
        if (pick === lastWord) {
          pick = WORD_BANK[(WORD_BANK.indexOf(pick) + 1) % WORD_BANK.length];
        }
        word = pick;
        lastWord = pick;
      }

      if (state.includePunctuation) {
        if (capitalizeNext && /^[a-z]/.test(word)) {
          word = word[0].toUpperCase() + word.slice(1);
          capitalizeNext = false;
        }
        if (Math.random() < 0.16 && i < count - 1) {
          const p = punctEndings[Math.floor(Math.random() * punctEndings.length)];
          word += p;
          if (p === '.' || p === '?' || p === '!') {
            capitalizeNext = true;
          }
        }
      }
      list.push(word);
    }
    return list;
  }

  function pickQuoteWords() {
    const pool = state.quoteFilter === 'all'
      ? QUOTES
      : QUOTES.filter((q) => q.len === state.quoteFilter);
    const chosen = pool[Math.floor(Math.random() * pool.length)] || QUOTES[0];
    state.currentCaption = `— ${chosen.author}`;
    return chosen.text.split(/\s+/).filter(Boolean);
  }

  function pickCodeWords() {
    const pool = CODE_SNIPPETS[state.codeLang] || CODE_SNIPPETS.js;
    const snippet = pool[Math.floor(Math.random() * pool.length)];
    state.currentCaption = `Code Snippet • ${state.codeLang.toUpperCase()}`;
    return snippet.split(/\s+/).filter(Boolean);
  }

  function buildDrillWords(missedList) {
    const unique = Array.from(new Set(missedList)).filter(Boolean);
    if (unique.length === 0) return generateWords(20);
    const out = [];
    const targetCount = Math.max(15, Math.min(30, unique.length * 3));
    for (let i = 0; i < targetCount; i++) {
      out.push(unique[i % unique.length]);
    }
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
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

  function appendWordsList(newWords) {
    const startIdx = state.words.length;
    const frag = document.createDocumentFragment();

    newWords.forEach((w, idx) => {
      state.words.push(w);
      state.typedWords.push('');
      frag.appendChild(createWordElement(w, startIdx + idx));
    });

    dom.wordsContainer.appendChild(frag);
  }

  function getPositionForCharOffset(globalCharOffset) {
    let remaining = Math.max(0, Math.floor(globalCharOffset));
    for (let w = 0; w < state.words.length; w++) {
      const wordLen = state.words[w].length;
      const wordEl = dom.wordsContainer.children[w];
      if (!wordEl) break;

      if (remaining <= wordLen) {
        const spans = wordEl.querySelectorAll('.letter');
        let left = wordEl.offsetLeft;
        if (remaining > 0 && remaining < spans.length) {
          left = wordEl.offsetLeft + spans[remaining].offsetLeft;
        } else if (remaining >= spans.length && spans.length > 0) {
          const last = spans[spans.length - 1];
          left = wordEl.offsetLeft + last.offsetLeft + last.offsetWidth;
        }
        const top = wordEl.offsetTop - state.lineOffset + 4;
        return { left, top, visible: top >= -10 && top <= dom.wordsViewport.clientHeight - 6 };
      }
      remaining -= (wordLen + 1);
    }
    return null;
  }

  function updateGhostCaret() {
    if (state.activeGhostWpm <= 0 || state.status !== 'running' || !state.startTime) {
      dom.ghostCaret.classList.add('hidden');
      return;
    }

    const elapsedSec = (Date.now() - state.startTime) / 1000;
    const charsTypedByGhost = (state.activeGhostWpm * 5 / 60) * elapsedSec;
    const pos = getPositionForCharOffset(charsTypedByGhost);

    if (!pos || !pos.visible) {
      dom.ghostCaret.classList.add('hidden');
      return;
    }

    dom.ghostCaret.classList.remove('hidden');
    dom.ghostCaret.style.left = `${pos.left}px`;
    dom.ghostCaret.style.top = `${pos.top}px`;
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
      if (typed === target) correct++;
      else incorrect++;
    }

    const curTarget = state.words[state.wordIndex] || '';
    const curTyped = state.currentInput;
    for (let i = 0; i < curTyped.length; i++) {
      if (i < curTarget.length && curTyped[i] === curTarget[i]) correct++;
      else incorrect++;
    }

    const netWpm = state.status === 'idle' ? 0 : Math.round((correct / 5) / elapsedMin);
    const rawWpm = state.status === 'idle' ? 0 : Math.round((state.totalKeystrokes / 5) / elapsedMin);
    const accuracy = state.totalKeystrokes > 0
      ? Math.round((state.correctKeystrokes / state.totalKeystrokes) * 100)
      : 100;

    return {
      wpm: Math.max(0, netWpm),
      rawWpm: Math.max(0, rawWpm),
      accuracy: Math.max(0, Math.min(100, accuracy)),
      correct,
      incorrect
    };
  }

  function computeConsistency(samples) {
    if (!samples || samples.length < 2) return 100;
    const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
    if (mean <= 0) return 0;
    const variance = samples.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / samples.length;
    const cv = Math.sqrt(variance) / mean;
    return Math.max(0, Math.min(100, Math.round((1 - cv) * 100)));
  }

  function updateProgress() {
    let pct = 0;
    if (state.mode === 'time' && !state.isDrillRound) {
      const elapsed = state.duration - state.timeLeft;
      pct = state.duration > 0 ? (elapsed / state.duration) * 100 : 0;
    } else {
      const total = state.words.length || 1;
      pct = (state.wordIndex / total) * 100;
    }
    dom.progressBar.style.width = `${Math.max(0, Math.min(100, pct))}%`;
  }

  function updateLiveHud() {
    const { wpm, accuracy } = computeMetrics();
    if (state.mode === 'time' && !state.isDrillRound) {
      dom.statPrimaryLabel.textContent = 'Time';
      dom.statTime.textContent = String(state.timeLeft);
    } else {
      dom.statPrimaryLabel.textContent = 'Words';
      dom.statTime.textContent = `${state.wordIndex}/${state.words.length}`;
    }
    dom.statWpm.textContent = String(wpm);
    dom.statAcc.textContent = `${accuracy}%`;
    dom.statStreak.textContent = String(state.streak);
    updateProgress();
  }

  function finishGame() {
    clearInterval(state.timerId);
    clearInterval(state.ghostTimerId);
    state.timerId = null;
    state.ghostTimerId = null;
    state.status = 'finished';
    dom.ghostCaret.classList.add('hidden');

    const { wpm, rawWpm, accuracy, correct, incorrect } = computeMetrics();
    if (state.wpmTimeline.length === 0 || state.wpmTimeline[state.wpmTimeline.length - 1] !== wpm) {
      state.wpmTimeline.push(wpm);
    }

    const consistency = computeConsistency(state.wpmTimeline);
    const modeKey = getModeKey();
    const prevBest = Storage.getBestWpm(modeKey);
    const isNewBest = !state.isDrillRound && wpm > prevBest && wpm > 0;
    const bestWpm = isNewBest ? wpm : prevBest;

    if (isNewBest) {
      Storage.saveBestWpm(modeKey, bestWpm);
    }

    let ghostText = '';
    if (state.activeGhostWpm > 0) {
      const diff = wpm - state.activeGhostWpm;
      ghostText = diff >= 0
        ? `Beat Ghost (+${diff} WPM)`
        : `Behind Ghost (${diff} WPM)`;
      dom.ghostResultBadge.textContent = ghostText;
      dom.ghostResultBadge.classList.remove('hidden');
    } else {
      dom.ghostResultBadge.classList.add('hidden');
    }

    const modeLabel = getModeDisplayName();
    state.lastResult = {
      modeLabel,
      wpm,
      rawWpm,
      accuracy,
      consistency,
      correct,
      incorrect,
      maxStreak: state.maxStreak,
      bestWpm,
      isNewBest,
      ghostText,
      wpmTimeline: state.wpmTimeline.slice(),
      dateLabel: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    };

    dom.resModeLabel.textContent = `${modeLabel} — Complete`;
    dom.resWpm.textContent = String(wpm);
    dom.resAcc.textContent = `${accuracy}%`;
    dom.resRaw.textContent = String(rawWpm);
    dom.resConsistency.textContent = `${consistency}%`;
    dom.resCorrect.textContent = String(correct);
    dom.resIncorrect.textContent = String(incorrect);
    dom.resStreak.textContent = String(state.maxStreak);
    dom.resBest.textContent = String(bestWpm);
    dom.newBestBadge.classList.toggle('hidden', !isNewBest);
    dom.footerBest.textContent = String(bestWpm);

    const uniqueMissed = Array.from(new Set(state.missedWords));
    dom.practiceMissedBtn.classList.toggle('hidden', uniqueMissed.length === 0);

    Charts.renderWpmChart(dom.wpmChart, dom.chartPeakLabel, state.wpmTimeline);
    Charts.renderKeyboardHeatmap(dom.keyboardHeatmap, dom.weakKeysSummary, state.mistakeCounts);

    const updatedHistory = Storage.addHistoryEntry({
      mode: modeLabel,
      wpm,
      acc: accuracy
    });
    renderHistory(updatedHistory);

    if (state.mode === 'multiplayer' && typeof state.onMpFinish === 'function') {
      state.onMpFinish({ wpm, acc: accuracy });
    }

    dom.typingStage.classList.add('hidden');
    dom.resultsPanel.classList.remove('hidden');
    dom.typingInput.blur();
  }

  function startTimer() {
    if (state.status === 'running') return;
    state.status = 'running';
    state.startTime = Date.now();
    state.elapsedSeconds = 0;
    state.wpmTimeline = [];

    dom.caret.classList.remove('blink');
    dom.statusDot.className = 'w-2 h-2 rounded-full bg-emerald-400 animate-pulse';
    dom.statusText.textContent = 'Typing... keep your rhythm!';

    clearInterval(state.timerId);
    state.timerId = setInterval(() => {
      const sec = Math.floor((Date.now() - state.startTime) / 1000);
      if (sec > state.elapsedSeconds) {
        state.elapsedSeconds = sec;
        const { wpm } = computeMetrics();
        state.wpmTimeline.push(wpm);
      }

      if (state.mode === 'time' && !state.isDrillRound) {
        state.timeLeft = Math.max(0, state.duration - sec);
        updateLiveHud();
        if (state.timeLeft <= 0) finishGame();
      } else {
        updateLiveHud();
      }
    }, 200);

    clearInterval(state.ghostTimerId);
    if (state.activeGhostWpm > 0) {
      updateGhostCaret();
      state.ghostTimerId = setInterval(updateGhostCaret, 140);
    }
  }

  function updateToolbarVisibility() {
    const isMp = state.mode === 'multiplayer';
    if (dom.spToolbar) dom.spToolbar.classList.toggle('hidden', isMp);
    dom.optsTime.classList.toggle('hidden', state.mode !== 'time');
    dom.optsWords.classList.toggle('hidden', state.mode !== 'words');
    dom.optsQuote.classList.toggle('hidden', state.mode !== 'quote');
    dom.optsCode.classList.toggle('hidden', state.mode !== 'code');
    dom.optsCustom.classList.toggle('hidden', state.mode !== 'custom');
    if (dom.optsMultiplayer) dom.optsMultiplayer.classList.toggle('hidden', !isMp);
    if (dom.mpPanel) dom.mpPanel.classList.toggle('hidden', !isMp);
    dom.modifierGroup.classList.toggle('hidden', state.mode !== 'time' && state.mode !== 'words');
  }

  function focusInput() {
    if (state.status === 'finished') return;
    if (state.mode === 'multiplayer' && state.mpLocked) return;
    if (!dom.customTextPanel.classList.contains('hidden')) return;
    dom.typingInput.focus({ preventScroll: true });
    dom.focusOverlay.classList.add('hidden');
  }

  function resetGame(options) {
    const opts = options || {};
    clearInterval(state.timerId);
    clearInterval(state.ghostTimerId);
    state.timerId = null;
    state.ghostTimerId = null;

    state.isDrillRound = Boolean(opts.drill);
    state.status = 'idle';
    state.timeLeft = state.duration;
    state.elapsedSeconds = 0;
    state.words = [];
    state.typedWords = [];
    state.wordIndex = 0;
    state.currentInput = '';
    state.totalKeystrokes = 0;
    state.correctKeystrokes = 0;
    state.streak = 0;
    state.maxStreak = 0;
    state.wpmTimeline = [];
    state.mistakeCounts = {};
    state.missedWords = [];
    state.startTime = null;
    state.lineOffset = 0;
    state.currentCaption = '';

    dom.wordsContainer.innerHTML = '';
    dom.wordsContainer.style.transform = 'translateY(0px)';
    dom.ghostCaret.classList.add('hidden');
    dom.drillBadge.classList.toggle('hidden', !state.isDrillRound);

    state.mpLocked = state.mode === 'multiplayer' && !opts.mpUnlocked;

    if (state.isDrillRound) {
      appendWordsList(buildDrillWords(state.drillWords));
      dom.quoteAuthor.classList.add('hidden');
    } else if (state.mode === 'multiplayer') {
      const fallbackWords = state.mpSubmode === 'room'
        ? ['Waiting', 'for', 'host', 'to', 'start', 'the', 'race...']
        : ['Pick', 'your', 'car', 'and', 'click', 'Start', 'Race...'];
      const raceWords = Array.isArray(opts.mpWords) && opts.mpWords.length > 0
        ? opts.mpWords
        : (state.mpWords.length > 0 ? state.mpWords : fallbackWords);
      appendWordsList(raceWords);
      dom.quoteAuthor.classList.add('hidden');
    } else if (state.mode === 'time') {
      appendWordsList(generateWords(CONFIG.initialWordCount));
      dom.quoteAuthor.classList.add('hidden');
    } else if (state.mode === 'words') {
      appendWordsList(generateWords(state.wordTarget));
      dom.quoteAuthor.classList.add('hidden');
    } else if (state.mode === 'quote') {
      appendWordsList(pickQuoteWords());
      dom.quoteAuthor.textContent = state.currentCaption;
      dom.quoteAuthor.classList.remove('hidden');
    } else if (state.mode === 'code') {
      appendWordsList(pickCodeWords());
      dom.quoteAuthor.textContent = state.currentCaption;
      dom.quoteAuthor.classList.remove('hidden');
    } else {
      const customList = state.customText.trim().split(/\s+/).filter(Boolean);
      appendWordsList(customList.length >= 3 ? customList : CONFIG.defaultCustomText.split(/\s+/));
      dom.quoteAuthor.textContent = 'Custom Practice Text';
      dom.quoteAuthor.classList.remove('hidden');
    }

    dom.typingInput.value = '';
    dom.caret.classList.add('blink');
    dom.statusDot.className = 'w-2 h-2 rounded-full bg-slate-500';
    if (state.mode === 'multiplayer') {
      dom.statusText.textContent = state.mpLocked
        ? 'Waiting for race countdown...'
        : 'Race live — type fast!';
    } else {
      dom.statusText.textContent = state.mode === 'time' && !state.isDrillRound
        ? 'Start typing to begin the timer'
        : 'Start typing to begin the round';
    }

    dom.resultsPanel.classList.add('hidden');
    dom.typingStage.classList.remove('hidden');

    dom.footerMode.textContent = getModeDisplayName();
    dom.footerBest.textContent = String(Storage.getBestWpm(getModeKey()));

    updateGhostBadge();
    updateToolbarVisibility();
    updateLiveHud();

    requestAnimationFrame(() => {
      updateCaretPosition();
      if (dom.customTextPanel.classList.contains('hidden')) {
        focusInput();
      }
    });
  }

  function recordMistakeChar(expectedChar) {
    if (!expectedChar) return;
    const key = expectedChar.toLowerCase();
    if (key.length === 1 && key !== ' ') {
      state.mistakeCounts[key] = (state.mistakeCounts[key] || 0) + 1;
    }
  }

  function emitMpProgress() {
    if (state.mode !== 'multiplayer' || typeof state.onMpProgress !== 'function') return;
    const totalWords = Math.max(state.words.length, 1);
    const currentTargetLen = Math.max((state.words[state.wordIndex] || '').length, 1);
    const partial = Math.min(state.currentInput.length / currentTargetLen, 1);
    const progress = Math.min(100, Math.round(((state.wordIndex + partial) / totalWords) * 100));
    const { wpm, accuracy } = computeMetrics();
    state.onMpProgress({ progress, wpm, acc: accuracy });
  }

  function prepareMultiplayerRace(words) {
    state.mpWords = Array.isArray(words) ? words.slice() : [];
    resetGame({ mpWords: state.mpWords, mpUnlocked: false });
  }

  function unlockMultiplayerRace(words) {
    if (Array.isArray(words) && words.length > 0) {
      state.mpWords = words.slice();
    }
    resetGame({ mpWords: state.mpWords, mpUnlocked: true });
    startTimer();
    focusInput();
  }

  function handleInput() {
    if (state.status === 'finished') return;
    if (state.mode === 'multiplayer' && state.mpLocked) {
      dom.typingInput.value = '';
      return;
    }

    const val = dom.typingInput.value;

    if (val.endsWith(' ')) {
      const trimmed = val.trim();
      if (trimmed.length === 0) {
        dom.typingInput.value = '';
        return;
      }

      if (state.status === 'idle') startTimer();

      const target = state.words[state.wordIndex];
      state.typedWords[state.wordIndex] = trimmed;

      const wordEl = dom.wordsContainer.children[state.wordIndex];
      const isWordCorrect = trimmed === target;
      if (wordEl) wordEl.classList.toggle('has-error', !isWordCorrect);

      state.totalKeystrokes++;
      if (isWordCorrect) {
        state.correctKeystrokes++;
        state.streak++;
        if (state.streak > state.maxStreak) state.maxStreak = state.streak;
        Audio.playKeySound(false);
      } else {
        state.streak = 0;
        state.missedWords.push(target);
        Audio.playKeySound(true);
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          try { navigator.vibrate(20); } catch (_) {}
        }
      }

      state.wordIndex++;
      state.currentInput = '';
      dom.typingInput.value = '';

      if ((state.mode !== 'time' || state.isDrillRound) && state.wordIndex >= state.words.length) {
        finishGame();
        return;
      }

      if (state.mode === 'time' && !state.isDrillRound && state.words.length - state.wordIndex < CONFIG.appendWordThreshold) {
        appendWordsList(generateWords(CONFIG.appendWordBatch));
      }

      updateCaretPosition();
      updateLiveHud();
      emitMpProgress();
      return;
    }

    if (state.status === 'idle' && val.length > 0) startTimer();

    const prevLen = state.currentInput.length;
    const target = state.words[state.wordIndex] || '';
    const clamped = val.slice(0, target.length + CONFIG.maxExtraChars);

    if (clamped.length > prevLen) {
      const newCharIdx = clamped.length - 1;
      const typedChar = clamped[newCharIdx];
      const expectedChar = newCharIdx < target.length ? target[newCharIdx] : '';
      const isMatch = newCharIdx < target.length && typedChar === expectedChar;

      state.totalKeystrokes++;
      if (isMatch) {
        state.correctKeystrokes++;
      } else {
        recordMistakeChar(expectedChar || target[target.length - 1]);
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          try { navigator.vibrate(14); } catch (_) {}
        }
      }
      Audio.playKeySound(!isMatch);
    } else if (clamped.length < prevLen) {
      Audio.playKeySound(false);
    }

    state.currentInput = clamped;
    if (dom.typingInput.value !== clamped) dom.typingInput.value = clamped;

    renderCurrentWord();
    updateLiveHud();
    emitMpProgress();

    if (
      (state.mode !== 'time' || state.isDrillRound) &&
      state.wordIndex === state.words.length - 1 &&
      state.currentInput === target
    ) {
      state.typedWords[state.wordIndex] = state.currentInput;
      state.streak++;
      if (state.streak > state.maxStreak) state.maxStreak = state.streak;
      state.wordIndex++;
      state.currentInput = '';
      finishGame();
    }
  }

  function init() {
    const saved = Storage.loadPrefs();
    if (saved) {
      if (saved.customText && typeof saved.customText === 'string') {
        state.customText = saved.customText;
      }
      applyTheme(saved.theme || 'dark');
      applyCaretStyle(saved.caretStyle || 'line');
      applySoundPack(saved.soundPack || 'thock');
      applyGhostMode(saved.ghostMode || 'off');
    } else {
      applyTheme('dark');
      applyCaretStyle('line');
      applySoundPack('thock');
      applyGhostMode('off');
    }
    renderHistory(Storage.getHistory());
    resetGame();
  }

  return {
    state,
    init,
    resetGame,
    generateWords,
    prepareMultiplayerRace,
    unlockMultiplayerRace,
    handleInput,
    focusInput,
    updateCaretPosition,
    updateGhostCaret,
    updateGhostBadge,
    applyTheme,
    applyCaretStyle,
    applySoundPack,
    applyGhostMode,
    persistPrefs,
    renderHistory
  };
};
