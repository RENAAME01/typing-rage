// Synthesized keystroke feedback using the Web Audio API
window.TypingRush = window.TypingRush || {};

window.TypingRush.Audio = (function () {
  'use strict';

  let audioCtx = null;
  let enabled = true;

  function playKeySound(isError) {
    if (!enabled) return;

    try {
      if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        audioCtx = new AudioContextClass();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = isError ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(isError ? 160 : 420 + Math.random() * 45, now);
      osc.frequency.exponentialRampToValueAtTime(isError ? 95 : 140, now + 0.045);

      gain.gain.setValueAtTime(isError ? 0.06 : 0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now);
      osc.stop(now + 0.055);
    } catch (e) {
      // Ignore Web Audio errors when autoplay is blocked
    }
  }

  function toggle() {
    enabled = !enabled;
    return enabled;
  }

  function isEnabled() {
    return enabled;
  }

  return {
    playKeySound,
    toggle,
    isEnabled
  };
})();
