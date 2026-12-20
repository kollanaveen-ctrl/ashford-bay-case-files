// The five tabs of the Case File: Case, Scenes, Evidence, Suspects, Team.
import { h, button, portrait, withIcon } from '../ui/dom.js';
import { openModal } from '../ui/modal.js';
import { icon } from '../ui/icons.js';
import { evidencePicture, traitChip, traitIcon } from '../ui/cards.js';
import {
  canAfford, chapterProgress, isChapterComplete, journal, knownTraitsOf, nextStep, availableTasks, unlockedSceneIds, isTaskDone,
  caseSceneIds,
} from '../logic/caseLogic.js';
import { starsForTotal } from '../logic/scoring.js';
import { evidenceToolbar } from './evidenceTools.js';
import { isCaseUnlocked, nextCaseId } from '../logic/campaign.js';

const TYPE_ICON = { scene: 'search', talk: 'talk', puzzle: 'puzzle', lab: 'lab', arrest: 'arrest', deduction: 'verdict' };
const TYPE_VERB = { scene: 'Investigate', talk: 'Talk', puzzle: 'Examine', lab: 'Analyse', arrest: 'Accuse!', deduction: 'Challenge Rowan' };
const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);
const culprit = (caseData) => caseData.culpritLabel ?? 'killer';

/** Opens the screen for a case step (scenes go through partner selection first). */
export function startTask(ctx, task) {
  if (task.type === 'scene') {
    startScene(ctx, task.sceneId, task.id);
    return;
  }
  if (!canAfford(ctx.getState().resources, task.cost)) {
    ctx.sfx.play('miss');
    offerStars(ctx, task);
    return;
  }
  ctx.navigate({ name: task.type, taskId: task.id });
}

export function startScene(ctx, sceneId, taskId = null) {
  const scene = ctx.scenes[sceneId];
  if (ctx.getState().resources.energy < scene.energyCost) {
    ctx.sfx.play('miss');
    offerBreak(ctx, () => ctx.navigate({ name: 'partner', sceneId, taskId }));
    return;
  }
  ctx.navigate({ name: 'partner', sceneId, taskId });
}

/** Out of energy: a coffee break is always free, so the player is never stuck. */

/** A friendly empty tab: icon, title and what to do next. */
function emptyState(iconName, title, text) {
  return h('div', { class: 'empty-state panel' }, h('span', { class: 'empty-icon' }, icon(iconName)), h('strong', {}, title), h('p', {}, text));
}

function offerBreak(ctx, then) {
  openModal({
    title: 'Out of energy',
    body: [h('p', {}, 'Searching a scene takes energy. Take a coffee break to refill it. It is free.')],
    actions: [
      { label: 'Not now', variant: 'ghost' },
      { label: 'Take a break (free)', onClick: () => { ctx.dispatch({ type: 'REFILL_ENERGY' }); then(); } },
    ],
  });
}

/** Not enough stars: replaying a scene always earns stars (a free coffee break pays for the energy). */
function offerStars(ctx, task) {
  const scenes = unlockedSceneIds(ctx.caseData, ctx.getState().progress);
  const best = scenes[0];
  openModal({
    title: 'You need more stars',
    body: [h('p', {}, `This step costs ${task.cost.stars} star${task.cost.stars === 1 ? '' : 's'}. Replay a crime scene to earn stars: even a fully starred scene pays a bonus star for a good run.`)],
    actions: [
      { label: 'Later', variant: 'ghost' },
      ...(best ? [{ label: 'Replay a scene', onClick: () => startScene(ctx, best) }] : []),
    ],
  });
}

/** What a step costs, as an icon + number (or "Free"). */
function costTag(ctx, task) {
  if (task.type === 'scene') return h('span', { class: 'cost cost-energy' }, icon('energy'), String(ctx.scenes[task.sceneId].energyCost));
  if (task.cost?.stars) return h('span', { class: 'cost cost-star' }, icon('star'), String(task.cost.stars));
  return h('span', { class: 'cost cost-free' }, 'Free');
}

