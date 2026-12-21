// Calls the language model with plain fetch (no SDK). Providers, in order of precedence:
//   1. Vercel AI Gateway (OpenAI-compatible) with AI_GATEWAY_API_KEY, or VERCEL_OIDC_TOKEN from the environment
//   2. Anthropic Messages API with ANTHROPIC_API_KEY
//   3. Google Gemini (OpenAI-compatible endpoint) with GEMINI_API_KEY
//   4. OpenRouter (OpenAI-compatible) with OPENROUTER_API_KEY, free models by default (kept as a backup)
//   5. Vercel AI Gateway with the x-vercel-oidc-token request header (injected by Vercel on deployments)
// Secrets never leave this module: results carry only the model name, usage and latency.

export const GATEWAY_URL = 'https://ai-gateway.vercel.sh/v1/chat/completions';
export const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';
export const DEFAULT_GATEWAY_MODEL = 'anthropic/claude-haiku-5.5';
export const DEFAULT_ANTHROPIC_MODEL = 'claude-haiku-5-5';
export const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions';
export const DEFAULT_GEMINI_MODEL = 'gemini-3.8-flash-lite'; // override with GEMINI_MODEL
// Gemini counts its thinking inside max_tokens; leave room so the JSON reply is not cut off.
export const GEMINI_MAX_TOKENS = 1000;
export const GEMINI_TIMEOUT_MS = 45000; // TEMP: measuring real latency on the preview
export const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
// Free models with structured-output support; OpenRouter tries them in order when one is busy or rate-limited.
// Order from live tests: muse-ember answered within budget; glm-5.3 spent 600 tokens reasoning before its JSON.
export const DEFAULT_OPENROUTER_MODEL = 'meta/muse-ember-1.1:free';
// No 'openrouter/free' catch-all: it can route to tiny models that run out of tokens before answering.
export const OPENROUTER_FALLBACK_MODELS = Object.freeze(['nvidia/nemotron-3.5-super-vl:free', 'z-ai/glm-5.3:free']);
// Free models may reason before answering; give them room so the JSON reply is not cut off.
export const OPENROUTER_MAX_TOKENS = 1000;
// Free models are slower and vary with load; measured 3-7 s per call on the preview.
export const OPENROUTER_TIMEOUT_MS = 13000;
export const MODEL_TIMEOUT_MS = 7000;
// Room for a short JSON reply plus Haiku 5.5's (adaptive, low-effort) thinking. Replies themselves are capped far lower.
export const MAX_TOKENS = 600;
const ANTHROPIC_VERSION = '2026-10-21';

/** @returns {{ kind: 'gateway'|'anthropic'|'gemini'|'openrouter', auth: string, token: string, model: string } | null} */
export function resolveProvider(env = {}, headers = {}) {
  const gatewayModel = env.AI_MODEL || DEFAULT_GATEWAY_MODEL;
  if (env.AI_GATEWAY_API_KEY) return { kind: 'gateway', auth: 'api_key', token: env.AI_GATEWAY_API_KEY, model: gatewayModel };
  if (env.VERCEL_OIDC_TOKEN) return { kind: 'gateway', auth: 'oidc_env', token: env.VERCEL_OIDC_TOKEN, model: gatewayModel };
  if (env.ANTHROPIC_API_KEY) return { kind: 'anthropic', auth: 'api_key', token: env.ANTHROPIC_API_KEY, model: env.ANTHROPIC_MODEL || DEFAULT_ANTHROPIC_MODEL };
  if (env.GEMINI_API_KEY) return { kind: 'gemini', auth: 'api_key', token: env.GEMINI_API_KEY, model: env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL };
  if (env.OPENROUTER_API_KEY) return { kind: 'openrouter', auth: 'api_key', token: env.OPENROUTER_API_KEY, model: env.OPENROUTER_MODEL || DEFAULT_OPENROUTER_MODEL };
  const headerToken = headers['x-vercel-oidc-token'];
  if (typeof headerToken === 'string' && headerToken) return { kind: 'gateway', auth: 'oidc_header', token: headerToken, model: gatewayModel };
  return null;
}

function gatewayRequest(provider, { system, user, schema, schemaName }) {
  return {
    url: GATEWAY_URL,
    headers: { authorization: `Bearer ${provider.token}`, 'content-type': 'application/json' },
    body: {
      model: provider.model,
      max_tokens: MAX_TOKENS,
      // No temperature: Claude Haiku 5.5 rejects non-default sampling parameters.
      messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
      response_format: { type: 'json_schema', json_schema: { name: schemaName, strict: true, schema } },
    },
  };
}

function geminiRequest(provider, prompt) {
  const { system, user, schema, schemaName } = prompt;
  return {
    url: GEMINI_URL,
    headers: { authorization: `Bearer ${provider.token}`, 'content-type': 'application/json' },
    body: {
      model: provider.model,
      max_tokens: prompt.maxTokens ?? GEMINI_MAX_TOKENS,
      temperature: 0.4,
      reasoning_effort: 'low', // lowest level gemini-3.8-flash accepts ('none' maps to MINIMAL: HTTP 400)
      messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
      response_format: { type: 'json_schema', json_schema: { name: schemaName, strict: true, schema } },
    },
  };
}

