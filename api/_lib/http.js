// Minimal HTTP helpers for Vercel Node functions (no framework). Works with plain Node req/res objects too.

export const MAX_BODY_BYTES = 4096;

export class HttpError extends Error {
  constructor(status, code, details = []) {
    super(code);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

/** Reads and parses the JSON body, enforcing the size cap. Vercel may have parsed it already (req.body). */
export async function readJsonBody(req, maxBytes = MAX_BODY_BYTES) {
  const declared = Number(req.headers?.['content-length']);
  if (Number.isFinite(declared) && declared > maxBytes) throw new HttpError(413, 'body_too_large');
  let raw;
  if (req.body !== undefined && req.body !== null) {
    raw = typeof req.body === 'string' ? req.body : Buffer.isBuffer(req.body) ? req.body.toString('utf8') : JSON.stringify(req.body);
  } else {
    raw = await readStream(req, maxBytes);
  }
  if (Buffer.byteLength(raw, 'utf8') > maxBytes) throw new HttpError(413, 'body_too_large');
  try {
    const parsed = JSON.parse(raw || '{}');
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not an object');
    return parsed;
  } catch {
    throw new HttpError(400, 'invalid_json');
  }
}

function readStream(req, maxBytes) {
  return new Promise((resolve, reject) => {
    if (typeof req.on !== 'function') { resolve(''); return; }
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) { reject(new HttpError(413, 'body_too_large')); req.destroy?.(); return; }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', () => reject(new HttpError(400, 'read_error')));
  });
}

export function sendJson(res, status, body, extraHeaders = {}) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  Object.entries(extraHeaders).forEach(([k, v]) => res.setHeader(k, v));
  res.end(JSON.stringify(body));
}

/** Best-effort client IP (first x-forwarded-for hop on Vercel). */
export function clientIp(req) {
  const forwarded = String(req.headers?.['x-forwarded-for'] ?? '').split(',')[0].trim();
  return forwarded || String(req.headers?.['x-real-ip'] ?? '') || req.socket?.remoteAddress || 'unknown';
}
