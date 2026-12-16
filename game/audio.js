"use strict";
/* Tiny WebAudio chimes: no audio files, everything is synthesised. */
var SoundKit = (function () {
  var ctx = null;
  var enabled = true;

  function ensureContext() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(freq, startOffset, duration, type, volume) {
    var ac = ensureContext();
    if (!ac || !enabled) return;
    var t0 = ac.currentTime + startOffset;
    var osc = ac.createOscillator();
    var gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }

  return {
    setEnabled: function (on) { enabled = !!on; },
    isEnabled: function () { return enabled; },
    unlock: function () { ensureContext(); },
    found: function (streak) {
      var base = 660 + Math.min(streak, 6) * 60;
      tone(base, 0, 0.16, "sine", 0.22);
      tone(base * 1.5, 0.09, 0.22, "sine", 0.2);
    },
    miss: function () {
      tone(196, 0, 0.22, "triangle", 0.18);
      tone(147, 0.1, 0.26, "triangle", 0.16);
    },
    hint: function () {
      tone(1046, 0, 0.14, "sine", 0.16);
      tone(1318, 0.12, 0.18, "sine", 0.16);
    },
    win: function () {
      var notes = [523, 659, 784, 1046, 1318];
      for (var i = 0; i < notes.length; i++) {
        tone(notes[i], i * 0.13, 0.34, "sine", 0.22);
      }
    },
    click: function () { tone(880, 0, 0.07, "sine", 0.1); }
  };
})();