function taskRow(ctx, task) {
  const ok = task.type === 'scene' || canAfford(ctx.getState().resources, task.cost);
  return h('li', { class: `task ${ok ? '' : 'locked'}` },
    h('span', { class: 'task-icon' }, icon(TYPE_ICON[task.type])),
    h('span', { class: 'task-label' }, task.label),
    costTag(ctx, task),
    button(TYPE_VERB[task.type], () => startTask(ctx, task), ok ? 'primary small' : 'muted small'));
}

function nextStepCard(ctx) {
  const { progress } = ctx.getState();
  const step = progress.solved ? null : nextStep(ctx.caseData, progress);
  if (!step) return caseClosedCard(ctx);
  return h('div', { class: 'next-card paper' },
    h('div', { class: 'next-kicker' }, 'Next step'),
    h('div', { class: 'next-main' }, h('span', { class: 'next-icon' }, icon(TYPE_ICON[step.type])), h('strong', {}, step.label)),
    button([h('span', {}, TYPE_VERB[step.type]), costTag(ctx, step)], () => startTask(ctx, step), 'primary big next-go'));
}

function caseClosedCard(ctx) {
  const next = nextCaseId(ctx.caseOrder ?? [], ctx.caseData.id);
  const nextOpen = next && ctx.cases?.[next] && isCaseUnlocked(ctx.caseOrder, ctx.getState().records, next, { unlockAll: ctx.presenter });
  return h('div', { class: 'next-card done paper' }, h('div', { class: 'next-kicker' }, withIcon('trophy', 'Case closed')),
    h('strong', {}, `You solved "${ctx.caseData.title}"!`),
    h('p', { class: 'muted' }, nextOpen ? 'A new case is waiting. Replay scenes here to collect every star.' : 'Replay scenes to collect every star.'),
    h('div', { class: 'modal-actions' },
      nextOpen ? button(withIcon('next', `Case #${ctx.cases[next].number}: ${ctx.cases[next].title}`), () => ctx.selectCase(next), 'primary') : null,
      button(withIcon('case', 'Case selection'), () => ctx.navigate({ name: 'cases' }), nextOpen ? 'ghost' : 'primary')));
}

function killerProfile(ctx) {
  const { caseData } = ctx;
  const { progress } = ctx.getState();
  const weapon = progress.weapon ? caseData.evidence[progress.weapon] : null;
  const killer = progress.solved ? caseData.suspects[caseData.killerId] : null;
  const slot = (label, picture, value) => h('div', { class: `slot ${value ? '' : 'empty'}` },
    h('div', { class: 'slot-label' }, label),
    h('div', { class: 'slot-value' }, value ? [picture, h('span', {}, value)] : [icon('unknown'), h('span', {}, 'Unknown')]));
  return h('section', { class: 'panel' }, h('h3', {}, `${capitalize(culprit(caseData))} profile`),
    h('div', { class: 'slots' },
      slot(culprit(caseData) === 'killer' ? 'Weapon' : 'Key evidence', weapon ? evidencePicture(weapon, 'slot-photo') : null, weapon?.name),
      slot(capitalize(culprit(caseData)), killer ? portrait(killer, 'sm') : null, killer?.name)),
    h('ul', { class: 'traits' }, caseData.killerTraits.map((id) => (progress.traits.includes(id)
      ? h('li', {}, traitChip(caseData.traits[id], 'trait'))
      : h('li', {}, h('span', { class: 'trait unknown' }, icon('unknown'), h('span', {}, 'Unknown trait: keep investigating')))))));
}

function chaptersPanel(ctx) {
  const { progress } = ctx.getState();
  return h('section', { class: 'panel' }, h('h3', {}, 'Chapters'),
    ...ctx.caseData.chapters.map((c) => {
      const pct = chapterProgress(ctx.caseData, progress, c.n);
      const done = isChapterComplete(ctx.caseData, progress, c.n);
      return h('div', { class: `chapter-row ${done ? 'done' : ''}` },
        h('span', { class: 'chapter-title' }, icon(done ? 'check' : 'chapter'), h('span', {}, `Chapter ${c.n}: ${c.title}`)),
        h('span', { class: 'pct' }, `${pct}%`),
        h('div', { class: 'bar' }, h('div', { class: 'fill', style: { width: `${pct}%` } })));
    }));
}

