// Rowan Vale's deduction challenge (route { name: 'deduction', taskId }).
// The AI picks which authored challenge to ask and voices Rowan; the options, the correct answer, lives and rewards
// always come from game data. Network or AI failures fall back to the offline challenge and never cost a life.
import { h, button, portrait, withIcon } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { evidencePicture } from '../ui/cards.js';
import { askRival, askRivalExplain } from '../ai/client.js';
import { evidenceForFacts, factById } from '../ai/kb.js';
import { findTask } from '../logic/caseLogic.js';

const OPTION_STYLE = { minHeight: '48px', width: '100%', textAlign: 'left', justifyContent: 'flex-start', whiteSpace: 'normal' };
const SKELETON_STYLE = { background: 'rgba(127,127,127,0.25)', borderRadius: '8px', height: '1.1em', margin: '0.5em 0' };

/** "Live AI" / "Offline" badge, honest about where the words came from. */
export function aiBadge(result, offlineLabel = 'Offline challenge') {
  const live = result?.source === 'live';
  const title = live ? `Model: ${result.model ?? 'unknown'}` : `Authored fallback${result?.fallbackReason ? ` (${result.fallbackReason})` : ''}`;
  return h('span', {
    class: `badge ai-badge ${live ? 'live' : 'offline'}`, title,
    style: { background: live ? '#1f7a4d' : '#555b66', color: '#fff', padding: '2px 8px', borderRadius: '999px', fontSize: '0.8em' },
  }, live ? 'Live AI' : offlineLabel);
}

function rowanSpeaker(ctx) {
  try { return ctx.speaker('rival'); } catch { return ctx.team?.rival ?? { name: 'Rowan Vale', color: '#5b3f8c' }; }
}

function skeleton() {
  return h('div', { class: 'rival-skeleton', 'aria-busy': 'true', 'aria-label': 'Rowan is thinking' },
    h('div', { style: { ...SKELETON_STYLE, width: '80%' } }), h('div', { style: { ...SKELETON_STYLE, width: '60%' } }),
    ...[1, 2, 3].map(() => h('div', { style: { ...SKELETON_STYLE, height: '48px' } })));
}

/** Drawer listing the evidence (and fact text) behind the challenge, openable before answering. */
function evidenceDrawer(ctx, sourceIds) {
  const items = evidenceForFacts(ctx.caseData, sourceIds).map((e) => h('li', { class: 'evidence-card', style: { display: 'flex', gap: '12px', alignItems: 'center' } },
    evidencePicture(e, 'ev-photo'), h('div', {}, h('strong', {}, e.name), h('p', { class: 'muted small' }, e.about))));
  const facts = sourceIds.map((id) => factById(ctx.caseData, id)).filter(Boolean)
    .map((f) => h('li', { class: 'small' }, f.observation));
  const body = h('div', { class: 'rival-drawer paper', hidden: true, style: { padding: '12px', marginTop: '8px' } },
    h('ul', { style: { listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '8px' } }, items),
    facts.length ? h('ul', { class: 'facts', style: { marginTop: '8px' } }, facts) : null);
  const toggle = button(withIcon('evidence', 'Inspect evidence'), () => {
    body.hidden = !body.hidden;
    toggle.setAttribute('aria-expanded', String(!body.hidden));
  }, 'ghost small', { 'aria-expanded': 'false' });
  return h('div', {}, toggle, body);
}

function header(ctx, task, result) {
  const rowan = rowanSpeaker(ctx);
  return h('div', { class: 'rival-head', style: { display: 'flex', gap: '12px', alignItems: 'center' } },
    portrait(rowan, 'md'),
    h('div', {}, h('strong', {}, rowan.name), h('div', { class: 'muted small' }, task.label)),
    result ? h('div', { style: { marginLeft: 'auto' } }, aiBadge(result)) : null);
}

