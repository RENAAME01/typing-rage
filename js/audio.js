// Synthesized mechanical sound packs using the Web Audio API
window.TypingRage = window.TypingRage || {};

window.TypingRage.Audio = (function () {
  'use strict';

  let audioCtx = null;
  let currentPack = 'thock';

  function setPack(pack) {
    const valid = ['thock', 'clicky', 'soft', 'off'];
    currentPack = valid.includes(pack) ? pack : 'thock';
  }

  function getPack() {
    return currentPack;
  }

  function playKeySound(isError) {
    if (currentPack === 'off') return;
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

      if (isError) {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(155, now);
        osc.frequency.exponentialRampToValueAtTime(88, now + 0.05);
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      } else if (currentPack === 'thock') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(240 + Math.random() * 30, now);
        osc.frequency.exponentialRampToValueAtTime(82, now + 0.05);
        gain.gain.setValueAtTime(0.075, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      } else if (currentPack === 'clicky') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(920 + Math.random() * 140, now);
        osc.frequency.exponentialRampToValueAtTime(260, now + 0.028);
        gain.gain.setValueAtTime(0.032, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(380 + Math.random() * 40, now);
        osc.frequency.exponentialRampToValueAtTime(180, now + 0.035);
        gain.gain.setValueAtTime(0.03, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      }

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    } catch (e) {
      // Ignore audio autoplay restrictions
    }
  }

  return {
    setPack,
    getPack,
    playKeySound
  };
})();
