// Cloud save client: backs the local save up to the database a few seconds after it changes, and loads a save
// by code on another device. It never throws and never blocks the game: localStorage stays the main save, and
// when the database or the network is unavailable the status simply says "saved on this device only".
import { generateSaveCode, isSaveCode } from './saveCode.js';

export const CODE_KEY = 'sherlock-save-code';
export const PUSH_DELAY_MS = 8000;
export const CLOUD_TIMEOUT_MS = 5000;

/**
 * @param {{ readKey: (k: string) => string|null, writeKey: (k: string, v: string) => boolean,
 *   fetchImpl?: Function, delayMs?: number, timeoutMs?: number, now?: () => number,
 *   setTimer?: Function, clearTimer?: Function, makeCode?: () => string }} deps
 */
export function createCloudSave(deps) {
  const fetchImpl = deps.fetchImpl ?? globalThis.fetch;
  const delayMs = deps.delayMs ?? PUSH_DELAY_MS;
  const timeoutMs = deps.timeoutMs ?? CLOUD_TIMEOUT_MS;
  const setTimer = deps.setTimer ?? setTimeout;
  const clearTimer = deps.clearTimer ?? clearTimeout;
  const listeners = new Set();
  let status = { state: 'idle', savedAt: null };
  let pending = null;
  let timer = null;

  const setStatus = (next) => {
    status = { ...status, ...next };
    listeners.forEach((fn) => fn(status));
  };

  function code() {
    const stored = deps.readKey(CODE_KEY);
    if (isSaveCode(stored)) return stored;
    const fresh = (deps.makeCode ?? generateSaveCode)();
    deps.writeKey(CODE_KEY, fresh);
    return fresh;
  }

  async function post(body) {
    if (typeof fetchImpl !== 'function') return { status: 0, data: null };
    const controller = new AbortController();
    const t = setTimer(() => controller.abort(), timeoutMs);
    try {
      const response = await fetchImpl('/api/save', {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: controller.signal,
      });
      const data = await response.json().catch(() => null);
      return { status: response.status, data };
    } catch {
      return { status: 0, data: null };
    } finally {
      clearTimer(t);
    }
  }

  async function push(state) {
    setStatus({ state: 'saving' });
    const { status: http, data } = await post({ action: 'put', code: code(), save: state });
    if (http === 200 && data?.ok) setStatus({ state: 'saved', savedAt: data.savedAt });
    else setStatus({ state: 'offline' });
    return status;
  }

  return {
    code,
    status: () => status,
    onStatus(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    /** Backs `state` up after a short quiet period, so a burst of moves becomes one request. */
    schedule(state) {
      pending = state;
      if (timer !== null) clearTimer(timer);
      timer = setTimer(() => { timer = null; const next = pending; pending = null; push(next); }, delayMs);
    },
    /** Drops a waiting backup (before a delete or a restore, so old progress is never uploaded afterwards). */
    cancel() {
      if (timer !== null) clearTimer(timer);
      timer = null;
      pending = null;
    },
    /** Sends any waiting backup now (used when the player leaves the page). */
    flush() {
      if (timer === null) return null;
      clearTimer(timer);
      timer = null;
      const next = pending;
      pending = null;
      return push(next);
    },
    push,
    /** @returns {Promise<{ ok: true, save: object, savedAt: string } | { ok: false, reason: string }>} */
    async load(codeToLoad) {
      if (!isSaveCode(codeToLoad)) return { ok: false, reason: 'bad_code' };
      const { status: http, data } = await post({ action: 'get', code: codeToLoad });
      if (http === 200 && data?.ok && data.save) return { ok: true, save: data.save, savedAt: data.savedAt };
      return { ok: false, reason: http === 404 ? 'not_found' : 'unavailable' };
    },
    /** Uses a loaded code from now on, so this device keeps backing up to the same save. */
    adopt(codeToUse) {
      if (isSaveCode(codeToUse)) deps.writeKey(CODE_KEY, codeToUse);
    },
    /** Deletes this device's cloud save (best-effort). */
    async remove() {
      const stored = deps.readKey(CODE_KEY);
      if (!isSaveCode(stored)) return false;
      const { status: http } = await post({ action: 'delete', code: stored });
      return http === 200;
    },
  };
}