export function renderRivalScreen(ctx, route) {
  const task = findTask(ctx.caseData, route.taskId);
  const view = { disposed: false, exclude: [], result: null, selected: null, locked: false };
  const body = h('div', { class: 'rival-body', 'aria-live': 'polite' });
  const node = h('section', { class: 'story-screen rival-screen', style: { maxWidth: '720px', margin: '0 auto' } },
    h('div', { class: 'screen-head' }, h('h2', {}, icon('verdict'), h('span', {}, 'Deduction')),
      button(withIcon('back', 'Case file'), () => ctx.toCase(), 'ghost small')),
    body);

  const state = () => ctx.getState();
  const show = (...children) => { if (!view.disposed) body.replaceChildren(...children); };

  async function load() {
    view.selected = null;
    view.locked = false;
    show(h('div', { class: 'panel paper' }, header(ctx, task, null), skeleton()));
    const { progress, stats } = state();
    const result = await askRival({ caseData: ctx.caseData, taskId: task.id, progress, stats, exclude: view.exclude });
    if (view.disposed) return;
    view.result = result;
    if (!result.challenge) showNeedEvidence(result); else showChallenge(result);
  }

  function showNeedEvidence(result) {
    show(h('div', { class: 'panel paper' }, header(ctx, task, result),
      h('p', { class: 'speech' }, result.rivalLine),
      button(withIcon('back', 'Back to the case'), () => ctx.toCase(), 'primary big')));
  }

  function showChallenge(result) {
    const { challenge } = result;
    const options = challenge.options.map((o) => button(h('span', {}, `${o.id.toUpperCase()}. ${o.text}`), () => select(o), 'ghost choice', {
      style: OPTION_STYLE, 'aria-pressed': String(view.selected?.id === o.id),
    }));
    const confirm = h('div', { class: 'rival-confirm' });
    function select(option) {
      if (view.locked) return;
      ctx.sfx.play('click');
      view.selected = option;
      options.forEach((b, i) => b.setAttribute('aria-pressed', String(challenge.options[i].id === option.id)));
      confirm.replaceChildren(h('div', { class: 'paper', style: { padding: '12px', marginTop: '12px' } },
        h('p', {}, 'Lock in deduction? A wrong deduction costs one life.'),
        h('div', { class: 'modal-actions' },
          button('Change answer', () => { view.selected = null; confirm.replaceChildren(); }, 'ghost'),
          button(withIcon('check', 'Lock in'), () => submit(challenge, option), 'primary'))));
    }
    show(h('div', { class: 'panel paper' },
      header(ctx, task, result),
      h('p', { class: 'speech' }, result.rivalLine),
      h('h3', { class: 'rival-question' }, challenge.prompt),
      evidenceDrawer(ctx, challenge.sourceIds),
      h('div', { class: 'rival-options', role: 'group', 'aria-label': 'Answers', style: { display: 'grid', gap: '10px', marginTop: '12px' } }, options),
      confirm));
  }

  function submit(challenge, option) {
    if (view.locked) return;
    view.locked = true;
    const before = state().progress;
    ctx.dispatch({ type: 'ANSWER_DEDUCTION', taskId: task.id, challengeId: challenge.id, correct: option.correct, skillTag: challenge.skillTag });
    ctx.sfx.play(option.correct ? 'clue' : 'miss');
    if (state().progress.failed) { ctx.toCase(); return; }
    showResult(challenge, option, before);
  }

  function showResult(challenge, option, before) {
    const after = state().progress;
    const reaction = h('p', { class: 'speech' }, option.why);
    const badgeSlot = h('span', {});
    const lines = [
      h('div', { class: 'result-row' }, h('strong', {}, option.correct ? 'Sound reasoning.' : 'Logical gap.'), badgeSlot),
      reaction,
      h('p', {}, challenge.explanation),
    ];
    if (option.correct) {
      lines.push(h('p', { class: 'muted small' }, 'Supported by:'), evidenceDrawer(ctx, challenge.sourceIds));
      lines.push(h('p', { class: 'earned' }, 'Deduction recorded. Rewards added to your case file.'));
      lines.push(button([h('span', {}, 'Continue'), icon('next')], () => ctx.toCase(), 'primary big'));
    } else {
      const lives = Number.isFinite(after.lives) ? after.lives : null;
      const lost = Number.isFinite(before.lives) && lives !== null && lives < before.lives;
      lines.push(h('p', { class: 'miss' }, lost ? `You lost a life. Lives left: ${lives}.` : 'That deduction did not hold up.'));
      view.exclude = [...new Set([...view.exclude, challenge.id])];
      lines.push(button(withIcon('restart', 'Take a new challenge'), () => load(), 'primary big'));
    }
    show(h('div', { class: 'panel paper' }, header(ctx, task, view.result), ...lines));
    askRivalExplain({ caseData: ctx.caseData, taskId: task.id, progress: state().progress, challengeId: challenge.id, optionId: option.id })
      .then((explain) => {
        if (view.disposed || !explain) return;
        if (explain.source === 'live') reaction.textContent = explain.line;
        badgeSlot.replaceChildren(aiBadge(explain, 'Authored'));
      });
  }

  load();
  return { node, dispose: () => { view.disposed = true; } };
}
