// Settings: story text, sound and vibration, gameplay help, accessibility, and your data.
import { h, button, showToast, withIcon } from '../ui/dom.js';
import { openModal } from '../ui/modal.js';
import { icon } from '../ui/icons.js';
import { SETTING_CHOICES, updateSetting } from '../logic/settings.js';

const SECTIONS = [
  ['Story text', [
    { key: 'textSpeed', label: 'Text speed', type: 'choice', names: { slow: 'Slow', normal: 'Normal', fast: 'Fast', instant: 'Instant' } },
    { key: 'autoAdvance', label: 'Auto-advance dialogue', help: 'Lines move on by themselves after you have time to read them.', type: 'toggle' },
    { key: 'textSize', label: 'Text size', type: 'choice', names: { normal: 'Normal', large: 'Large', xlarge: 'Extra large' } },
  ]],
  ['Sound and feel', [
    { key: 'music', label: 'Music', help: 'Ambient harbour soundtrack.', type: 'toggle' },
    { key: 'sound', label: 'Sound effects', type: 'toggle' },
    { key: 'volume', label: 'Volume', type: 'range' },
    { key: 'vibration', label: 'Vibration', help: 'Short buzzes on phones when you find things or make mistakes.', type: 'toggle' },
  ]],
  ['Gameplay', [
    { key: 'relaxed', label: 'Relaxed mode', help: 'Wrong taps cost no points and never lock the screen.', type: 'toggle' },
    { key: 'showTimer', label: 'Show the scene timer', type: 'toggle' },
    { key: 'coachTips', label: 'Partner tips', help: 'Your partner explains each screen the first time you see it.', type: 'toggle' },
  ]],
  ['Accessibility', [
    { key: 'reduceMotion', label: 'Reduce motion', help: 'Fewer animations, and dialogue text appears at once.', type: 'toggle' },
  ]],
];

function change(ctx, key, value) {
  try {
    ctx.setSettings(updateSetting(ctx.settings(), key, value));
  } catch (error) {
    showToast(`That option could not be changed: ${error.message}`);
  }
}

function control(ctx, row) {
  const value = ctx.settings()[row.key];
  const id = `set-${row.key}`;
  if (row.type === 'toggle') {
    return h('input', { type: 'checkbox', id, class: 'switch', checked: value, onchange: (e) => change(ctx, row.key, e.target.checked) });
  }
  if (row.type === 'range') {
    return h('input', { type: 'range', id, min: '0', max: '100', step: '5', value: String(Math.round(value * 100)),
      oninput: (e) => change(ctx, row.key, Number(e.target.value) / 100), onchange: () => ctx.sfx.play('find') });
  }
  const group = h('div', { class: 'segmented', role: 'radiogroup', 'aria-labelledby': `${id}-label` });
  SETTING_CHOICES[row.key].forEach((choice) => group.append(h('button', {
    type: 'button', role: 'radio', 'aria-checked': String(choice === value),
    onclick: () => {
      change(ctx, row.key, choice);
      group.querySelectorAll('button').forEach((b) => b.setAttribute('aria-checked', String(b.textContent === row.names[choice])));
    },
  }, row.names[choice])));
  return group;
}

function settingRow(ctx, row) {
  const labelId = `set-${row.key}-label`;
  return h('div', { class: `setting-row kind-${row.type}` },
    h('div', { class: 'setting-text' },
      row.type === 'choice' ? h('span', { id: labelId, class: 'setting-label' }, row.label) : h('label', { for: `set-${row.key}`, class: 'setting-label' }, row.label),
      row.help ? h('span', { class: 'muted small' }, row.help) : null),
    control(ctx, row));
}

function confirm(title, text, label, onYes) {
  openModal({ title, body: [h('p', {}, text)], actions: [{ label: 'Cancel', variant: 'ghost' }, { label, variant: 'danger', onClick: onYes }] });
}

function restartCase(ctx) {
  confirm('Restart the current case?', 'This case starts again from the beginning with three lives. Your detective, settings, other cases and rewards you already earned are kept.', 'Restart case',
    () => { ctx.dispatch({ type: 'RESTART_CASE' }); showToast('The case starts again from the beginning.'); ctx.toCase(); });
}

function dataSection(ctx) {
  return h('section', { class: 'settings-group paper' }, h('h3', {}, 'Your detective and data'),
    h('div', { class: 'settings-buttons' },
      button(withIcon('user', 'Edit your detective'), () => ctx.navigate({ name: 'profile', mode: 'edit' }), 'ghost'),
      button(withIcon('help', 'Replay tutorial'), () => { ctx.dispatch({ type: 'RESET_TIPS' }); showToast('The tutorial tips will show again on each screen.'); }, 'ghost'),
      button(withIcon('sound', 'Test sound'), () => ctx.sfx.play('levelup'), 'ghost'),
      button(withIcon('restart', 'Restart current case'), () => restartCase(ctx), 'ghost'),
      button(withIcon('close', 'Delete all saved data'), () => confirm('Delete everything?', 'This removes your detective, progress and settings from this browser.', 'Delete',
        () => ctx.wipeData()), 'danger')),
    h('p', { class: 'settings-dev small' },
      h('button', { type: 'button', class: 'link-btn', onclick: () => ctx.navigate({ name: 'aidebug' }) }, 'AI developer view'),
      h('span', { class: 'muted' }, ' (how the rival and suspects use retrieved case facts)')));
}

export function renderSettings(ctx) {
  const groups = SECTIONS.map(([title, rows]) => h('section', { class: 'settings-group paper' },
    h('h3', {}, title), ...rows.map((row) => settingRow(ctx, row))));
  return {
    node: h('section', { class: 'settings-screen' },
      h('div', { class: 'screen-head' }, h('h2', {}, icon('settings'), h('span', {}, 'Settings')), button(withIcon('check', 'Done'), () => ctx.back(), 'primary')),
      h('p', { class: 'muted' }, 'Changes are saved straight away on this device.'),
      ...groups, dataSection(ctx)),
  };
}