function caseNotes(ctx) {
  const notes = journal(ctx.caseData, ctx.getState().progress);
  return h('section', { class: 'panel case-notes' }, h('h3', {}, withIcon('notes', 'Case notes')),
    notes.length ? h('ol', { class: 'notes' }, notes.map((n) => h('li', {}, n.text))) : h('p', { class: 'muted' }, 'Your discoveries will be written here.'));
}

export function caseTab(ctx) {
  const open = availableTasks(ctx.caseData, ctx.getState().progress).slice(1);
  return h('div', { class: 'tab-case' },
    nextStepCard(ctx),
    open.length ? h('section', { class: 'panel' }, h('h3', {}, 'Other leads'), h('ul', { class: 'task-list' }, open.map((t) => taskRow(ctx, t)))) : null,
    h('div', { class: 'two-col' }, killerProfile(ctx), chaptersPanel(ctx)),
    caseNotes(ctx));
}

function starRow(stars, max) {
  return h('div', { class: 'stars', role: 'img', 'aria-label': `${stars} of ${max} stars` },
    Array.from({ length: max }, (_, i) => h('span', { class: i < stars ? 'on' : 'off' }, icon('star'))));
}

export function scenesTab(ctx) {
  const state = ctx.getState();
  const unlocked = unlockedSceneIds(ctx.caseData, state.progress);
  const cards = caseSceneIds(ctx.caseData).map((id) => ctx.scenes[id]).filter(Boolean).map((scene) => {
    const open = unlocked.includes(scene.id);
    const total = state.sceneTotals[scene.id] ?? 0;
    const stars = starsForTotal(total, scene.starThresholds);
    const max = scene.starThresholds.length;
    const nextGoal = scene.starThresholds.find((t) => t > total);
    return h('article', { class: `scene-card paper ${open ? '' : 'locked'}` },
      h('div', { class: 'scene-thumb', style: { backgroundImage: `url(${scene.image})` } }, open ? null : h('span', { class: 'lock-badge' }, icon('lock', 'Locked'))),
      h('div', { class: 'scene-info' },
        h('strong', {}, scene.name),
        starRow(stars, max),
        h('div', { class: 'muted small' }, !open ? 'Unlocks as the story goes on.' : (nextGoal ? `${(nextGoal - total).toLocaleString()} points to the next star` : 'All stars collected!')),
        open ? button([h('span', {}, 'Replay'), h('span', { class: 'cost cost-energy' }, icon('energy'), String(scene.energyCost))], () => startScene(ctx, scene.id), 'primary small') : null));
  });
  return h('div', { class: 'tab-scenes' }, h('p', { class: 'muted' }, 'Replay crime scenes to fill their star bar. Stars pay for investigation steps.'), h('div', { class: 'card-grid' }, cards));
}

function evidenceStatus(ctx, id) {
  const { progress } = ctx.getState();
  const task = ctx.caseData.tasks.find((t) => t.evidenceId === id || (t.type === 'puzzle' && id === 'torn_note'));
  if (!task) return null;
  const lab = task.type === 'lab';
  if (isTaskDone(progress, task.id)) return h('span', { class: 'badge ok' }, withIcon('check', lab ? 'Analysed' : 'Examined'));
  return h('span', { class: 'badge todo' }, withIcon(lab ? 'lab' : 'puzzle', lab ? 'Needs analysis' : 'Needs examining'));
}

export function evidenceTab(ctx) {
  const { progress } = ctx.getState();
  if (progress.evidence.length === 0) return emptyState('evidence', 'No evidence yet', 'Search the crime scene: every story clue you find is filed here to examine, combine and send to the lab.');
  const grid = h('div', { class: 'card-grid' }, progress.evidence.map((id) => {
    const e = ctx.caseData.evidence[id];
    return h('article', { class: 'evidence-card paper' }, evidencePicture(e, 'ev-photo big'),
      h('div', {}, h('strong', {}, e.name), h('p', { class: 'small' }, e.about), evidenceStatus(ctx, id)));
  }));
  return h('div', {}, evidenceToolbar(ctx), grid);
}

