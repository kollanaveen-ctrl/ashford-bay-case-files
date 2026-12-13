// Title screen: continue or start the case, how to play, settings, credits.
import { h, button, withIcon } from '../ui/dom.js';
import { openModal } from '../ui/modal.js';
import { icon } from '../ui/icons.js';
import { nextStep } from '../logic/caseLogic.js';

const HOW_TO_PLAY = [
  ['search', 'Search crime scenes', 'Tap the objects listed at the bottom when you spot them in the scene. Quick finds in a row build a combo.'],
  ['hint', 'Use your partner', 'Tap your partner (bottom right in a scene) for a hint. Hints you do not use give bonus points.'],
  ['star', 'Earn stars', 'Your score fills the star bar. Stars pay for investigation steps. Replay a scene to earn more.'],
  ['puzzle', 'Examine and analyse', 'Piece clues together and send evidence to the lab. Results reveal the weapon and the killer\'s traits.'],
  ['talk', 'Question suspects', 'Talk to people to learn their story. Their cards show which killer traits they match.'],
  ['arrest', 'Arrest the killer', 'When you know the weapon and every trait, pick the one suspect who matches them all.'],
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
      h('p', {}, 'Ashford Bay: Case Files is an original game. All characters, places and stories are fictional.'),
      h('p', {}, 'Crime scenes and character portraits were created for this game with AI image generation (ElevenLabs), from our own art direction.'),
      h('p', {}, 'Fonts: Oswald, Barlow and Special Elite (SIL Open Font License). Icons, music and sound effects are made in code for this game.'),
      ...(credited.length ? [h('h3', {}, 'Other images'), h('ul', { class: 'credits' }, credited)] : []),
    ],
    actions: [{ label: 'Close' }],
  });
}

function confirmRestart(ctx) {
  openModal({
    title: 'Start the case again?',
    body: [h('p', {}, 'Your case progress, stars, coins and XP will be reset. Your detective and settings stay.')],
    actions: [
      { label: 'Cancel', variant: 'ghost' },
      { label: 'Start again', variant: 'danger', onClick: () => { ctx.dispatch({ type: 'RESET' }); ctx.toCase(); } },
    ],
  });
}

export function renderHome(ctx) {
  const state = ctx.getState();
  const started = Boolean(state.profile.name);
  const step = nextStep(ctx.caseData, state.progress);
  const status = started
    ? `Welcome back, ${state.profile.name}. ${step ? `Next: ${step.label}.` : 'Case closed!'}`
    : 'A fishmonger lies dead on the docks. The harbour keeps its secrets. You have one night to make it talk.';
  let primary = withIcon('play', 'Start your first case');
  if (started) primary = state.progress.solved ? withIcon('case', 'Open the case file') : withIcon('play', 'Continue the case');
  return {
    node: h('section', { class: 'home' },
      h('div', { class: 'home-hero', style: { backgroundImage: `url(${ctx.scenes.harbour_workshop.image})` } },
        h('div', { class: 'home-shade' }),
        h('div', { class: 'home-fog', 'aria-hidden': 'true' }),
        h('div', { class: 'home-card' },
          h('div', { class: 'home-kicker' }, 'A hidden-object detective game'),
          h('h1', { class: 'home-title' }, h('span', { class: 'home-title-main' }, 'Ashford Bay'), h('span', { class: 'home-sub' }, 'Case Files')),
          h('div', { class: 'home-case' }, h('span', {}, `Case #${ctx.caseData.number}`), h('strong', {}, ctx.caseData.title)),
          h('p', { class: 'home-status' }, status),
          h('div', { class: 'home-actions' },
            button(primary, () => ctx.toCase(), 'primary big'),
            started ? button(withIcon('restart', 'Start the case again'), () => confirmRestart(ctx), 'ghost') : null,
            h('div', { class: 'home-row' },
              button(withIcon('help', 'How to play'), showHowToPlay, 'ghost'),
              button(withIcon('settings', 'Settings'), () => ctx.navigate({ name: 'settings' }), 'ghost'),
              button(withIcon('credits', 'Credits'), () => showCredits(ctx), 'ghost')))))),
  };
}
