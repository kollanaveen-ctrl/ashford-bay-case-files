// Entry point: loads progress and settings, builds the game context, switches screens, and runs the
// story "director" that decides which story moment comes next whenever the player returns to the case.
import { CASES, CASE_ORDER, ALL_SCENES } from './data/cases.js';
import { TEAM, AVATARS } from './data/team.js';
import { createReducer, createInitialState } from './logic/reducer.js';
import { FIRST_CASE } from './logic/state.js';
import { nextStoryBeat, speakerOf } from './logic/caseLogic.js';
import { parseSettings } from './logic/settings.js';
import { fillTemplate } from './logic/text.js';
import { levelForXp, rankForLevel } from './logic/progression.js';
import { createStore, parseSavedState } from './store.js';
import { h, button, portrait, showToast } from './ui/dom.js';
import { openModal } from './ui/modal.js';
import { createSfx } from './ui/sfx.js';
import { renderTopBar } from './ui/topbar.js';
import { renderHome } from './screens/home.js';
import { renderProfile } from './screens/profile.js';
import { renderSettings } from './screens/settings.js';
import { renderTablet } from './screens/tablet.js';
import { renderPartnerSelect } from './screens/partner.js';
import { renderSceneScreen } from './screens/scene.js';
import { renderPuzzleScreen } from './screens/puzzle.js';
import { renderTalkScreen, renderLabScreen, renderVerdictScreen } from './screens/story.js';
import { renderArrestScreen } from './screens/arrest.js';
import { renderCutscene, renderChapterCard } from './screens/cutscene.js';
import { renderCaseSelect } from './screens/caseSelect.js';
import { renderCaseFailed } from './screens/caseFailed.js';
import { renderCaseComplete } from './screens/caseComplete.js';
import { renderRivalScreen } from './screens/rival.js';
import { renderInterrogateScreen } from './screens/interrogate.js';
import { renderAiDebug } from './screens/aiDebug.js';
import { presenterMode, PRESENTER_KEY } from './logic/presenter.js';
import { createCloudSave, CODE_KEY } from './cloud/cloudSave.js';
import { createPush } from './cloud/push.js';
import { createOrientationGuard, lockLandscape } from './ui/orientation.js';

const SAVE_KEY = 'ashford-bay-proto-v1';
const SETTINGS_KEY = 'ashford-bay-settings-v1';
const TEXT_SCALE = { normal: '1', large: '1.15', xlarge: '1.3' };
const SAFE_BACK_ROUTES = new Set(['home', 'tablet']); // places "Back"/"Done" may return to without side effects

const VIEWS = {
  home: renderHome, profile: renderProfile, settings: renderSettings, tablet: renderTablet, board: renderTablet,
  partner: renderPartnerSelect, scene: renderSceneScreen, puzzle: renderPuzzleScreen, talk: renderTalkScreen,
  lab: renderLabScreen, arrest: renderArrestScreen, verdict: renderVerdictScreen, cutscene: renderCutscene, chapter: renderChapterCard,
  cases: renderCaseSelect, failed: renderCaseFailed, complete: renderCaseComplete,
  deduction: renderRivalScreen, interrogate: renderInterrogateScreen, aidebug: renderAiDebug,
};

function readStorage(key) {
  try {
    return { value: window.localStorage.getItem(key), error: null };
  } catch (error) {
    return { value: null, error };
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false; // storage full or blocked; callers tell the player
  }
}

function loadSavedState() {
  const { value: raw, error: readError } = readStorage(SAVE_KEY);
  if (readError) showToast('Saving is not available in this browser, so progress will not be kept.');
  const { state, error } = parseSavedState(raw, createInitialState(), CASES);
  if (error) {
    console.error('Discarded saved progress:', error);
    writeStorage(`${SAVE_KEY}-backup`, raw);
    showToast('Your saved progress could not be read, so a new case was started (old save backed up).');
  }
  return state;
}

function loadSettings() {
  const { settings, error } = parseSettings(readStorage(SETTINGS_KEY).value);
  if (error) showToast('Your settings could not be read, so the defaults are used.');
  return settings;
}

function applySettings(settings) {
  const root = document.documentElement;
  root.style.setProperty('--text-scale', TEXT_SCALE[settings.textSize] ?? '1');
  root.classList.toggle('reduce-motion', settings.reduceMotion);
}

const BEAT_ROUTES = {
  profile: () => ({ name: 'profile', mode: 'create' }),
  intro: () => ({ name: 'cutscene', script: 'intro' }),
  chapterOpen: (beat) => ({ name: 'chapter', n: beat.n, mode: 'open' }),
  chapterEnd: (beat) => ({ name: 'chapter', n: beat.n, mode: 'complete' }),
  epilogue: () => ({ name: 'cutscene', script: 'epilogue' }),
  failed: () => ({ name: 'failed' }),
  complete: () => ({ name: 'complete' }),
};

