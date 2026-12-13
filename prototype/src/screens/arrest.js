// Arrest: the team sums up, you pick a suspect from the lineup, the Captain double-checks,
// then "PUT UNDER ARREST!" and on to the verdict.
import { h, button, portrait, showToast, withIcon } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { evidencePicture, traitChip, traitIcon } from '../ui/cards.js';
import { openModal } from '../ui/modal.js';
import { renderDialogue } from '../ui/dialogue.js';
import { knownTraitsOf, findTask } from '../logic/caseLogic.js';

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

function lineupView(ctx) {
  const { caseData } = ctx;
  const { progress } = ctx.getState();
  const view = { selected: null };
  const lineup = h('div', { class: 'lineup' }, progress.suspects.map((id) => suspectCard(ctx, id, select)));
  const arrestBtn = button('Pick a suspect', () => confirmArrest(), 'danger big', { disabled: true });

  function select(id) {
    view.selected = id;
    ctx.sfx.play('click');
    lineup.querySelectorAll('.lineup-card').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.suspect === id)));
    arrestBtn.disabled = false;
    arrestBtn.replaceChildren(...withIcon('arrest', `Arrest ${caseData.suspects[id].name}`));
  }

  function doArrest() {
    ctx.dispatch({ type: 'ARREST', suspectId: view.selected });
    if (ctx.getState().progress.solved) {
      showArrestBanner(ctx, view.selected, () => ctx.navigate({ name: 'verdict' }));
      return;
    }
    ctx.sfx.play('miss');
    showToast(`${ctx.team.reyes.name}: ${caseData.wrongArrestLine}`);
    lineup.querySelector(`[data-suspect="${view.selected}"]`)?.classList.add('shake');
  }

  function confirmArrest() {
    if (!view.selected) return;
    if (!ctx.settings().confirmArrest) { doArrest(); return; }
    const brooks = ctx.team.brooks;
    const name = caseData.suspects[view.selected].name;
    openModal({
      title: 'Are you sure?',
      body: [h('div', { class: 'confirm-who' }, portrait(brooks, 'md'), h('p', {}, h('strong', {}, `${brooks.name}: `), caseData.arrestQuestion.replace('{suspect}', name)))],
      actions: [{ label: 'Not yet', variant: 'ghost' }, { label: 'Yes, arrest!', variant: 'danger', onClick: doArrest }],
    });
  }

  const weapon = caseData.evidence[progress.weapon];
  return h('div', {},
    h('div', { class: 'profile-strip paper' },
      h('strong', {}, 'Killer profile: '),
      weapon ? h('span', { class: 'chip' }, evidencePicture(weapon, 'chip-photo'), h('span', {}, weapon.name)) : null,
      caseData.killerTraits.map((t) => traitChip(caseData.traits[t]))),
    lineup,
    h('div', { class: 'arrest-actions' }, arrestBtn));
}

export function renderArrestScreen(ctx, route) {
  const task = route.taskId ? findTask(ctx.caseData, route.taskId) : ctx.caseData.tasks.find((t) => t.type === 'arrest');
  const holder = h('div', {});
  const node = h('section', { class: 'arrest-screen' },
    h('div', { class: 'screen-head' }, h('h2', {}, icon('arrest'), h('span', {}, 'Arrest the killer')), button(withIcon('back', 'Case file'), () => ctx.toCase(), 'ghost small')), holder);
  if (!task.dialogue?.length) {
    holder.append(lineupView(ctx));
    return { node };
  }
  const intro = renderDialogue(ctx, task.dialogue, () => holder.replaceChildren(lineupView(ctx)));
  holder.append(intro.node);
  return { node, dispose: intro.dispose };
}
