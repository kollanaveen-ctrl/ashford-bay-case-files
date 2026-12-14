// Accusation: the team sums up, you pick a suspect from the lineup, choose the evidence that proves it,
// confirm (a wrong accusation costs one life), then "PUT UNDER ARREST!" and on to the verdict.
import { h, button, portrait, showToast, withIcon } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { evidencePicture, traitChip, traitIcon } from '../ui/cards.js';
import { openModal } from '../ui/modal.js';
import { renderDialogue } from '../ui/dialogue.js';
import { knownTraitsOf } from '../logic/caseLogic.js';

const ARREST_BANNER_MS = 1400;

function suspectCard(ctx, id, onSelect) {
  const { caseData } = ctx;
  const s = caseData.suspects[id];
  const traits = knownTraitsOf(caseData, ctx.getState().progress, id);
  return h('button', { type: 'button', class: 'lineup-card paper', 'aria-pressed': 'false', dataset: { suspect: id }, onclick: () => onSelect(id) },
    portrait(s, 'xl'),
    h('strong', {}, s.name),
    h('div', { class: 'muted small' }, s.job),
    h('div', { class: 'trait-icons' }, traits.map((t) => traitIcon(caseData.traits[t]))),
    h('div', { class: 'small' }, `Matches ${traits.length}/${caseData.killerTraits.length} traits`));
}

function showArrestBanner(ctx, suspectId, then) {
  const s = ctx.caseData.suspects[suspectId];
  const banner = h('div', { class: 'arrest-banner', role: 'alert' }, portrait(s, 'xl', 'alt'), h('div', { class: 'arrest-text' }, 'PUT UNDER ARREST!'));
  (document.getElementById('modals') ?? document.body).append(banner);
  ctx.sfx.play('arrest');
  setTimeout(() => { banner.remove(); then(); }, ARREST_BANNER_MS);
}

/** Multi-select chips for the evidence the player has collected. */
function evidencePicker(ctx, chosen, onChange) {
  const { caseData } = ctx;
  return h('div', { class: 'evidence-picker', role: 'group', 'aria-label': 'Supporting evidence' },
    ctx.getState().progress.evidence.map((id) => {
      const e = caseData.evidence[id];
      const chip = h('button', {
        type: 'button', class: 'chip evidence-chip', 'aria-pressed': 'false', dataset: { evidence: id },
        onclick: () => {
          if (chosen.has(id)) chosen.delete(id); else chosen.add(id);
          chip.setAttribute('aria-pressed', String(chosen.has(id)));
          ctx.sfx.play('click');
          onChange();
        },
      }, evidencePicture(e, 'chip-photo'), h('span', {}, e.name));
      return chip;
    }));
}

function livesLine(ctx) {
  const { lives } = ctx.getState().progress;
  return h('p', { class: 'muted small lives-line' }, icon('verdict'), h('span', {}, `Lives left: ${lives}. A wrong accusation costs one life.`));
}

function wrongAccusation(ctx, suspectId, lineup) {
  const { caseData } = ctx;
  ctx.sfx.play('miss');
  lineup.querySelector(`[data-suspect="${suspectId}"]`)?.classList.add('shake');
  const { progress } = ctx.getState();
  if (progress.failed) {
    showToast('Out of lives. The case has gone cold, for now.');
    ctx.toCase();
    return;
  }
  openModal({
    title: 'That accusation does not hold up',
    body: [
      h('div', { class: 'confirm-who' }, portrait(ctx.team.reyes, 'md'), h('p', {}, h('strong', {}, `${ctx.team.reyes.name}: `), caseData.wrongArrestLine)),
      h('p', { class: 'muted' }, `You lost a life. Lives left: ${progress.lives}. Check the right suspect AND the evidence that proves it.`),
    ],
    actions: [{ label: 'Think again' }],
  });
}

