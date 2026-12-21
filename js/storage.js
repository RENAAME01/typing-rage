// Safe localStorage wrapper for persisting personal best WPM scores
window.TypingRush = window.TypingRush || {};

window.TypingRush.Storage = (function () {
  'use strict';

  const { CONFIG } = window.TypingRush;

  function getBestWpm(duration) {
    try {
      const val = localStorage.getItem(CONFIG.storagePrefix + duration);
      return val ? parseInt(val, 10) || 0 : 0;
    } catch (e) {
      return 0;
    }
  }

  function saveBestWpm(duration, wpm) {
    try {
      localStorage.setItem(CONFIG.storagePrefix + duration, String(wpm));
    } catch (e) {
      // Ignore storage restrictions
    }
  }

  return {
    getBestWpm,
    saveBestWpm
  };
})();
