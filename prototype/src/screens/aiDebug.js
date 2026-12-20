// Developer RAG demo (route { name: 'aidebug' }, opened with ?ai-debug or from Settings).
// Shows exactly what the AI layer does: the active case and progress used, retrieved facts with scores,
// the model, latency, validation result, fallback reason and the raw structured response. No secrets are involved.
import { h, button, withIcon } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { CASES } from '../data/cases.js';
import { askRival, askSuspect } from '../ai/client.js';
import { retrieveFacts } from '../ai/retrieval.js';
import { skillProfile } from '../ai/adaptive.js';
import { fetchAiStats, describeRecord } from '../cloud/aiStats.js';

const MAX_QUESTION = 160;
const PRE_STYLE = { whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontSize: '0.8em', maxHeight: '40vh', overflow: 'auto' };

/** Progress after doing every task that passes `keep`, in order (effects applied). */
function progressAfter(caseData, keep) {
  return caseData.tasks.filter(keep).reduce((p, t) => ({
    ...p,
    doneTasks: [...p.doneTasks, t.id],
    evidence: [...new Set([...p.evidence, ...(t.effects?.evidence ?? [])])],
    suspects: [...new Set([...p.suspects, ...(t.effects?.suspects ?? [])])],
  }), { doneTasks: [], evidence: [], suspects: [], traits: [], deductions: [], mistakes: [], solved: false, lives: 3 });
}

function progressFor(ctx, caseData, preset) {
  if (preset === 'save' && caseData.id === ctx.getState().activeCase) return ctx.getState().progress;
  if (preset === 'chapter1') return progressAfter(caseData, (t) => t.chapter === 1 && t.type !== 'deduction');
  if (preset === 'solved') return { ...progressAfter(caseData, () => true), solved: true };
  return progressAfter(caseData, (t) => t.type !== 'arrest');
}

const select = (label, options, value) => {
  const el = h('select', { class: 'text-input', 'aria-label': label, style: { minHeight: '44px' } },
    options.map(([v, text]) => h('option', { value: v, ...(v === value ? { selected: true } : {}) }, text)));
  return h('label', { class: 'small', style: { display: 'grid', gap: '4px' } }, label, el);
};
const valueOf = (label) => label.querySelector('select').value;
const row = (k, v) => h('div', { class: 'result-row' }, h('span', {}, k), h('strong', {}, String(v)));