/** The lineup + evidence picker + accuse button (exported for tests). */
export function lineupView(ctx) {
  const { caseData } = ctx;
  const { progress } = ctx.getState();
  const view = { selected: null, chosen: new Set() };
  const lineup = h('div', { class: 'lineup' }, progress.suspects.map((id) => suspectCard(ctx, id, select)));
  const accuseBtn = button('Pick a suspect', () => confirmArrest(), 'danger big', { disabled: true });
  const step2 = h('section', { class: 'panel evidence-step', hidden: true },
    h('h3', {}, withIcon('evidence', 'Which evidence proves it?')),
    h('p', { class: 'muted small' }, 'Select every piece of evidence that backs your accusation. Only evidence that really proves it will convince the judge.'),
    evidencePicker(ctx, view.chosen, refresh));

  function refresh() {
    const name = view.selected ? caseData.suspects[view.selected].name : null;
    accuseBtn.disabled = !name || view.chosen.size === 0;
    let label = 'Pick a suspect';
    if (name) label = view.chosen.size ? `Accuse ${name}` : 'Select supporting evidence';
    accuseBtn.replaceChildren(...withIcon('arrest', label));
  }

  function select(id) {
    view.selected = id;
    ctx.sfx.play('click');
    lineup.querySelectorAll('.lineup-card').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.suspect === id)));
    step2.hidden = false;
    refresh();
  }

  function doArrest() {
    const suspectId = view.selected;
    ctx.dispatch({ type: 'ARREST', suspectId, evidenceIds: [...view.chosen] });
    if (ctx.getState().progress.solved) {
      showArrestBanner(ctx, suspectId, () => ctx.navigate({ name: 'verdict' }));
      return;
    }
    wrongAccusation(ctx, suspectId, lineup);
  }

  function confirmArrest() {
    if (!view.selected || view.chosen.size === 0) return;
    const brooks = ctx.team.brooks;
    const name = caseData.suspects[view.selected].name;
    const evidence = [...view.chosen].map((id) => caseData.evidence[id].name).join(', ');
    openModal({
      title: 'Are you sure?',
      body: [
        h('div', { class: 'confirm-who' }, portrait(brooks, 'md'), h('p', {}, h('strong', {}, `${brooks.name}: `), caseData.arrestQuestion.replace('{suspect}', name))),
        h('p', {}, `Evidence: ${evidence}`),
        h('p', { class: 'muted' }, 'A wrong accusation costs one life.'),
      ],
      actions: [{ label: 'Not yet', variant: 'ghost' }, { label: 'Yes, accuse!', variant: 'danger', onClick: doArrest }],
    });
  }

  const weapon = caseData.evidence[progress.weapon];
  return h('div', {},
    h('div', { class: 'profile-strip paper' },
      h('strong', {}, 'Profile: '),
      weapon ? h('span', { class: 'chip' }, evidencePicture(weapon, 'chip-photo'), h('span', {}, weapon.name)) : null,
      caseData.killerTraits.map((t) => traitChip(caseData.traits[t]))),
    lineup,
    step2,
    livesLine(ctx),
    h('div', { class: 'arrest-actions' }, accuseBtn));
}

export function renderArrestScreen(ctx, route) {
  const { caseData } = ctx;
  const task = caseData.tasks.find((t) => (route.taskId ? t.id === route.taskId : t.type === 'arrest'));
  const holder = h('div', {});
  const title = `Accuse the ${caseData.culpritLabel ?? 'killer'}`;
  const node = h('section', { class: 'arrest-screen' },
    h('div', { class: 'screen-head' }, h('h2', {}, icon('arrest'), h('span', {}, title)), button(withIcon('back', 'Case file'), () => ctx.toCase(), 'ghost small')), holder);
  if (!task?.dialogue?.length) {
    holder.append(lineupView(ctx));
    return { node };
  }
  const intro = renderDialogue(ctx, task.dialogue, () => holder.replaceChildren(lineupView(ctx)));
  holder.append(intro.node);
  return { node, dispose: intro.dispose };
}
