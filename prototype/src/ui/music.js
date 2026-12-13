// Ambient "harbour noir" soundtrack, generated live with the Web Audio API (no audio files to download):
// a bed of low sea wind (filtered noise that swells like waves), a slow minor chord pad, and a distant bell now
// and then. Browsers only allow audio after the player's first tap, so start() is called from a user gesture.

const CHORDS = [ // D minor - Bb - F - A: a slow, uneasy loop (Hz)
  [146.83, 174.61, 220.0],
  [116.54, 146.83, 174.61],
  [87.31, 130.81, 174.61],
  [110.0, 138.59, 164.81],
];
const BELL_NOTES = [587.33, 659.25, 698.46, 880.0, 1046.5];
const CHORD_SECONDS = 9;
const MASTER_LEVEL = 0.16; // full volume of the whole mix, before the player's volume setting
const FADE_SECONDS = 2.5;

function noiseBuffer(ctx) {
  const length = ctx.sampleRate * 4;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i += 1) { // brown noise: soft, low rumble
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    data[i] = last * 3.5;
  }
  return buffer;
}

function buildWind(ctx, out) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx);
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const swell = ctx.createGain();
  swell.gain.value = 0.45;
  const lfo = ctx.createOscillator(); // waves: the wind swells every ~11 s
  lfo.frequency.value = 0.09;
  const depth = ctx.createGain();
  depth.gain.value = 0.25;
  lfo.connect(depth).connect(swell.gain);
  src.connect(filter).connect(swell).connect(out);
  src.start();
  lfo.start();
  return [src, lfo];
}

function playChord(ctx, out, freqs, at) {
  freqs.forEach((f, i) => {
    [-4, 4].forEach((detune) => {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? 'triangle' : 'sawtooth';
      osc.frequency.value = f;
      osc.detune.value = detune;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 650;
      const g = ctx.createGain();
      const level = i === 0 ? 0.11 : 0.05;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(level, at + 3);
      g.gain.setValueAtTime(level, at + CHORD_SECONDS - 1);
      g.gain.exponentialRampToValueAtTime(0.0001, at + CHORD_SECONDS + 2.5);
      osc.connect(lp).connect(g).connect(out);
      osc.start(at);
      osc.stop(at + CHORD_SECONDS + 3);
    });
  });
}

function playBell(ctx, out, at) {
  const freq = BELL_NOTES[Math.floor(Math.random() * BELL_NOTES.length)];
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(0.05, at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 4);
  osc.connect(g).connect(out);
  osc.start(at);
  osc.stop(at + 4.2);
}

/** @param {() => { music: boolean, volume: number }} getSettings @param {() => AudioContext|null} getAudio */
export function createMusic(getSettings, getAudio) {
  const state = { master: null, nodes: [], timer: null, chord: 0, playing: false };

  function schedule() {
    const ctx = getAudio();
    if (!ctx || !state.playing) return;
    playChord(ctx, state.master, CHORDS[state.chord % CHORDS.length], ctx.currentTime + 0.05);
    if (Math.random() < 0.7) playBell(ctx, state.master, ctx.currentTime + 2 + Math.random() * 5);
    state.chord += 1;
    state.timer = setTimeout(schedule, CHORD_SECONDS * 1000);
  }

  function targetLevel() {
    const s = getSettings();
    return s.music ? MASTER_LEVEL * s.volume : 0;
  }

  function start() {
    if (state.playing || targetLevel() <= 0) return;
    const ctx = getAudio();
    if (!ctx) return;
    state.master = ctx.createGain();
    state.master.gain.setValueAtTime(0.0001, ctx.currentTime);
    state.master.gain.exponentialRampToValueAtTime(Math.max(0.0001, targetLevel()), ctx.currentTime + FADE_SECONDS);
    state.master.connect(ctx.destination);
    state.nodes = buildWind(ctx, state.master);
    state.playing = true;
    schedule();
  }

  function stop() {
    if (!state.playing) return;
    const ctx = getAudio();
    state.playing = false;
    clearTimeout(state.timer);
    const { master, nodes } = state;
    if (ctx && master) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.8);
      setTimeout(() => { nodes.forEach((n) => { try { n.stop(); } catch { /* already stopped */ } }); master.disconnect(); }, 900);
    }
    state.master = null;
    state.nodes = [];
  }

  /** Follow the settings: start, stop, or change the volume. */
  function sync() {
    if (targetLevel() <= 0) { stop(); return; }
    if (!state.playing) { start(); return; }
    const ctx = getAudio();
    if (ctx && state.master) state.master.gain.setTargetAtTime(targetLevel(), ctx.currentTime, 0.3);
  }

  return { start, stop, sync, isPlaying: () => state.playing };
}
