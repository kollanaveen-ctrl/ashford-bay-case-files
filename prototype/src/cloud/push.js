// Browser side of Rowan Vale's push taunts: feature check, permission, subscribe/unsubscribe and "taunt me now".
// Every function resolves to a plain result and never throws, so a browser without push support simply shows why.

export const PUSH_TIMEOUT_MS = 35000; // "taunt me now" waits for an AI line (the server allows a taunt up to 25 s)

/** Turns the server's base64url VAPID key into the bytes the browser wants. */
export function base64UrlToBytes(text) {
  const base64 = `${text}${'='.repeat((4 - (text.length % 4)) % 4)}`.replace(/-/g, '+').replace(/_/g, '/');
  const binary = globalThis.atob(base64);
  return Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
}

/** @returns {'ok'|'no_support'|'ios_needs_install'} */
export function pushSupport(env = globalThis) {
  const nav = env.navigator;
  if (!nav?.serviceWorker || !env.PushManager || !env.Notification) {
    const ios = /iPhone|iPad|iPod/.test(nav?.userAgent ?? '');
    return ios ? 'ios_needs_install' : 'no_support';
  }
  return 'ok';
}

async function postJson(fetchImpl, body, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl('/api/push', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: controller.signal,
    });
    return { status: response.status, data: await response.json().catch(() => null) };
  } catch {
    return { status: 0, data: null };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * @param {{ env?: object, fetchImpl?: Function, timeoutMs?: number }} [deps] injectable for tests
 */
export function createPush(deps = {}) {
  const env = deps.env ?? globalThis;
  const fetchImpl = deps.fetchImpl ?? globalThis.fetch;
  const timeoutMs = deps.timeoutMs ?? PUSH_TIMEOUT_MS;

  async function registration() {
    return env.navigator.serviceWorker.register('/sw.js', { scope: '/' });
  }

  async function currentSubscription() {
    if (pushSupport(env) !== 'ok') return null;
    try {
      const reg = await env.navigator.serviceWorker.getRegistration('/');
      return reg ? await reg.pushManager.getSubscription() : null;
    } catch {
      return null;
    }
  }

  return {
    support: () => pushSupport(env),
    /** @returns {Promise<boolean>} whether this browser is subscribed */
    async isOn() { return Boolean(await currentSubscription()); },

    /** @returns {Promise<{ ok: boolean, reason?: string }>} */
    async enable(caseId) {
      const support = pushSupport(env);
      if (support !== 'ok') return { ok: false, reason: support };
      try {
        const permission = await env.Notification.requestPermission();
        if (permission !== 'granted') return { ok: false, reason: 'denied' };
        const keyResponse = await fetchImpl('/api/push', { method: 'GET' });
        const keyData = keyResponse.ok ? await keyResponse.json() : null;
        if (!keyData?.publicKey) return { ok: false, reason: 'unavailable' };
        const reg = await registration();
        const sub = (await reg.pushManager.getSubscription())
          ?? await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: base64UrlToBytes(keyData.publicKey) });
        const { status } = await postJson(fetchImpl, { action: 'subscribe', subscription: sub.toJSON(), caseId }, timeoutMs);
        return status === 200 ? { ok: true } : { ok: false, reason: 'unavailable' };
      } catch {
        return { ok: false, reason: 'unavailable' };
      }
    },

    /** @returns {Promise<boolean>} true when this browser is no longer subscribed */
    async disable() {
      const sub = await currentSubscription();
      if (!sub) return true;
      await postJson(fetchImpl, { action: 'unsubscribe', endpoint: sub.endpoint }, timeoutMs);
      try { return await sub.unsubscribe(); } catch { return false; }
    },

    /** Asks the server for a fresh taunt and a push right now (for the demo). */
    async tauntNow(caseId) {
      const sub = await currentSubscription();
      if (!sub) return { ok: false, reason: 'not_subscribed' };
      const { status, data } = await postJson(fetchImpl, { action: 'taunt', endpoint: sub.endpoint, caseId }, timeoutMs);
      if (status === 200 && data?.sent) return { ok: true, source: data.source, body: data.body };
      if (status === 429) return { ok: false, reason: 'rate_limited' };
      return { ok: false, reason: data?.gone ? 'gone' : 'unavailable' };
    },
  };
}