function openRouterRequest(provider, prompt) {
  const { system, user, schema, schemaName } = prompt;
  const fallbacks = OPENROUTER_FALLBACK_MODELS.filter((m) => m !== provider.model);
  return {
    url: OPENROUTER_URL,
    headers: { authorization: `Bearer ${provider.token}`, 'content-type': 'application/json', 'x-title': 'Sherlock Holmes' },
    body: {
      model: provider.model,
      models: [provider.model, ...fallbacks],
      max_tokens: prompt.maxTokens ?? OPENROUTER_MAX_TOKENS, // a caller may allow more room (taunts think longer)
      temperature: 0.4,
      messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
      response_format: { type: 'json_schema', json_schema: { name: schemaName, strict: true, schema } },
      provider: { require_parameters: true }, // only route to hosts that honour the JSON schema
      reasoning: { effort: 'low', exclude: true }, // keep thinking short and out of the reply
    },
  };
}

function anthropicRequest(provider, { system, user, schema }) {
  return {
    url: ANTHROPIC_URL,
    headers: { 'x-api-key': provider.token, 'anthropic-version': ANTHROPIC_VERSION, 'content-type': 'application/json' },
    body: {
      model: provider.model,
      max_tokens: MAX_TOKENS,
      system,
      messages: [{ role: 'user', content: user }],
      output_config: { effort: 'low', format: { type: 'json_schema', schema } },
    },
  };
}

/** Pulls the JSON text and usage out of either provider's response. */
function extract(kind, data) {
  if (kind === 'anthropic') {
    if (data?.stop_reason === 'refusal') return { error: 'refusal' };
    const text = (data?.content ?? []).filter((b) => b.type === 'text').map((b) => b.text).join('');
    return { text, usage: { input: data?.usage?.input_tokens ?? null, output: data?.usage?.output_tokens ?? null }, model: data?.model };
  }
  const choice = data?.choices?.[0];
  if (choice?.finish_reason === 'content_filter') return { error: 'refusal' };
  return { text: choice?.message?.content ?? '', finish: choice?.finish_reason ?? null, usage: { input: data?.usage?.prompt_tokens ?? null, output: data?.usage?.completion_tokens ?? null }, model: data?.model };
}

function parseObject(text) {
  try {
    const value = JSON.parse(text);
    return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}

/** Parses the model's JSON object; tolerates code fences and prose around it (common with free models). */
export function parseModelJson(text) {
  const trimmed = String(text ?? '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  const direct = parseObject(trimmed);
  if (direct) return direct;
  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');
  return start >= 0 && end > start ? parseObject(trimmed.slice(start, end + 1)) : null;
}

const ERROR_BODY_MAX = 300;

/** Logs why the provider refused a call: status, provider, auth source and the provider's own error text (never the token or player text). */
async function logProviderError(provider, response) {
  const body = typeof response.text === 'function' ? await response.text().catch(() => '') : '';
  console.error(JSON.stringify({
    evt: 'ai_provider_error', status: response.status, provider: provider.kind, auth: provider.auth, model: provider.model,
    body: String(body).replaceAll(provider.token, '[token]').slice(0, ERROR_BODY_MAX),
  }));
}

/**
 * @param {{ system: string, user: string, schema: object, schemaName: string }} prompt
 * @param {{ env?: object, headers?: object, fetchImpl?: Function, timeoutMs?: number }} deps
 * @returns {Promise<{ ok: boolean, json?: object, reason?: string, model: string|null, usage?: object, latencyMs: number }>}
 */
export async function callModel(prompt, { env = {}, headers = {}, fetchImpl = globalThis.fetch, timeoutMs } = {}) {
  const provider = resolveProvider(env, headers);
  if (!provider) return { ok: false, reason: 'no_credentials', model: null, latencyMs: 0 };
  const defaultLimit = { openrouter: OPENROUTER_TIMEOUT_MS, gemini: GEMINI_TIMEOUT_MS }[provider.kind] ?? MODEL_TIMEOUT_MS;
  const limitMs = timeoutMs ?? defaultLimit;
  const build = { anthropic: anthropicRequest, gemini: geminiRequest, openrouter: openRouterRequest }[provider.kind] ?? gatewayRequest;
  const request = build(provider, prompt);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), limitMs);
  const started = Date.now();
  const finish = (fields) => ({ model: provider.model, latencyMs: Date.now() - started, ...fields });
  try {
    const response = await fetchImpl(request.url, {
      method: 'POST', headers: request.headers, body: JSON.stringify(request.body), signal: controller.signal,
    });
    if (!response.ok) {
      await logProviderError(provider, response);
      return finish({ ok: false, reason: `http_${response.status}` });
    }
    const data = await response.json().catch(() => null);
    // An abort while the body is still downloading is a timeout, not bad JSON.
    if (!data) return finish({ ok: false, reason: controller.signal.aborted ? 'timeout' : 'malformed_json' });
    const out = extract(provider.kind, data);
    if (out.error) return finish({ ok: false, reason: out.error });
    const json = parseModelJson(out.text);
    if (!json) {
      // Shape only, never the text: it can echo the player's question.
      console.error(JSON.stringify({ evt: 'ai_malformed_json', provider: provider.kind, model: out.model || provider.model, finish: out.finish ?? null, chars: String(out.text ?? '').length }));
      return finish({ ok: false, reason: 'malformed_json', usage: out.usage });
    }
    return finish({ ok: true, json, usage: out.usage, model: out.model || provider.model });
  } catch (error) {
    return finish({ ok: false, reason: error?.name === 'AbortError' ? 'timeout' : 'network_error' });
  } finally {
    clearTimeout(timer);
  }
}
