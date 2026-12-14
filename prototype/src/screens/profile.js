// Create (or edit) your detective: name, look and badge colour.
import { h, button, portrait, withIcon } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { AVATARS, VISIBLE_AVATARS, BADGE_COLORS, DEFAULT_AVATAR } from '../data/team.js';
import { validatePlayerName, NAME_MAX } from '../logic/text.js';
import { rankForLevel, levelForXp } from '../logic/progression.js';

function choiceGrid(items, selected, onPick, render, label) {
  const buttons = items.map((item) => h('button', {
    type: 'button', class: 'choice', 'aria-label': item.label ?? item.id ?? item,
    'aria-pressed': String((item.id ?? item) === selected), onclick: () => onPick(item.id ?? item),
  }, render(item)));
  return { node: h('div', { class: 'choice-grid', role: 'group', 'aria-label': label }, buttons), buttons, items };
}

const KEYBOARD_SETTLE_MS = 320;

/** The on-screen keyboard shrinks the page after focus: scroll the field back into view once it has opened. */
function keepVisible(el) {
  setTimeout(() => { if (document.activeElement === el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, KEYBOARD_SETTLE_MS);
}

function markPressed(grid, value) {
  grid.buttons.forEach((b, i) => b.setAttribute('aria-pressed', String((grid.items[i].id ?? grid.items[i]) === value)));
}

export function renderProfile(ctx, route) {
  const state = ctx.getState();
  const editing = route.mode === 'edit' && Boolean(state.profile.name);
  const pick = { avatar: state.profile.avatar ?? DEFAULT_AVATAR, color: state.profile.color ?? BADGE_COLORS[0] };
  const nameInput = h('input', {
    type: 'text', id: 'detective-name', class: 'text-input', maxlength: String(NAME_MAX), autocomplete: 'off',
    enterkeyhint: 'done', placeholder: 'Type your name', value: state.profile.name ?? '',
    onkeydown: (e) => { if (e.key === 'Enter' && !e.isComposing) save(); }, oninput: () => { error.textContent = ''; updatePreview(); },
    onfocus: () => keepVisible(nameInput),
  });
  const error = h('p', { class: 'field-error', 'aria-live': 'polite' });
  const preview = h('div', { class: 'profile-preview' });

  const avatarGrid = choiceGrid(VISIBLE_AVATARS, pick.avatar, (id) => { pick.avatar = id; markPressed(avatarGrid, id); updatePreview(); },
    (a) => h('img', { class: 'choice-face', src: a.image, alt: '', decoding: 'async' }), 'Look');
  const colorGrid = choiceGrid(BADGE_COLORS, pick.color, (c) => { pick.color = c; markPressed(colorGrid, c); updatePreview(); },
    (c) => h('span', { class: 'swatch', style: { background: c } }), 'Badge colour');

  function updatePreview() {
    const look = AVATARS.find((a) => a.id === pick.avatar) ?? AVATARS[0];
    preview.replaceChildren(portrait({ image: look.image, color: pick.color }, 'xl'),
      h('div', { class: 'preview-name' }, nameInput.value.trim() || 'Officer ?'),
      h('div', { class: 'muted small' }, rankForLevel(levelForXp(state.resources.xp))));
  }

  function save() {
    const checked = validatePlayerName(nameInput.value);
    if (!checked.ok) {
      error.textContent = checked.error;
      nameInput.focus();
      ctx.sfx.play('miss');
      return;
    }
    ctx.dispatch({ type: 'SET_PROFILE', name: checked.value, avatar: pick.avatar, color: pick.color });
    ctx.sfx.play('star');
    if (editing) ctx.back(); else ctx.toCase();
  }

  updatePreview();
  const brooks = ctx.caseData.characters.brooks;
  return {
    node: h('section', { class: 'profile-screen' },
      h('div', { class: 'profile-card paper' },
        h('div', { class: 'profile-head' },
          portrait(brooks, 'md'),
          h('div', {}, h('h2', {}, editing ? 'Edit your detective' : 'Choose your detective'),
            h('p', { class: 'muted' }, editing ? 'Change your name or look any time.' : `${brooks.name}: "Before we start, Officer, who are you?"`))),
        h('div', { class: 'profile-body' },
          preview,
          h('div', { class: 'profile-fields' },
            h('label', { for: 'detective-name', class: 'field-label' }, 'Your name'), nameInput, error,
            h('div', { class: 'field-label' }, 'Look'), avatarGrid.node,
            h('div', { class: 'field-label' }, 'Badge colour'), colorGrid.node)),
        h('div', { class: 'modal-actions profile-actions' },
          editing ? button('Cancel', () => ctx.back(), 'ghost') : null,
          button(editing ? withIcon('check', 'Save') : [h('span', {}, 'Save and start'), icon('next')], save, 'primary big')))),
  };
}
