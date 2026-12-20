// Save codes: the only key to a cloud save. 12 characters from an alphabet without look-alikes (no 0/O, 1/I/L),
// shown as XXXX-XXXX-XXXX: about 59 bits of randomness, so a code cannot be guessed, and it holds no personal data.

export const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 12;
const CODE_PATTERN = new RegExp(`^[${CODE_ALPHABET}]{4}-[${CODE_ALPHABET}]{4}-[${CODE_ALPHABET}]{4}$`);

/** @returns {boolean} true when `code` is a well-formed save code */
export function isSaveCode(code) {
  return typeof code === 'string' && CODE_PATTERN.test(code);
}

/** Accepts what a player types (lower case, spaces, missing dashes) and returns the canonical code, or null. */
export function normalizeSaveCode(input) {
  const chars = String(input ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (chars.length !== CODE_LENGTH) return null;
  const code = `${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8)}`;
  return isSaveCode(code) ? code : null;
}

/**
 * @param {(bytes: Uint8Array) => Uint8Array} [fillRandom] - crypto.getRandomValues (injectable for tests)
 * @returns {string} a new random save code
 */
export function generateSaveCode(fillRandom = (bytes) => globalThis.crypto.getRandomValues(bytes)) {
  const chars = [];
  while (chars.length < CODE_LENGTH) {
    const bytes = fillRandom(new Uint8Array(CODE_LENGTH));
    for (const b of bytes) {
      // Rejection sampling keeps every character equally likely (248 = 8 * 31).
      if (b < 248 && chars.length < CODE_LENGTH) chars.push(CODE_ALPHABET[b % CODE_ALPHABET.length]);
    }
  }
  return `${chars.slice(0, 4).join('')}-${chars.slice(4, 8).join('')}-${chars.slice(8).join('')}`;
}
