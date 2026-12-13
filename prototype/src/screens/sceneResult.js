// "Scene Cleared!" screen: your partner gives a thumbs-up, then score, bonuses, stars and rewards.
import { h, button, portrait } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { evidencePicture } from '../ui/cards.js';
import { starsForTotal } from '../logic/scoring.js';
import { xpForScene } from '../logic/progression.js';

const COINS_PER_SCORE = 100;
const row = (label, value, cls = '') => h('div', { class: `result-row ${cls}` }, h('span', {}, label), h('strong', {}, value));

function starBlock(scene, total, before) {
  const stars = starsForTotal(total, scene.starThresholds);
  const max = scene.starThresholds.length;
  const nextGoal = scene.starThresholds.find((t) => t > total);
  const previousGoal = [0, ...scene.starThresholds].filter((t) => t <= total).pop();
  const pct = nextGoal ? Math.round(((total - previousGoal) / (nextGoal - previousGoal)) * 100) : 100;
  return h('div', { class: 'star-block' },
    h('div', { class: 'big-stars' }, Array.from({ length: max }, (_, i) => h('span', {
      class: `big-star ${i < stars ? 'on' : ''} ${i >= before && i < stars ? 'new' : ''}`,
    }, icon('star')))),
    h('div', { class: 'bar' }, h('div', { class: 'fill', style: { width: `${pct}%` } })),
    h('div', { class: 'muted small' }, nextGoal ? `${pct}% of the way to the next star` : 'All stars collected for this scene!'));
}

/**
 * @param {object} ctx
 * @param {{ scene, task, partner, run, timeBonus, hintBonus, score, previousTotal, onContinue: () => void }} result
 */
export function renderSceneResult(ctx, result) {
  const { scene, task, partner, run, timeBonus, hintBonus, score, previousTotal, onContinue } = result;
  const total = previousTotal + Math.round(score);
  const before = starsForTotal(previousTotal, scene.starThresholds);
  const earned = starsForTotal(total, scene.starThresholds) - before;
  const evidence = task ? (task.effects?.evidence ?? []).map((id) => ctx.caseData.evidence[id]) : [];
  return h('div', { class: 'overlay' },
    h('div', { class: 'result-card paper' },
      h('div', { class: 'result-partner' }, portrait(partner, 'lg', 'alt'), h('div', { class: 'speech' }, 'Scene cleared!')),
      h('h2', {}, scene.name),
      row(`Items found (${run.found.length})`, run.score.toLocaleString()),
      row('Time bonus', timeBonus.toLocaleString()),
      row('Hint bonus', hintBonus.toLocaleString()),
      row('Final score', score.toLocaleString(), 'total'),
      starBlock(scene, total, before),
      h('p', { class: 'earned' }, earned > 0 ? [icon('star'), `+${earned} star${earned === 1 ? '' : 's'} earned!`] : 'No new star this time: keep filling the bar!'),
      h('div', { class: 'rewards' }, h('span', {}, icon('coin'), `+${Math.floor(score / COINS_PER_SCORE)}`), h('span', {}, `+${xpForScene(score)} XP`)),
      evidence.length ? h('div', { class: 'new-evidence' }, h('h3', {}, 'New evidence'),
        h('div', { class: 'evidence-row' }, evidence.map((e, i) => h('div', { class: 'evidence paper', style: { '--i': String(i) } }, evidencePicture(e, 'ev-photo'), h('span', {}, e.name))))) : null,
      button([h('span', {}, 'Continue'), icon('next')], onContinue, 'primary big')));
}
