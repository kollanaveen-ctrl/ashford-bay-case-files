// Optional interrogation (route { name: 'interrogate', suspectId }). Never costs lives; Back returns to the case.
// Preset questions are authored; free questions and presented evidence are voiced by the AI (when live), using only
// facts the player has unlocked. The transcript lives in memory only and is dropped when the screen closes.
import { h, button, portrait, withIcon } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { evidencePicture } from '../ui/cards.js';
import { askSuspect } from '../ai/client.js';
import { unlockedPresets } from '../ai/kb.js';
import { aiBadge } from './rival.js';

const MAX_QUESTION = 160;
const TRANSCRIPT_STYLE = { maxHeight: '45vh', overflowY: 'auto', display: 'grid', gap: '8px', padding: '8px' };
const ROW_STYLE = { display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px' };

function profileHeader(suspect) {
  const facts = [['Age', suspect.ageRange ?? suspect.age], ['Occupation', suspect.occupation ?? suspect.job],
    ['Relation', suspect.relation], ['Account of the night', suspect.alibi]].filter(([, v]) => v);
  return h('div', { class: 'paper', style: { display: 'flex', gap: '12px', padding: '12px', alignItems: 'flex-start' } },
    portrait(suspect, 'lg'),
    h('div', {}, h('h3', {}, suspect.name),
      h('dl', { class: 'small', style: { margin: 0 } }, facts.flatMap(([k, v]) => [h('dt', { class: 'muted' }, k), h('dd', { style: { margin: '0 0 4px' } }, String(v))]))));
}

export function renderInterrogateScreen(ctx, route) {
  const { caseData } = ctx;
  const suspect = caseData.suspects?.[route.suspectId];
  const profile = caseData.interrogation?.[route.suspectId];
  const back = button(withIcon('back', 'Case file'), () => ctx.toCase(), 'ghost small');
  const head = h('div', { class: 'screen-head' }, h('h2', {}, icon('talk'), h('span', {}, 'Interrogation')), back);
  const progress = () => ctx.getState().progress;
  if (!suspect || !profile || !progress().suspects.includes(route.suspectId)) {
    return { node: h('section', { class: 'story-screen' }, head, h('p', { class: 'panel' }, 'You cannot question this person yet.')) };
  }

  const view = { disposed: false, busy: false, transcript: [] };
  const log = h('div', { class: 'transcript paper', role: 'log', 'aria-live': 'polite', 'aria-label': 'Transcript', style: TRANSCRIPT_STYLE });
  const presetRow = h('div', { class: 'presets', style: ROW_STYLE });
  const picker = h('div', { class: 'evidence-picker', hidden: true, style: { ...ROW_STYLE } });
  const challengeRow = h('div', { style: ROW_STYLE });
  const counter = h('span', { class: 'muted small' }, `0/${MAX_QUESTION}`);
  const input = h('input', {
    type: 'text', class: 'text-input', maxlength: String(MAX_QUESTION), placeholder: 'Ask your own question',
    'aria-label': 'Your question', style: { flex: '1', minHeight: '44px' },
    oninput: () => { counter.textContent = `${input.value.length}/${MAX_QUESTION}`; },
    onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); askOwn(); } },
  });
  const askBtn = button('Ask', () => askOwn(), 'primary');
  const evidenceBtn = button(withIcon('evidence', 'Present evidence'), () => { picker.hidden = !picker.hidden; }, 'ghost');

  function addEntry(who, text, result = null) {
    const entry = { who, text, source: result?.source ?? null };
    view.transcript = [...view.transcript, entry];
    log.append(h('div', { class: `line ${who}`, style: { textAlign: who === 'you' ? 'right' : 'left' } },
      h('strong', {}, who === 'you' ? 'You' : suspect.name), ' ', result ? aiBadge(result, 'Offline') : null,
      h('p', { style: { margin: '2px 0 0' } }, text)));
    log.scrollTop = log.scrollHeight;
  }

  // While the AI answers (often 5-10 s on free models) show that the suspect is thinking, so the wait reads as intended.
  const thinking = h('div', { class: 'line them thinking', 'aria-label': `${suspect.name} is thinking` },
    h('strong', {}, suspect.name),
    h('p', { style: { margin: '2px 0 0' } }, 'is thinking', h('span', { class: 'dots', 'aria-hidden': 'true' }, h('i', {}), h('i', {}), h('i', {}))));

  function setBusy(busy) {
    view.busy = busy;
    if (busy) { log.append(thinking); log.scrollTop = log.scrollHeight; } else thinking.remove();
    [askBtn, evidenceBtn, input, ...presetRow.children, ...picker.children, ...challengeRow.children].forEach((el) => { el.disabled = busy; });
  }

  async function ask(request, shownQuestion) {
    if (view.busy) return null;
    addEntry('you', shownQuestion);
    setBusy(true);
    const result = await askSuspect({ caseData, suspectId: route.suspectId, progress: progress(), ...request });
    if (view.disposed) return null;
    setBusy(false);
    if (!result) { addEntry('them', 'They have nothing to say about that.'); return null; }
    if (result.authoredReaction && result.source === 'live' && result.authoredReaction !== result.reply) {
      addEntry('them', result.authoredReaction, { source: 'offline', fallbackReason: 'authored_reaction' });
    }
    addEntry('them', result.reply, result);
    return result;
  }

  function askOwn() {
    const question = input.value.trim().slice(0, MAX_QUESTION);
    if (!question) return;
    input.value = '';
    counter.textContent = `0/${MAX_QUESTION}`;
    ask({ question }, question);
  }

  async function present(evidenceId) {
    picker.hidden = true;
    challengeRow.replaceChildren();
    const evidence = caseData.evidence[evidenceId];
    await ask({ evidenceId }, `(Shows: ${evidence.name})`);
    const contradiction = profile.contradictions?.[evidenceId];
    const ready = contradiction && (contradiction.requires ?? []).every((t) => progress().doneTasks.includes(t));
    if (ready && !view.disposed) {
      challengeRow.replaceChildren(button(withIcon('arrest', 'Challenge inconsistency'), () => {
        challengeRow.replaceChildren();
        ask({ evidenceId, challenge: true }, contradiction.line);
      }, 'primary'));
    }
  }

  unlockedPresets(profile, progress()).forEach((p) => presetRow.append(button(p.q, () => ask({ presetId: p.id }, p.q), 'ghost small', { style: { minHeight: '44px' } })));
  progress().evidence.forEach((id) => {
    const e = caseData.evidence[id];
    if (e) picker.append(button([evidencePicture(e, 'ev-photo'), h('span', {}, e.name)], () => present(id), 'ghost small', { style: { minHeight: '44px' } }));
  });

  const node = h('section', { class: 'story-screen interrogate-screen', style: { maxWidth: '760px', margin: '0 auto' } },
    head, profileHeader(suspect),
    h('p', { class: 'muted small' }, 'Questioning is optional and never costs a life. Answers marked Live AI are voiced by a model from the case file.'),
    log,
    h('h3', { class: 'small' }, 'Questions'), presetRow,
    h('div', { style: { ...ROW_STYLE, alignItems: 'center' } }, input, counter, askBtn),
    h('div', { style: ROW_STYLE }, evidenceBtn), picker, challengeRow);
  return { node, dispose: () => { view.disposed = true; view.transcript = []; } };
}
