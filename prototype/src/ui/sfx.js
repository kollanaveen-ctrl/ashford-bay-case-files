// Small generated sound effects (no audio files needed), the ambient music, and phone vibration.
// All follow the player's settings (sound on/off, music on/off, volume, vibration).
import { createMusic } from './music.js';

// [frequency Hz, duration s] notes played one after another.
const TONES = {
  click: [[620, 0.03]],
  find: [[880, 0.06], [1320, 0.09]],
  miss: [[190, 0.14]],
  hint: [[990, 0.05], [1250, 0.07]],
  clue: [[520, 0.09], [780, 0.14]],
  star: [[660, 0.07], [880, 0.07], [1100, 0.12]],
  levelup: [[523, 0.09], [659, 0.09], [784, 0.09], [1047, 0.2]],
  arrest: [[220, 0.14], [165, 0.26]],
};
const VIBRATIONS = { find: 15, miss: [35, 30, 35], clue: [25, 40, 60], levelup: [60, 40, 60, 40, 120], arrest: [120, 60, 200] };
const MAX_GAIN = 0.22;

/** @param {() => { sound: boolean, volume: number, vibration: boolean }} getSettings */
export function createSfx(getSettings) {
  let audio = null;

  function audioContext() {
    if (!audio) {
      const AudioCtor = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioCtor) return null; // very old browser: play silently
      audio = new AudioCtor();
    }
    // Browsers start audio "suspended" until the first tap; resuming may be refused, which only means silence.
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    return audio;
  }

  function note(ctx, freq, start, duration, volume) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  const music = createMusic(getSettings, audioContext);

  return {
    music,
    play(name) {
      const settings = getSettings();
      if (settings.vibration && VIBRATIONS[name] && typeof navigator.vibrate === 'function') navigator.vibrate(VIBRATIONS[name]);
      if (!settings.sound || settings.volume <= 0 || !TONES[name]) return;
      const ctx = audioContext();
      if (!ctx) return;
      let time = ctx.currentTime;
      TONES[name].forEach(([freq, duration]) => {
        note(ctx, freq, time, duration, MAX_GAIN * settings.volume);
        time += duration * 0.9;
      });
    },
  };
}