function showLevelUp(ctx, level) {
  ctx.sfx.play('levelup');
  openModal({
    title: 'Level up!',
    className: 'levelup-modal',
    body: [h('div', { class: 'levelup' }, portrait(ctx.speaker('player'), 'xl'), h('div', { class: 'levelup-level' }, `Level ${level}`),
      h('p', {}, `You are now ${/^[AEIOU]/i.test(rankForLevel(level)) ? 'an' : 'a'} ${rankForLevel(level)}. Keep solving cases to rise through the ranks.`))],
    actions: [{ label: 'Great!' }],
  });
}

/** Presenter mode (?demo): every case unlocked in this tab only. Storage errors just leave it off. */
function readPresenterMode() {
  let stored = null;
  try { stored = window.sessionStorage.getItem(PRESENTER_KEY); } catch { /* storage blocked: treat as not remembered */ }
  const { on, remember } = presenterMode(window.location.search, stored);
  try {
    if (remember) window.sessionStorage.setItem(PRESENTER_KEY, remember); else window.sessionStorage.removeItem(PRESENTER_KEY);
  } catch { /* storage blocked: presenter mode still applies to this page load */ }
  return on;
}

function start() {
  const presenter = readPresenterMode();
  const store = createStore(createReducer(CASES, ALL_SCENES, { order: CASE_ORDER, unlockAll: presenter }), loadSavedState());
  const topbarEl = document.getElementById('topbar');
  const screenEl = document.getElementById('screen');
  let settings = loadSettings();
  applySettings(settings);
  const nav = { route: { name: 'home' }, previous: null, dispose: null, lastPartner: 'reyes', interacted: false };
  const cloud = createCloudSave({ readKey: (key) => readStorage(key).value, writeKey: writeStorage });

  const ctx = {
    getState: store.getState,
    dispatch: store.dispatch,
    scenes: ALL_SCENES, team: TEAM, rng: Math.random,
    cases: CASES, caseOrder: CASE_ORDER, presenter, cloud,
    /**
     * Replaces this device's progress with a save loaded from the cloud, after checking it like a local save.
     * @returns {string|null} an error message, or null when the save was applied (the page then reloads)
     */
    restoreSave(save, code) {
      const { state, error } = parseSavedState(JSON.stringify(save), null, CASES);
      if (error || !state) return error ?? 'That save could not be read.';
      cloud.cancel(); // a waiting backup of the old progress must not overwrite the restored save
      nav.leaving = true;
      if (!writeStorage(SAVE_KEY, JSON.stringify(state))) { nav.leaving = false; return 'Progress could not be saved on this device.'; }
      cloud.adopt(code);
      window.location.reload();
      return null;
    },
    sfx: createSfx(() => settings),
    settings: () => settings,
    setSettings(next) {
      settings = next;
      applySettings(next);
      if (nav.interacted) ctx.sfx.music.sync();
      if (!writeStorage(SETTINGS_KEY, JSON.stringify(next))) showToast('Settings could not be saved.');
    },
    speaker(id) {
      if (id !== 'player') return speakerOf(ctx.caseData, id);
      const { profile } = store.getState();
      const look = AVATARS.find((a) => a.id === profile.avatar);
      return { ...ctx.caseData.characters.player, name: profile.name ?? 'You', image: (look ?? AVATARS[0]).image, color: profile.color ?? '#16a085' };
    },
    fill: (text) => fillTemplate(text, { player: store.getState().profile.name ?? 'Rookie' }),
    lastPartner: () => nav.lastPartner,
    setLastPartner: (id) => { nav.lastPartner = id; },
    navigate,
    toCase(tab = 'case') {
      const beat = nextStoryBeat(ctx.caseData, store.getState());
      navigate(beat ? BEAT_ROUTES[beat.kind](beat) : { name: 'tablet', tab });
    },
    /** Opens a case (if unlocked) and goes to its next story moment. @returns {boolean} true when it opened */
    selectCase(caseId) {
      store.dispatch({ type: 'SELECT_CASE', caseId });
      if (store.getState().activeCase !== caseId) {
        showToast('That case is still locked. Solve the case before it first.');
        return false;
      }
      ctx.toCase();
      return true;
    },
    back() {
      const target = nav.previous && SAFE_BACK_ROUTES.has(nav.previous.name) ? nav.previous : null;
      if (target) navigate(target); else if (store.getState().profile.name) ctx.toCase(); else navigate({ name: 'home' });
    },
    async wipeData() {
      cloud.cancel(); // nothing waiting may re-create the save after it is deleted
      nav.leaving = true;
      await cloud.remove(); // best-effort: the cloud copy goes too when the database is reachable
      await createPush().disable(); // and Rowan's push taunts stop
      [SAVE_KEY, `${SAVE_KEY}-backup`, SETTINGS_KEY, CODE_KEY].forEach((key) => {
        try { window.localStorage.removeItem(key); } catch { /* storage blocked: nothing saved to delete */ }
      });
      window.location.reload();
    },
  };

  // The active case can change (case selection), so screens always read it through this getter.
  Object.defineProperty(ctx, 'caseData', {
    enumerable: true,
    get: () => CASES[store.getState().activeCase] ?? CASES[FIRST_CASE],
  });

  function showError(error) {
    console.error('Screen failed to render', nav.route, error);
    screenEl.replaceChildren(h('div', { class: 'panel error-panel' }, h('p', {}, 'Something went wrong on this screen.'),
      h('div', { class: 'modal-actions' },
        button('Restart case', () => { store.dispatch({ type: 'RESTART_CASE' }); ctx.toCase(); }, 'ghost'),
        button('Back to the case file', () => navigate({ name: 'tablet', tab: 'case' }), 'primary'))));
  }

  function navigate(next) {
    try {
      nav.dispose?.();
    } catch (error) {
      console.error('Screen cleanup failed', error);
    }
    nav.dispose = null;
    // Partner tips belong to the screen they explain; never carry one over to the next screen.
    document.querySelectorAll('.coach').forEach((tip) => tip.remove());
    if ((next.name === 'settings' || next.name === 'profile') && nav.route.name !== 'settings' && nav.route.name !== 'profile') nav.previous = nav.route;
    nav.route = next;
    document.body.dataset.route = next.name;
    drawTopBar();
    try {
      const view = VIEWS[next.name];
      if (!view) throw new Error(`Unknown screen: ${next.name}`);
      const { node, dispose } = view(ctx, next);
      node.classList.add('screen-enter'); // soft fade between screens (skipped with reduced motion)
      screenEl.replaceChildren(node);
      nav.dispose = dispose ?? null;
      window.scrollTo(0, 0);
    } catch (error) {
      showError(error);
    }
  }

  function drawTopBar() {
    topbarEl.replaceChildren(renderTopBar(ctx));
  }

  let lastLevel = levelForXp(store.getState().resources.xp);
  store.subscribe((state) => {
    if (!writeStorage(SAVE_KEY, JSON.stringify(state)) && !nav.saveWarned) {
      nav.saveWarned = true;
      showToast('Progress could not be saved.');
    }
    if (state.profile.name && !nav.leaving) cloud.schedule(state); // back up once there is a detective to save
  });
  window.addEventListener('pagehide', () => { if (!nav.leaving) cloud.flush(); });
  store.subscribe(drawTopBar);
  store.subscribe((state) => {
    const level = levelForXp(state.resources.xp);
    if (level > lastLevel) showLevelUp(ctx, level);
    lastLevel = level;
  });
  // Mandatory landscape: portrait on a phone or tablet shows only the rotate screen. While it is up the game is inert,
  // the music stops and screens pause (see BLOCK_EVENT); rotating back resumes exactly where the player was.
  const orientation = createOrientationGuard({
    onBlock: () => ctx.sfx.music.stop(),
    onUnblock: () => { if (nav.interacted) ctx.sfx.music.sync(); },
  });
  // Music may only start after the player's first tap or key press (browser autoplay rules). The same first tap asks
  // Android for full screen + a landscape lock (browsers only allow that from a tap; a no-op elsewhere).
  const firstGesture = () => {
    nav.interacted = true;
    if (!orientation.blocked()) ctx.sfx.music.sync();
    lockLandscape();
  };
  window.addEventListener('pointerdown', firstGesture, { once: true });
  window.addEventListener('keydown', firstGesture, { once: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) ctx.sfx.music.stop(); else if (nav.interacted && !orientation.blocked()) ctx.sfx.music.sync();
  });

  navigate(new URLSearchParams(window.location.search).has('ai-debug') ? { name: 'aidebug' } : { name: 'home' });
  hideBootScreen();
}

const BOOT_IMAGES = [
  'assets/scenes/workshop_scene.jpg', 'assets/scenes/boatshed_scene.jpg',
  'assets/characters/brooks.jpg', 'assets/characters/reyes.jpg', 'assets/characters/reyes_alert.jpg',
];
const BOOT_TIMEOUT_MS = 6000; // never keep the player waiting longer than this on a slow connection

function preload(urls) {
  return Promise.all(urls.map((src) => new Promise((resolve) => {
    const img = new Image();
    img.onload = resolve;
    img.onerror = resolve; // a missing picture shows its fallback later; it must not block the game
    img.src = src;
  })));
}

/** Fades out the loading screen once the fonts and the first pictures are ready (or after a timeout). */
function hideBootScreen() {
  const boot = document.getElementById('boot');
  if (!boot) return;
  const ready = Promise.all([preload(BOOT_IMAGES), document.fonts?.ready ?? Promise.resolve()]);
  Promise.race([ready, new Promise((resolve) => { setTimeout(resolve, BOOT_TIMEOUT_MS); })]).then(() => {
    boot.classList.add('done');
    setTimeout(() => boot.remove(), 600);
  });
}

start();
