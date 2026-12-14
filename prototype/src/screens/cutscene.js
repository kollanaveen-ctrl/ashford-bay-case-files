// Story screens: the Captain's briefing, chapter title cards, after-scene talks, and the epilogue.
import { h, button, withIcon } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { renderDialogue } from '../ui/dialogue.js';
import { findTask, chapterProgress } from '../logic/caseLogic.js';
import { XP_PER_CHAPTER } from '../logic/progression.js';
import { CHAPTER_REWARD_COINS } from '../logic/reducer.js';

/** Fallback backdrop: the first crime scene of the active case. */
function firstSceneImage(ctx) {
  const task = ctx.caseData.tasks.find((t) => t.sceneId && ctx.scenes[t.sceneId]);
  return task ? ctx.scenes[task.sceneId].image : '';
}

const SCRIPTS = {
  intro: {
    title: () => 'North Quay Harbour Division',
    image: (ctx) => ctx.caseData.chapters[0]?.image ?? firstSceneImage(ctx),
    lines: (ctx) => ctx.caseData.story.intro,
    done: (ctx) => ctx.dispatch({ type: 'MARK_SEEN', key: 'intro' }),
  },
  epilogue: {
    title: () => 'Epilogue',
    image: (ctx) => ctx.caseData.chapters[ctx.caseData.chapters.length - 1]?.image ?? firstSceneImage(ctx),
    lines: (ctx) => ctx.caseData.story.epilogue,
    done: (ctx) => ctx.dispatch({ type: 'MARK_SEEN', key: 'epilogue' }),
  },
  afterScene: {
    title: (ctx, route) => ctx.scenes[findTask(ctx.caseData, route.taskId).sceneId].name,
    image: (ctx, route) => ctx.scenes[findTask(ctx.caseData, route.taskId).sceneId].image,
    lines: (ctx, route) => findTask(ctx.caseData, route.taskId).afterScene,
    done: () => {},
  },
};

// Full address, because a relative url() inside a CSS variable would resolve against the stylesheet's folder.
const cssUrl = (path) => `url("${new URL(path, document.baseURI).href}")`;

const stage = (image, title, ...children) => h('section', { class: 'cutscene', style: { '--bg': cssUrl(image) } },
  h('div', { class: 'cutscene-title' }, title), ...children);

export function renderCutscene(ctx, route) {
  const script = SCRIPTS[route.script];
  if (!script) throw new Error(`Unknown story scene: ${route.script}`);
  const dialogue = renderDialogue(ctx, script.lines(ctx, route), () => {
    script.done(ctx);
    ctx.toCase();
  });
  return { node: stage(script.image(ctx, route), script.title(ctx, route), dialogue.node), dispose: dialogue.dispose };
}

/** "Chapter 2: Low Tide" title card. mode 'open' plays the opening; mode 'complete' pays rewards, then the ending. */
export function renderChapterCard(ctx, route) {
  const { caseData } = ctx;
  const chapter = caseData.chapters.find((c) => c.n === route.n);
  if (!chapter) throw new Error(`Unknown chapter: ${route.n}`);
  const completing = route.mode === 'complete';
  const holder = h('div', { class: 'chapter-holder' });
  const view = { dialogue: null };

  function play(lines, after) {
    view.dialogue = renderDialogue(ctx, lines, after);
    holder.replaceChildren(view.dialogue.node);
  }
  function onContinue() {
    if (completing) {
      ctx.dispatch({ type: 'CLAIM_CHAPTER', n: chapter.n });
      ctx.sfx.play('star');
      play(chapter.ending, () => ctx.toCase());
    } else {
      play(chapter.opening, () => { ctx.dispatch({ type: 'SEE_CHAPTER', n: chapter.n }); ctx.toCase(); });
    }
  }

  const pct = chapterProgress(caseData, ctx.getState().progress, chapter.n);
  holder.append(h('div', { class: 'chapter-card paper' },
    h('div', { class: 'chapter-photo', style: { backgroundImage: `url(${chapter.image})` } }),
    h('div', { class: 'chapter-text' },
      h('div', { class: 'case-kicker' }, `Case #${caseData.number} · ${caseData.title}`),
      h('h2', {}, completing ? `Chapter ${chapter.n} complete!` : `Chapter ${chapter.n}`),
      h('div', { class: 'chapter-name' }, chapter.title),
      h('div', { class: 'bar' }, h('div', { class: 'fill', style: { width: `${pct}%` } })),
      completing ? h('div', { class: 'rewards' }, h('span', {}, icon('coin'), `+${CHAPTER_REWARD_COINS}`), h('span', {}, `+${XP_PER_CHAPTER} XP`)) : null,
      button(completing ? withIcon('gift', 'Collect rewards') : [h('span', {}, 'Continue'), icon('next')], onContinue, 'primary big'))));
  return { node: stage(chapter.image, `Case #${caseData.number}`, holder), dispose: () => view.dialogue?.dispose() };
}
