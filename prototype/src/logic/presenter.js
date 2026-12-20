// Presenter mode: opened with ?demo on the projector laptop, it unlocks every case so a talk can jump straight
// to any case. It lives only in this browser tab (sessionStorage); ?demo=off turns it off. Saves are untouched.

export const PRESENTER_KEY = 'sherlock-presenter';
const OFF_VALUES = new Set(['off', '0', 'false', 'no']);

/**
 * Decide presenter mode from the page's query string and the value this tab remembered.
 * @param {string} search - window.location.search, e.g. "?demo"
 * @param {string|null} stored - the remembered sessionStorage value
 * @returns {{ on: boolean, remember: '1'|null }} whether it is on, and what to store (null = forget)
 */
export function presenterMode(search, stored) {
  const params = new URLSearchParams(search ?? '');
  if (params.has('demo')) {
    const on = !OFF_VALUES.has((params.get('demo') ?? '').toLowerCase());
    return { on, remember: on ? '1' : null };
  }
  const on = stored === '1';
  return { on, remember: on ? '1' : null };
}