function suspectDetails(ctx, id) {
  const { caseData } = ctx;
  const s = caseData.suspects[id];
  const known = knownTraitsOf(caseData, ctx.getState().progress, id);
  const facts = [['Age', s.age], ['Height', s.height], ['Weight', s.weight], ['Eyes', s.eyes], ['Blood', s.blood]];
  openModal({
    title: s.name,
    className: 'suspect-modal',
    body: [
      h('div', { class: 'mugshot' }, portrait(s, 'xl')),
      h('p', { class: 'muted' }, s.job),
      h('dl', { class: 'facts' }, facts.flatMap(([k, v]) => [h('dt', {}, k), h('dd', {}, String(v))])),
      h('p', {}, s.bio),
      h('h3', {}, 'Matches the killer profile'),
      known.length ? h('ul', { class: 'traits' }, known.map((t) => h('li', {}, traitChip(caseData.traits[t], 'trait'))))
        : h('p', { class: 'muted' }, 'No known traits match yet.'),
    ],
    actions: [{ label: 'Close' }],
  });
}

export function suspectsTab(ctx) {
  const { caseData } = ctx;
  const { progress } = ctx.getState();
  const victim = h('article', { class: 'suspect-card paper victim' }, portrait(caseData.victim, 'lg'),
    h('strong', {}, caseData.victim.name), h('span', { class: 'muted small' }, `Victim · ${caseData.victim.job}`));
  const cards = progress.suspects.map((id) => {
    const s = caseData.suspects[id];
    const known = knownTraitsOf(caseData, progress, id);
    const card = h('button', { type: 'button', class: 'suspect-card paper', onclick: () => suspectDetails(ctx, id) },
      portrait(s, 'lg'), h('strong', {}, s.name), h('span', { class: 'muted small' }, [s.job, s.age].filter(Boolean).join(', ')),
      h('span', { class: 'trait-icons' }, known.map((t) => traitIcon(caseData.traits[t]))),
      h('span', { class: 'small card-cta' }, 'View profile'));
    const question = button(withIcon('talk', 'Question'), () => { ctx.sfx.play('click'); ctx.navigate({ name: 'interrogate', suspectId: id }); },
      'primary small question-btn', { 'aria-label': `Question ${s.name}` });
    return h('div', { class: 'suspect-wrap' }, card, progress.solved ? null : question);
  });
  return h('div', { class: 'tab-suspects' },
    h('p', { class: 'muted' }, `Each card shows the ${culprit(caseData)} traits that person matches. Tap a card for their profile, or Question them.`),
    h('div', { class: 'card-grid people' }, victim, ...cards),
    progress.suspects.length === 0 ? emptyState('talk', 'No suspects yet', 'Follow the case: people of interest appear here as you talk to witnesses and the evidence points to them.') : null);
}

export function teamTab(ctx) {
  const { progress } = ctx.getState();
  const cards = Object.entries(ctx.team).map(([id, m]) => {
    const met = m.unlockTask === null || isTaskDone(progress, m.unlockTask);
    let badge = h('span', { class: 'badge' }, 'Gives your orders');
    if (m.hints) badge = h('span', { class: `badge ${met ? 'ok' : ''}` }, met ? withIcon('hint', `Partner: ${m.hints} hints`) : withIcon('lock', 'Partner later'));
    return h('article', { class: `team-card paper ${met ? '' : 'locked'}` },
      met ? portrait(m, 'lg') : h('div', { class: 'portrait lg silhouette' }, icon('unknown')),
      h('div', {},
        h('strong', {}, met ? m.name : 'Not met yet'), h('div', { class: 'muted small' }, m.role),
        h('p', { class: 'small' }, met ? m.bio : 'You will meet this team member as the story goes on.'),
        badge,
        id === 'reyes' ? h('span', { class: 'badge' }, 'Your first partner') : null));
  });
  return h('div', { class: 'tab-team' }, h('p', { class: 'muted' }, 'Choose a partner before each crime-scene search. Partners give you hints.'),
    h('div', { class: 'card-grid' }, cards));
}
