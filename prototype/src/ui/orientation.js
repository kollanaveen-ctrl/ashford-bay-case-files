// Mandatory landscape. Phones and tablets held upright see only the "Rotate your device" screen (#rotate-device in
// index.html, shown by CSS before any script runs, so portrait gameplay never flashes at startup). This module keeps
// the game in step with it: while portrait blocks the game it makes the game inert (no taps or keys), tells the
// screens to pause (crime-scene clock, dialogue auto-advance) and stops the music; when landscape returns it resumes
// exactly where the player was. Desktop windows are never blocked: a monitor cannot be rotated.
// `browser` is { doc, win } so the logic can be tested without a real browser.

/** The same condition as the CSS media query in index.html. Keep the two in step. */
export const PORTRAIT_BLOCK_QUERY = '(orientation: portrait) and (pointer: coarse)';
export const BLOCK_EVENT = 'orientation:blocked';
export const UNBLOCK_EVENT = 'orientation:unblocked';
const INERT_IDS = ['topbar', 'screen', 'modals', 'toasts', 'boot'];

const defaultBrowser = () => (typeof document === 'undefined' || typeof window === 'undefined' ? null : { doc: document, win: window });

/** @returns {boolean} true when the game must be hidden behind the rotate screen */
export function isPortraitBlocked(browser = defaultBrowser()) {
  return Boolean(browser?.win.matchMedia?.(PORTRAIT_BLOCK_QUERY).matches);
}

/** True while the rotate screen is up (screens check this before an automatic step such as dialogue auto-advance). */
export function gameBlocked(doc = typeof document === 'undefined' ? null : document) {
  return Boolean(doc?.documentElement?.classList.contains('rotate-blocked'));
}

/** Android Chrome can lock the orientation, but only in full screen and only from a tap. */
export function canLockLandscape(browser = defaultBrowser()) {
  if (!browser) return false;
  const { doc, win } = browser;
  return /Android/i.test(win.navigator?.userAgent ?? '')
    && typeof win.screen?.orientation?.lock === 'function'
    && Boolean(doc.fullscreenEnabled) && typeof doc.documentElement?.requestFullscreen === 'function'
    && Boolean(win.matchMedia?.('(pointer: coarse)').matches);
}

/**
 * Full screen + landscape lock where the browser allows it (call from a tap). Never throws; a refusal changes nothing.
 * @returns {Promise<boolean>} true when locked
 */
export async function lockLandscape(browser = defaultBrowser()) {
  if (!canLockLandscape(browser)) return false;
  const { doc, win } = browser;
  try {
    if (!doc.fullscreenElement) await doc.documentElement.requestFullscreen({ navigationUI: 'hide' });
    await win.screen.orientation.lock('landscape');
    return true;
  } catch {
    return false; // unsupported or refused: the rotate screen still guards portrait
  }
}

/**
 * Watches the orientation and keeps the game blocked in portrait.
 * @param {{ onBlock?: () => void, onUnblock?: () => void }} hooks e.g. stop and restart the music
 * @returns {{ blocked: () => boolean, check: () => void, dispose: () => void }}
 */
export function createOrientationGuard(hooks = {}, browser = defaultBrowser()) {
  if (!browser) return { blocked: () => false, check() {}, dispose() {} };
  const { doc, win } = browser;
  let blocked = null;
  const overlay = doc.getElementById('rotate-device');

  function apply(next) {
    if (next === blocked) return;
    blocked = next;
    doc.documentElement.classList.toggle('rotate-blocked', next);
    INERT_IDS.forEach((id) => { const el = doc.getElementById(id); if (el) el.inert = next; });
    overlay?.setAttribute('aria-hidden', String(!next));
    if (next) {
      hooks.onBlock?.();
      win.dispatchEvent(new win.Event(BLOCK_EVENT));
    } else {
      hooks.onUnblock?.();
      win.dispatchEvent(new win.Event(UNBLOCK_EVENT));
    }
  }

  const check = () => apply(isPortraitBlocked(browser));
  const media = win.matchMedia?.(PORTRAIT_BLOCK_QUERY);
  media?.addEventListener?.('change', check);
  win.addEventListener('resize', check);
  win.addEventListener('orientationchange', check);
  win.screen?.orientation?.addEventListener?.('change', check);
  doc.addEventListener('fullscreenchange', check);
  doc.addEventListener('visibilitychange', check); // app resumed from the background
  win.addEventListener('pageshow', check); // back/forward cache restore
  // On Android a tap on the rotate screen asks for the landscape lock (the only way a browser allows it).
  overlay?.addEventListener('pointerup', () => { lockLandscape(browser); });
  check();

  return {
    blocked: () => Boolean(blocked),
    check,
    dispose() {
      media?.removeEventListener?.('change', check);
      win.removeEventListener('resize', check);
      win.removeEventListener('orientationchange', check);
      win.screen?.orientation?.removeEventListener?.('change', check);
      doc.removeEventListener('fullscreenchange', check);
      doc.removeEventListener('visibilitychange', check);
      win.removeEventListener('pageshow', check);
    },
  };
}
