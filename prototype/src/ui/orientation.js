// The crime-scene search is played in landscape; every other screen works in any orientation. On a phone or tablet
// held upright during the search, only the "Rotate your device" screen shows (#rotate-device in index.html, shown by
// CSS for body[data-route="scene"], so the search never flashes upright). While it is up this module makes the game
// inert (no taps or keys), tells the search to pause its clock and stops the music; turning the device sideways
// resumes exactly where the player was. Desktop windows are never blocked: a monitor cannot be rotated.
// `browser` is { doc, win } so the logic can be tested without a real browser.

/** The same condition as the CSS media query in index.html. Keep the two in step. */
export const PORTRAIT_BLOCK_QUERY = '(orientation: portrait) and (pointer: coarse)';
/** The screens that must be played sideways (matches body[data-route] in index.html's CSS). */
export const LANDSCAPE_ROUTES = Object.freeze(['scene']);
export const BLOCK_EVENT = 'orientation:blocked';
export const UNBLOCK_EVENT = 'orientation:unblocked';
const INERT_IDS = ['topbar', 'screen', 'modals', 'toasts', 'boot'];

const defaultBrowser = () => (typeof document === 'undefined' || typeof window === 'undefined' ? null : { doc: document, win: window });

/** @returns {boolean} true when the current screen must be hidden behind the rotate screen */
export function isPortraitBlocked(browser = defaultBrowser()) {
  if (!browser) return false;
  const route = browser.doc.body?.dataset?.route;
  return LANDSCAPE_ROUTES.includes(route) && Boolean(browser.win.matchMedia?.(PORTRAIT_BLOCK_QUERY).matches);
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

/** Undoes lockLandscape when the player leaves the search, so menus and story follow the phone again. Never throws. */
export async function unlockLandscape(browser = defaultBrowser()) {
  if (!browser) return;
  const { doc, win } = browser;
  try { win.screen?.orientation?.unlock?.(); } catch { /* unlock throws where locking is unsupported */ }
  if (doc.fullscreenElement && canLockLandscape(browser)) await doc.exitFullscreen?.().catch(() => {});
}

/**
 * Watches the orientation and the current screen, and blocks the search while the device is upright.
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
  // Entering or leaving the search changes body[data-route]: re-check then.
  const routeWatch = typeof win.MutationObserver === 'function' && doc.body ? new win.MutationObserver(check) : null;
  routeWatch?.observe(doc.body, { attributes: true, attributeFilter: ['data-route'] });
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
      routeWatch?.disconnect();
    },
  };
}