export function renderAiDebug(ctx) {
  const view = { disposed: false };
  const cases = Object.keys(CASES).length ? CASES : { [ctx.caseData.id]: ctx.caseData };
  const caseSel = select('Case', Object.values(cases).map((c) => [c.id, `${c.number}. ${c.title}`]), ctx.caseData.id);
  const modeSel = select('Mode', [['rival', 'Rowan (deduction)'], ['suspect', 'Suspect (interrogation)']], 'rival');
  const progSel = select('Progress', [['save', 'Current save'], ['chapter1', 'Chapter 1 done'], ['all', 'Everything but the arrest'], ['solved', 'Solved']], 'all');
  const targetHolder = h('div', {});
  const question = h('input', { type: 'text', class: 'text-input', maxlength: String(MAX_QUESTION), placeholder: 'Question (try a prompt injection)', style: { minHeight: '44px' } });
  const out = h('div', { class: 'paper', style: { padding: '12px' }, 'aria-live': 'polite' });
  const record = h('div', { class: 'paper ai-record', style: { display: 'grid', gap: '4px', padding: '12px', marginBottom: '12px' } });

  /** The AI's track record from the database: every live and offline answer is counted there. */
  async function drawRecord() {
    record.replaceChildren(h('h4', {}, 'AI track record (from the database)'), h('p', { class: 'muted small' }, 'Loading...'));
    const stats = await fetchAiStats();
    if (view.disposed) return;
    const lines = stats
      ? [...describeRecord(stats.overall), `Cloud saves written: ${stats.savesWritten}`]
      : ['The database is not reachable from here (for example when running locally), so no record is shown.'];
    record.replaceChildren(h('h4', {}, 'AI track record (from the database)'), ...lines.map((line) => h('p', { class: 'small' }, line)));
  }

  function drawTarget() {
    const caseData = cases[valueOf(caseSel)];
    const sel = valueOf(modeSel) === 'rival'
      ? select('Deduction task', caseData.tasks.filter((t) => t.type === 'deduction').map((t) => [t.id, t.label]))
      : select('Suspect', Object.entries(caseData.suspects).filter(([id]) => caseData.interrogation?.[id]).map(([id, s]) => [id, s.name]));
    targetHolder.replaceChildren(sel);
  }
  caseSel.querySelector('select').addEventListener('change', drawTarget);
  modeSel.querySelector('select').addEventListener('change', drawTarget);
  drawTarget();

  async function run() {
    const caseData = cases[valueOf(caseSel)];
    const mode = valueOf(modeSel);
    const target = targetHolder.querySelector('select')?.value;
    if (!target) { out.replaceChildren(h('p', {}, 'Nothing to test in this case yet.')); return; }
    const progress = progressFor(ctx, caseData, valueOf(progSel));
    const q = question.value.slice(0, MAX_QUESTION);
    const stats = ctx.getState().stats ?? {};
    out.replaceChildren(h('p', { class: 'muted' }, 'Running...'));
    const result = mode === 'rival'
      ? await askRival({ caseData, taskId: target, progress, stats, question: q, debug: true })
      : await askSuspect({ caseData, suspectId: target, progress: { ...progress, suspects: [...new Set([...progress.suspects, target])] }, question: q || 'Where were you that night?', debug: true });
    if (view.disposed) return;
    const local = retrieveFacts(caseData, progress, { query: q, speaker: mode === 'rival' ? 'rival' : target, limit: 8 });
    showResult(caseData, progress, stats, result, local);
    drawRecord();
  }

  function showResult(caseData, progress, stats, result, local) {
    const safe = result ?? { source: 'offline', validation: { ok: false, errors: ['request does not fit the case'] } };
    const profile = skillProfile(stats, progress);
    const { debug, retrieved, challenge, recorded, ...shown } = safe;
    out.replaceChildren(
      row('Active case', `${caseData.id} (${caseData.title})`),
      row('Progress used', `${progress.doneTasks.length} tasks, ${progress.evidence.length} evidence, solved=${Boolean(progress.solved)}`),
      row('Adaptive profile', `${profile.tier}; weak: ${profile.weakSkills.join(', ') || 'none'}; ${profile.signals.parts.join(' ') || 'no signals'}`),
      row('Source', safe.source === 'live' ? 'Live AI' : 'Offline (authored)'),
      row('Model', safe.model ?? 'none'),
      row('Latency', `${safe.latencyMs ?? 0} ms`),
      row('Validation', safe.validation?.ok ? 'pass' : `fail: ${(safe.validation?.errors ?? []).join('; ')}`),
      row('Fallback reason', safe.fallbackReason ?? 'none'),
      row('Recorded in database', safe.recorded ? 'yes' : 'no'),
      h('h4', {}, 'Retrieved facts (sent to the model)'),
      h('ol', { class: 'small' }, (retrieved ?? []).map((r) => h('li', {}, `${r.id}  score ${r.score}`))),
      h('h4', {}, 'Local retrieval for your question (scores and observations)'),
      h('ol', { class: 'small' }, local.map((r) => h('li', {}, `${r.fact.id} (${r.score}; tags ${r.tagHits}, words ${r.wordHits}, boost ${r.boost}): ${r.fact.observation}`))),
      h('h4', {}, 'Structured response'),
      h('pre', { style: PRE_STYLE }, JSON.stringify(shown, null, 2)),
      debug?.raw ? h('h4', {}, 'Raw model output') : null,
      debug?.raw ? h('pre', { style: PRE_STYLE }, JSON.stringify(debug.raw, null, 2)) : null,
    );
  }

  const node = h('section', { class: 'story-screen ai-debug', style: { maxWidth: '860px', margin: '0 auto' } },
    h('div', { class: 'screen-head' }, h('h2', {}, icon('lab'), h('span', {}, 'AI debug (RAG demo)')),
      button(withIcon('back', 'Back'), () => ctx.back(), 'ghost small')),
    h('div', { class: 'panel paper', style: { display: 'grid', gap: '8px' } },
      caseSel, modeSel, targetHolder, progSel, question, button(withIcon('play', 'Run'), () => run(), 'primary')),
    record, out);
  drawRecord();
  return { node, dispose: () => { view.disposed = true; } };
}
