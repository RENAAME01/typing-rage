window.TypingRage = window.TypingRage || {};

window.TypingRage.Storage = (function () {
  'use strict';

  const { CONFIG } = window.TypingRage;

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(CONFIG.prefsKey);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function savePrefs(prefs) {
    try {
      localStorage.setItem(CONFIG.prefsKey, JSON.stringify(prefs));
    } catch (e) {
    }
  }

  function getBestWpm(modeKey) {
    try {
      const val = localStorage.getItem(CONFIG.storagePrefix + modeKey);
      return val ? parseInt(val, 10) || 0 : 0;
    } catch (e) {
      return 0;
    }
  }

  function saveBestWpm(modeKey, wpm) {
    try {
      localStorage.setItem(CONFIG.storagePrefix + modeKey, String(wpm));
    } catch (e) {
    }
  }

  function getHistory() {
    try {
      const raw = localStorage.getItem(CONFIG.historyKey);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function addHistoryEntry(entry) {
    const list = getHistory();
    list.unshift(entry);
    const trimmed = list.slice(0, CONFIG.maxHistoryItems);
    try {
      localStorage.setItem(CONFIG.historyKey, JSON.stringify(trimmed));
    } catch (e) {
    }
    return trimmed;
  }

  function clearHistory() {
    try {
      localStorage.removeItem(CONFIG.historyKey);
    } catch (e) {
    }
    return [];
  }

  return {
    loadPrefs,
    savePrefs,
    getBestWpm,
    saveBestWpm,
    getHistory,
    addHistoryEntry,
    clearHistory
  };
})();
