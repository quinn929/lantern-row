// Procedural WebAudio sound synthesizer (zero external audio files).

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    if (!ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        try {
          ctx = new AudioCtx();
        } catch {
          ctx = null;
        }
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = 'triangle', gainPeak = 0.08, delay = 0, endFreq = null) {
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    playDeal() {
      tone(340, 0.07, 'sine', 0.04, 0, 520);
    },
    playCard(suit, resonance) {
      if (suit === 'sun') {
        tone(220, 0.14, 'sawtooth', 0.07, 0, 110);
        tone(440, 0.11, 'triangle', 0.06, 0.02, 260);
      } else if (suit === 'moon') {
        tone(520, 0.18, 'sine', 0.07, 0, 660);
        tone(780, 0.2, 'triangle', 0.05, 0.04, 880);
      } else if (suit === 'thorn') {
        tone(290, 0.13, 'square', 0.05, 0, 150);
        tone(410, 0.1, 'sawtooth', 0.05, 0.03, 210);
      } else {
        tone(420, 0.14, 'sine', 0.07, 0, 690);
        tone(640, 0.16, 'triangle', 0.05, 0.05, 920);
      }
      if (resonance) {
        tone(587.33, 0.16, 'triangle', 0.08, 0.07);
        tone(880, 0.24, 'sine', 0.08, 0.12);
      }
    },
    playEndTurn() {
      tone(320, 0.09, 'triangle', 0.05, 0, 240);
    },
    playWin() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        tone(f, 0.28, 'triangle', 0.08, idx * 0.08);
      });
    },
    playLose() {
      [349.23, 311.13, 261.63, 196.0].forEach((f, idx) => {
        tone(f, 0.3, 'sawtooth', 0.055, idx * 0.11);
      });
    },
  };
}
