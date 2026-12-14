// The Case File ("tablet"): a case header, the active tab, and a bottom tab bar (thumb-friendly on phones).
import { h, button, withIcon } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { coachTip } from '../ui/coach.js';
import { currentChapter, chapterProgress } from '../logic/caseLogic.js';
import { caseTab, scenesTab, evidenceTab, suspectsTab, teamTab } from './tabs.js';

const TABS = [
  { id: 'case', icon: 'case', label: 'Case', render: caseTab, tip: 'This is your *Case File*. Your *next step* is always at the top: tap it to keep the story going.' },
  { id: 'scenes', icon: 'search', label: 'Scenes', render: scenesTab, tip: 'Replay *crime scenes* here to earn more *stars*. Stars pay for investigation steps.' },
  { id: 'evidence', icon: 'evidence', label: 'Evidence', render: evidenceTab, tip: 'Everything you find goes here. Badges show what still needs *examining* or the *lab*.' },
  { id: 'suspects', icon: 'suspects', label: 'Suspects', render: suspectsTab, tip: 'Suspect cards show which *traits* each person matches. The culprit matches *all* of them. Tap *Question* to interview someone.' },
  { id: 'team', icon: 'team', label: 'Team', render: teamTab, tip: 'Your team. Before each search you pick a *partner*: partners give you *hints*.' },
];

function badgeCount(ctx, tabId) {
  const { progress } = ctx.getState();
  if (tabId === 'evidence') return progress.evidence.length;
  if (tabId === 'suspects') return progress.suspects.length;
  return 0;
}

function tabBar(ctx, active) {
  return h('nav', { class: 'tabbar', 'aria-label': 'Case file sections' },
    TABS.map((t) => {
      const count = badgeCount(ctx, t.id);
      return h('button', {
        type: 'button', class: `tab ${t.id === active ? 'active' : ''}`, 'aria-current': t.id === active ? 'page' : 'false',
        onclick: () => { ctx.sfx.play('click'); ctx.navigate({ name: 'tablet', tab: t.id }); },
      }, h('span', { class: 'tab-icon' }, icon(t.icon), count ? h('span', { class: 'tab-badge' }, String(count)) : null), h('span', { class: 'tab-label' }, t.label));
    }));
}

function caseHeader(ctx) {
  const { caseData } = ctx;
  const { progress } = ctx.getState();
  const n = currentChapter(caseData, progress);
  const chapter = caseData.chapters.find((c) => c.n === n);
  const pct = chapterProgress(caseData, progress, n);
  return h('header', { class: 'case-header', style: { backgroundImage: `url(${chapter.image})` } },
    h('div', { class: 'case-header-shade' }),
    h('div', { class: 'case-header-text' },
      h('div', { class: 'case-kicker' }, `${caseData.district} · Case #${caseData.number}`,
        button(withIcon('case', 'All cases'), () => ctx.navigate({ name: 'cases' }), 'ghost small case-switch')),
      h('h2', {}, caseData.title),
      h('div', { class: 'chapter-line' }, `Chapter ${n}: ${chapter.title}`, h('span', { class: 'pct' }, `${pct}%`)),
      h('div', { class: 'bar' }, h('div', { class: 'fill', style: { width: `${pct}%` } }))));
}

export function renderTablet(ctx, route) {
  const tab = TABS.find((t) => t.id === route.tab) ?? TABS[0];
  const content = h('div', { class: 'tab-content' }, tab.render(ctx));
  const node = h('section', { class: 'tablet' }, caseHeader(ctx), content, tabBar(ctx, tab.id));
  // Show the tip after the screen is on the page so the highlighted button exists.
  const timer = setTimeout(() => coachTip(ctx, `tab-${tab.id}`, tab.tip, { target: node.querySelector('.next-go') }), 250);
  return { node, dispose: () => clearTimeout(timer) };
}
