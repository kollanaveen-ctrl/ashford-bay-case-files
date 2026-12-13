// Player options. Saved separately from game progress, so "Restart case" never resets them.

export const DEFAULT_SETTINGS = Object.freeze({
  textSpeed: 'normal', // how fast dialogue types out
  autoAdvance: false, // move to the next line by itself
  textSize: 'normal',
  sound: true,
  music: true, // ambient soundtrack (starts after the first tap: browsers block audio before that)
  volume: 0.6,
  vibration: true, // phones only
  relaxed: false, // no wrong-tap penalty or lock
  coachTips: true, // partner tips that explain each screen
  confirmArrest: true,
  reduceMotion: false,
  showTimer: true,
});

/** Allowed values for the multiple-choice settings. */
export const SETTING_CHOICES = Object.freeze({
  textSpeed: ['slow', 'normal', 'fast', 'instant'],
  textSize: ['normal', 'large', 'xlarge'],
});

const TEXT_DELAY_MS = { slow: 40, normal: 20, fast: 8, instant: 0 };

const clampVolume = (v) => Math.min(1, Math.max(0, v));

/** @returns {unknown} the cleaned value, or undefined when the value is not allowed for this key */
function cleanValue(key, value) {
  const fallback = DEFAULT_SETTINGS[key];
  if (key in SETTING_CHOICES) return SETTING_CHOICES[key].includes(value) ? value : undefined;
  if (key === 'volume') return Number.isFinite(value) ? clampVolume(value) : undefined;
  return typeof value === typeof fallback ? value : undefined;
}

/**
 * @param {string|null} raw saved JSON
 * @returns {{ settings: object, error: string|null }}
 */
export function parseSettings(raw) {
  if (raw === null || raw === undefined) return { settings: DEFAULT_SETTINGS, error: null };
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return { settings: DEFAULT_SETTINGS, error: 'Saved settings are not valid JSON' };
  }
  if (!data || typeof data !== 'object') return { settings: DEFAULT_SETTINGS, error: 'Saved settings have an unexpected shape' };
  const settings = Object.fromEntries(Object.keys(DEFAULT_SETTINGS).map((key) => {
    const value = key in data ? cleanValue(key, data[key]) : undefined;
    return [key, value === undefined ? DEFAULT_SETTINGS[key] : value];
  }));
  return { settings, error: null };
}

/** Returns a new settings object with one value changed. Throws on unknown keys or invalid values. */
export function updateSetting(settings, key, value) {
  if (!(key in DEFAULT_SETTINGS)) throw new Error(`Unknown setting: ${key}`);
  const clean = cleanValue(key, value);
  if (clean === undefined) throw new Error(`Invalid value for ${key}: ${String(value)}`);
  return { ...settings, [key]: clean };
}

/** Milliseconds per character for the dialogue typewriter. */
export function textDelayMs(speed) {
  return TEXT_DELAY_MS[speed] ?? TEXT_DELAY_MS.normal;
}
