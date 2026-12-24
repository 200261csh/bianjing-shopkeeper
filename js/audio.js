/* ===== 汴京小掌柜 · 音效层 audio.js ===== */
/* WebAudio 合成音效，无需音频文件；首次用户交互后初始化 */
(function (global) {
  'use strict';
  var BJ = global.BJ || (global.BJ = {});

  var ctx = null;
  var enabled = true;

  function ensureCtx() {
    if (typeof window === 'undefined' || !window.AudioContext) return null;
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') { ctx.resume(); }
    return ctx;
  }

  function tone(freq, dur, type, gain, when) {
    var c = ensureCtx();
    if (!c || !enabled) return;
    var t0 = c.currentTime + (when || 0);
    var osc = c.createOscillator();
    var g = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.15, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, gain, when) {
    var c = ensureCtx();
    if (!c || !enabled) return;
    var t0 = c.currentTime + (when || 0);
    var buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    var src = c.createBufferSource(); src.buffer = buf;
    var g = c.createGain(); g.gain.value = gain || 0.2;
    var f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1200;
    src.connect(f).connect(g).connect(c.destination);
    src.start(t0);
  }

  BJ.audio = {
    init: function () { ensureCtx(); },
    toggle: function () { enabled = !enabled; return enabled; },
    isEnabled: function () { return enabled; },

    play: function (name) {
      switch (name) {
        case 'click':  tone(660, 0.07, 'triangle', 0.12); break;
        case 'roll':   noise(0.18, 0.25); tone(220, 0.08, 'square', 0.06, 0.04); break;
        case 'coin':   tone(880, 0.06, 'sine', 0.12); tone(1320, 0.08, 'sine', 0.1, 0.05); break;
        case 'settle': tone(520, 0.1, 'triangle', 0.1); tone(390, 0.14, 'triangle', 0.1, 0.09); break;
        case 'good':   tone(523, 0.1, 'triangle', 0.12); tone(659, 0.1, 'triangle', 0.12, 0.1); tone(784, 0.16, 'triangle', 0.12, 0.2); break;
        case 'bad':    tone(300, 0.12, 'sawtooth', 0.1); tone(200, 0.18, 'sawtooth', 0.1, 0.1); break;
        case 'walk':   tone(440, 0.05, 'sine', 0.08); break;
      }
    }
  };

})(typeof window !== 'undefined' ? window : this);
