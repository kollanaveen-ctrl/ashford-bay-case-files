// Reads the AI's track record (counters kept in the database by /api/stats) for the AI developer view.

export const STATS_TIMEOUT_MS = 5000;

/** @returns {Promise<object|null>} the stats, or null when the database or network is unavailable */
export async function fetchAiStats({ fetchImpl = globalThis.fetch, timeoutMs = STATS_TIMEOUT_MS } = {}) {
  if (typeof fetchImpl !== 'function') return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl('/api/stats', { method: 'GET', signal: controller.signal });
    if (!response.ok) return null;
    const data = await response.json();
    return data?.ok && data.overall ? data : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Plain-language lines for one record, e.g. "37 calls, 89.2% answered live". */
export function describeRecord(record) {
  if (!record || !record.calls) return ['No AI calls recorded yet.'];
  const lines = [`${record.calls} calls, ${record.liveRate}% answered live (${record.live} live, ${record.offline} offline)`];
  if (record.avgLiveLatencyMs !== null) lines.push(`Average live answer: ${(record.avgLiveLatencyMs / 1000).toFixed(1)} s`);
  if (record.tokensIn || record.tokensOut) lines.push(`Tokens: ${record.tokensIn} in, ${record.tokensOut} out`);
  if (record.fallbackReasons.length) {
    lines.push(`Fallback reasons: ${record.fallbackReasons.map((r) => `${r.reason} ${r.count}`).join(', ')}`);
  }
  return lines;
}
