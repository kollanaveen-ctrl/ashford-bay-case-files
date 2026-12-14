// Android phones held upright: the crime-scene search opens full screen and turned sideways, where the whole room
// fills the screen. Android Chrome allows an orientation lock only in full screen, and only from a tap, so
// enterLandscape must be called straight from the Play button's click handler. iPhone Safari cannot lock the
// orientation at all, so iPhones (and every other device) keep the normal portrait view and its rotate tip.
// `browser` is { doc, win } so the logic can be tested without a real browser.

const defaultBrowser = () => (typeof document === 'undefined' || typeof window === 'undefined' ? null : { doc: document, win: window });

/** @returns {boolean} true when this device should switch to landscape for a search */
export function shouldAutoLandscape(browser = defaultBrowser()) {
  if (!browser) return false;
  const { doc, win } = browser;
  const android = /Android/i.test(win.navigator?.userAgent ?? '');
  const canLock = typeof win.screen?.orientation?.lock === 'function';
  const canFullscreen = Boolean(doc.fullscreenEnabled) && typeof doc.documentElement?.requestFullscreen === 'function';
  const upright = win.matchMedia?.('(orientation: portrait)').matches ?? false;
  const touch = win.matchMedia?.('(pointer: coarse)').matches ?? false;
  return android && canLock && canFullscreen && upright && touch;
}

/**
 * Full screen, then a landscape lock. A refused lock leaves full screen again so nothing changes for the player.
 * @returns {Promise<boolean>} true when the screen is now locked sideways
 */
export async function enterLandscape(browser = defaultBrowser()) {
  if (!shouldAutoLandscape(browser)) return false;
  const { doc, win } = browser;
  try {
    await doc.documentElement.requestFullscreen({ navigationUI: 'hide' });
    await win.screen.orientation.lock('landscape');
    return true;
  } catch {
    // Expected on some Android browsers: fall back to the normal view.
    if (doc.fullscreenElement) await doc.exitFullscreen().catch(() => {});
    return false;
  }
}

/** Undoes enterLandscape when the search ends. Safe to call when it was never entered. */
export async function exitLandscape(browser = defaultBrowser()) {
  if (!browser) return;
  const { doc, win } = browser;
  try { win.screen?.orientation?.unlock?.(); } catch { /* unlock throws where locking is unsupported */ }
  if (doc.fullscreenElement) await doc.exitFullscreen().catch(() => {});
}
