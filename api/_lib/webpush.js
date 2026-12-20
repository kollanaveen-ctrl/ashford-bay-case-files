// Web Push with plain fetch and Node's crypto (no library). We send "tickle" pushes with no payload, so no
// payload encryption is needed: the service worker wakes up and fetches the latest taunt from /api/push.
// VAPID (RFC 8292) proves the push comes from this server: an ES256-signed JWT plus our public key.
import { createPrivateKey, sign } from 'node:crypto';

export const PUSH_TIMEOUT_MS = 5000;
export const PUSH_TTL_SEC = 6 * 60 * 60; // a push waits up to 6 hours for an offline device
const JWT_LIFETIME_SEC = 12 * 60 * 60;
const SUBJECT = 'https://ashford-bay-case-files.vercel.app';

// Only real browser push services: the server must never be tricked into calling arbitrary URLs (SSRF).
const PUSH_HOSTS = [/^fcm\.googleapis\.com$/, /^updates\.push\.services\.mozilla\.com$/, /^[a-z0-9-]+\.notify\.windows\.com$/, /^web\.push\.apple\.com$/];

const b64url = (buf) => Buffer.from(buf).toString('base64url');

/** @returns {boolean} true when `endpoint` is an https URL on a known browser push service */
export function isPushEndpoint(endpoint) {
  if (typeof endpoint !== 'string' || endpoint.length > 1000) return false;
  try {
    const url = new URL(endpoint);
    return url.protocol === 'https:' && !url.port && !url.username && PUSH_HOSTS.some((re) => re.test(url.hostname));
  } catch {
    return false;
  }
}

/**
 * VAPID keys from the environment: VAPID_PUBLIC_KEY (65-byte uncompressed P-256 point, base64url) and
 * VAPID_PRIVATE_KEY (the 32-byte private scalar, base64url).
 * @returns {{ publicKey: string, key: import('node:crypto').KeyObject } | null}
 */
export function resolveVapid(env = {}) {
  const pub = env.VAPID_PUBLIC_KEY;
  const priv = env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) return null;
  try {
    const point = Buffer.from(pub, 'base64url');
    if (point.length !== 65 || point[0] !== 4) return null;
    const key = createPrivateKey({
      key: { kty: 'EC', crv: 'P-256', d: priv, x: b64url(point.subarray(1, 33)), y: b64url(point.subarray(33, 65)) },
      format: 'jwk',
    });
    return { publicKey: pub, key };
  } catch {
    return null;
  }
}

/** The signed VAPID JWT for one push service origin. */
export function vapidJwt(vapid, audience, nowSec = Math.floor(Date.now() / 1000)) {
  const header = b64url(JSON.stringify({ typ: 'JWT', alg: 'ES256' }));
  const claims = b64url(JSON.stringify({ aud: audience, exp: nowSec + JWT_LIFETIME_SEC, sub: SUBJECT }));
  const signature = sign('sha256', Buffer.from(`${header}.${claims}`), { key: vapid.key, dsaEncoding: 'ieee-p1363' });
  return `${header}.${claims}.${b64url(signature)}`;
}

/**
 * Sends one empty push. Never throws.
 * @returns {Promise<{ ok: boolean, gone: boolean, status: number }>} gone = the subscription no longer exists
 */
export async function sendPush(vapid, endpoint, { fetchImpl = globalThis.fetch, timeoutMs = PUSH_TIMEOUT_MS, nowSec } = {}) {
  if (!isPushEndpoint(endpoint)) return { ok: false, gone: true, status: 0 };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const jwt = vapidJwt(vapid, new URL(endpoint).origin, nowSec);
    const response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: { authorization: `vapid t=${jwt}, k=${vapid.publicKey}`, ttl: String(PUSH_TTL_SEC), urgency: 'normal', 'content-length': '0' },
      signal: controller.signal,
    });
    const status = response.status;
    return { ok: status >= 200 && status < 300, gone: status === 404 || status === 410, status };
  } catch {
    return { ok: false, gone: false, status: 0 };
  } finally {
    clearTimeout(timer);
  }
}
