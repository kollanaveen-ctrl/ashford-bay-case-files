// Title screen: continue or start the case, how to play, settings, credits.
import { h, button, withIcon } from '../ui/dom.js';
import { openModal } from '../ui/modal.js';
import { icon } from '../ui/icons.js';
import { nextStep } from '../logic/caseLogic.js';
import { isCaseUnlocked } from '../logic/campaign.js';
import { caseImage } from './caseSelect.js';

const HOW_TO_PLAY = [
  ['search', 'Find hidden objects', 'Tap the objects listed at the bottom of a crime scene when you spot them. Quick finds in a row build a combo; wild tapping costs points.'],
  ['evidence', 'Collect evidence', 'Story clues you find go into the Evidence tab. Examine them, piece them together and send them to the lab.'],
  ['hint', 'Partner hints', 'Tap your partner in a scene for a hint. Hints you do not use give bonus points. Hints never cost a life.'],
  ['talk', 'Question suspects', 'Talk to people, then use Question on a suspect card to ask your own questions or show them evidence.'],
  ['verdict', 'Challenge Rowan Vale', 'Rival detective Rowan Vale tests your reasoning. Pick the conclusion the evidence really supports, not just the one that sounds right.'],
  ['star', 'Three lives', 'A wrong answer to Rowan or a wrong accusation costs one of your three lives. Taps, hints and searching never do.'],
  ['puzzle', 'Make deductions', 'Telling what you saw from what you guess, putting events in order, and spotting contradictions is how cases are cracked.'],
  ['arrest', 'Accuse the culprit', 'When you know the key evidence and every trait, pick the one suspect who fits them all and the evidence that proves it.'],
  ['trophy', 'Win or lose', 'Solve the case to unlock the next one. Run out of lives and the case goes cold: retry from your checkpoint with your evidence kept, or restart.'],
];

export function showHowToPlay() {
  openModal({
    title: 'How to play',
    className: 'howto-modal',
    body: [h('ol', { class: 'howto' }, HOW_TO_PLAY.map(([name, title, text]) => h('li', {},
      h('span', { class: 'howto-icon' }, icon(name)),
      h('div', {}, h('strong', {}, title), h('p', {}, text)))))],
    actions: [{ label: 'Got it' }],
  });
}

function showCredits(ctx) {
  // Scenes built from someone else's photo or art carry a credit; the game's own art needs none.
  const credited = Object.values(ctx.scenes).filter((s) => s.credit).map((s) => h('li', {},
    h('a', { href: s.credit.source, target: '_blank', rel: 'noopener noreferrer' }, s.credit.title),
    ` by ${s.credit.author}, `,
    h('a', { href: s.credit.licenseUrl, target: '_blank', rel: 'noopener noreferrer' }, s.credit.license),
    ` (${s.credit.changes})`));
  openModal({
    title: 'Credits',
    body: [
      h('p', {}, 'Sherlock Holmes: The North Quay Cases is an original game. All characters, places and stories in North Quay are fictional.'),
      h('p', {}, 'Crime scenes and character portraits were created for this game with AI image generation (ElevenLabs and ChatGPT), from our own art direction.'),
      h('p', {}, 'Fonts: Oswald, Barlow and Special Elite (SIL Open Font License). Icons, music and sound effects are made in code for this game.'),
      ...(credited.length ? [h('h3', {}, 'Other images'), h('ul', { class: 'credits' }, credited)] : []),
    ],
    actions: [{ label: 'Close' }],
  });
}

const TAGLINE = 'The fog rolls in over North Quay. Every clue tells a story. Only the truth closes the case.';

function hasSave(state) {
  return Boolean(state.profile.name);
}

function heroImage(ctx) {
  const scene = ctx.caseData.tasks.find((t) => t.type === 'scene');
  return ctx.scenes[scene?.sceneId]?.image ?? ctx.scenes.harbour_workshop?.image ?? '';
}

function statusText(ctx, state) {
  if (!hasSave(state)) return TAGLINE;
  if (state.progress.solved) return `Welcome back, ${state.profile.name}. "${ctx.caseData.title}" is closed. Pick your next case.`;
  const step = nextStep(ctx.caseData, state.progress);
  return `Welcome back, ${state.profile.name}. ${step ? `Next: ${step.label}.` : ''}`;
}

// What the game is, in three words each: shown on the title screen so a first-time viewer sees the AI at once.
const FEATURES = ['4 original cases', 'AI rival detective', 'Question AI suspects'];

/** A row of small case pictures under the buttons; each opens the case files. Locked cases are dimmed. */
function caseStrip(ctx, state) {
  return h('div', { class: 'home-cases', role: 'list', 'aria-label': 'The cases' }, ctx.caseOrder.map((id) => {
    const caseData = ctx.cases[id];
    if (!caseData) return null;
    const open = isCaseUnlocked(ctx.caseOrder, state.records, id, { unlockAll: ctx.presenter });
    return h('button', {
      type: 'button', role: 'listitem', class: `home-case-thumb ${open ? '' : 'locked'}`,
      style: { backgroundImage: `url(${caseImage(ctx, caseData)})` },
      'aria-label': `Case ${caseData.number}: ${caseData.title}${open ? '' : ' (locked)'}`,
      onclick: () => ctx.navigate({ name: 'cases' }),
    }, h('span', {}, `#${caseData.number}`), open ? null : icon('lock'));
  }));
}

export function renderHome(ctx) {
  const state = ctx.getState();
  const saved = hasSave(state);
  const primary = saved
    ? button(withIcon('play', 'Continue case'), () => ctx.toCase(), 'primary big')
    : button(withIcon('play', 'Start investigation'), () => ctx.toCase(), 'primary big');
  return {
    node: h('section', { class: 'home' },
      h('div', { class: 'home-hero', style: { backgroundImage: `url(${heroImage(ctx)})` } },
        h('div', { class: 'home-shade' }),
        h('div', { class: 'home-fog', 'aria-hidden': 'true' }),
        h('div', { class: 'home-card' },
          h('img', { class: 'home-emblem', src: 'assets/icon-192.png', alt: '', width: 96, height: 96 }),
          h('div', { class: 'home-kicker' }, 'A hidden-object detective game'),
          h('h1', { class: 'home-title' }, h('span', { class: 'home-title-main' }, 'Sherlock Holmes'), h('span', { class: 'home-sub' }, 'The North Quay Cases')),
          h('div', { class: 'home-case' }, h('span', {}, `Case #${ctx.caseData.number}`), h('strong', {}, ctx.caseData.title)),
          h('p', { class: 'home-status' }, statusText(ctx, state)),
          h('ul', { class: 'home-features', 'aria-label': 'Features' }, FEATURES.map((f) => h('li', {}, f))),
          h('div', { class: 'home-actions' },
            primary,
            button(withIcon('case', 'Case selection'), () => ctx.navigate({ name: 'cases' }), 'ghost'),
            h('div', { class: 'home-row' },
              button(withIcon('help', 'How to play'), showHowToPlay, 'ghost'),
              button(withIcon('settings', 'Settings'), () => ctx.navigate({ name: 'settings' }), 'ghost'),
              button(withIcon('credits', 'Credits'), () => showCredits(ctx), 'ghost'))),
          caseStrip(ctx, state)))),
  };
}
