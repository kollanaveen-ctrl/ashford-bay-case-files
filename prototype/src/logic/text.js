// Text helpers: dialogue placeholders and player-name validation.

export const NAME_MIN = 2;
export const NAME_MAX = 16;
// Letters and digits from any language, plus space, dot, apostrophe and hyphen.
const NAME_PATTERN = /^[\p{L}\p{M}\p{N} .'-]+$/u;

/** Replaces {key} placeholders with values; unknown placeholders are left untouched. */
export function fillTemplate(text, vars) {
  return text.replace(/\{(\w+)\}/g, (match, key) => (key in vars ? String(vars[key]) : match));
}

/** @returns {{ ok: boolean, value: string|null, error: string|null }} */
export function validatePlayerName(input) {
  if (typeof input !== 'string') return { ok: false, value: null, error: 'Please type a name.' };
  const value = input.trim().replace(/\s+/g, ' ');
  if (value.length < NAME_MIN) return { ok: false, value: null, error: `Use at least ${NAME_MIN} characters.` };
  if (value.length > NAME_MAX) return { ok: false, value: null, error: `Use at most ${NAME_MAX} characters.` };
  if (!NAME_PATTERN.test(value)) return { ok: false, value: null, error: 'Use letters, numbers, spaces, dots, apostrophes or hyphens only.' };
  return { ok: true, value, error: null };
}
