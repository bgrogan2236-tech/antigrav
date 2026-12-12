/**
 * Procedural Web Audio synthesizer for Highland Paws 3D.
 * Zero external audio asset dependencies; unlocks automatically on first user gesture.
 */
(function () {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freqStart, freqEnd, duration, type = 'sine', gainVal = 0.16, delay = 0) {
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noiseBurst(duration, filterFreq, gainVal = 0.08, delay = 0) {
    const audio = ensureContext();
    if (!audio) return;
    const sampleRate = audio.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = audio.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const now = audio.currentTime + delay;
    const src = audio.createBufferSource();
    src.buffer = buffer;

    const filter = audio.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(1.4, now);

    const gain = audio.createGain();
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(audio.destination);
    src.start(now);
  }

  window.DogAudio = {
    setMuted(flag) {
      muted = Boolean(flag);
    },
    isMuted() {
      return muted;
    },
    bark() {
      tone(320, 145, 0.14, 'sawtooth', 0.12, 0);
      tone(290, 130, 0.16, 'triangle', 0.14, 0.16);
    },
    yip() {
      tone(520, 760, 0.09, 'triangle', 0.12, 0);
      tone(680, 440, 0.11, 'sine', 0.1, 0.09);
    },
    eat() {
      for (let i = 0; i < 4; i++) {
        noiseBurst(0.06, 950 + i * 120, 0.07, i * 0.13);
        tone(210, 140, 0.05, 'triangle', 0.05, i * 0.13);
      }
    },
    drink() {
      for (let i = 0; i < 4; i++) {
        tone(380, 620, 0.07, 'sine', 0.07, i * 0.14);
      }
    },
    squeak() {
      tone(980, 1450, 0.08, 'sine', 0.13, 0);
      tone(1350, 880, 0.09, 'sine', 0.11, 0.09);
    },
    brush() {
      noiseBurst(0.09, 2600, 0.045, 0);
    },
    bubble() {
      tone(440 + Math.random() * 220, 880 + Math.random() * 260, 0.08, 'sine', 0.07, 0);
    },
    splash() {
      noiseBurst(0.32, 1600, 0.12, 0);
      tone(520, 220, 0.18, 'sine', 0.08, 0.05);
    },
    chime() {
      tone(523.25, 523.25, 0.16, 'sine', 0.1, 0);
      tone(659.25, 659.25, 0.18, 'sine', 0.1, 0.09);
      tone(783.99, 783.99, 0.25, 'sine', 0.11, 0.18);
    },
    coin() {
      tone(987.77, 987.77, 0.09, 'sine', 0.09, 0);
      tone(1318.51, 1318.51, 0.22, 'sine', 0.1, 0.08);
    },
    levelUp() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        tone(n, n, 0.22, 'triangle', 0.11, i * 0.09);
      });
    },
    cameraShutter() {
      noiseBurst(0.04, 3400, 0.12, 0);
      noiseBurst(0.05, 1900, 0.1, 0.06);
    },
    catchTreat() {
      noiseBurst(0.07, 1300, 0.09, 0);
      tone(620, 880, 0.1, 'triangle', 0.11, 0.07);
    },
    hoopJump() {
      tone(320, 740, 0.22, 'sine', 0.1, 0);
      tone(783.99, 1046.5, 0.22, 'triangle', 0.11, 0.18);
    }
  };
})();
