// The game's own line-icon set (24x24, drawn for Sherlock Holmes). Replaces emoji everywhere in the UI so every
// icon shares one stroke weight and colour. icon('coffee') returns an <svg> that inherits the text colour.
const SVG_NS = 'http://www.w3.org/2000/svg';

// Each icon: list of [tag, attributes]. Paths are stroked; entries with fill: true are filled shapes.
const ICONS = {
  case: [['rect', { x: 5, y: 4, width: 14, height: 17, rx: 2 }], ['path', { d: 'M9 4V3h6v1M9 4h6v3H9zM8.5 12h7M8.5 16h4.5' }]],
  search: [['circle', { cx: 11, cy: 11, r: 6.5 }], ['path', { d: 'M20 20l-4.2-4.2' }]],
  evidence: [['path', { d: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3M7.4 15h9.2' }]],
  suspects: [['circle', { cx: 12, cy: 8, r: 4 }], ['path', { d: 'M4 21c.6-4 3.8-6 8-6s7.4 2 8 6' }]],
  team: [['path', { d: 'M12 3l7.5 3v5.2c0 4.6-3 8.1-7.5 9.8-4.5-1.7-7.5-5.2-7.5-9.8V6z' }], ['path', { d: 'M12 8.2l1.2 2.5 2.7.3-2 1.9.5 2.7-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.3z' }]],
  settings: [['circle', { cx: 12, cy: 12, r: 3 }], ['path', { d: 'M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8' }], ['circle', { cx: 12, cy: 12, r: 6.6 }]],
  energy: [['path', { d: 'M13.5 2L4.5 13.5h6.5L10 22l9-11.5h-6.5z', fill: true }]],
  star: [['path', { d: 'M12 2.6l2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 17.3l-5.9 3.2 1.3-6.5L2.5 9.4l6.6-.8z', fill: true }]],
  coin: [['circle', { cx: 12, cy: 12, r: 8.5 }], ['path', { d: 'M14.8 9.2c-.4-1-1.5-1.6-2.8-1.6-1.6 0-2.8.8-2.8 2s1.1 1.7 2.8 2.1 2.9.9 2.9 2.2-1.3 2.1-2.9 2.1c-1.4 0-2.5-.6-2.9-1.7M12 6v1.6M12 16.4V18' }]],
  coffee: [['path', { d: 'M4.5 9.5h11.5v4.6a5 5 0 0 1-5 5h-1.5a5 5 0 0 1-5-5zM16 10.5h1.6a2.4 2.4 0 0 1 0 4.8H16M8 3.5c0 1.4 1 1.6 1 3M12 3.5c0 1.4 1 1.6 1 3' }]],
  anchor: [['circle', { cx: 12, cy: 5, r: 2 }], ['path', { d: 'M12 7v14M8.5 10.5h7M4.8 13.8a7.3 7.3 0 0 0 14.4 0M4.8 13.8L3.2 15.4M19.2 13.8l1.6 1.6' }]],
  hint: [['path', { d: 'M9.3 18h5.4M10.2 21h3.6M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z' }]],
  help: [['circle', { cx: 12, cy: 12, r: 8.8 }], ['path', { d: 'M9.6 9.3a2.5 2.5 0 1 1 3.6 2.3c-.7.3-1.2.9-1.2 1.7v.4M12 16.8v.2' }]],
  credits: [['path', { d: 'M7 4h10.5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7M7 4a2 2 0 0 0-2 2v1.5h4M7 4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-1.5h4M12.5 9h4M12.5 12.5h4' }]],
  play: [['path', { d: 'M7.5 4.5l12 7.5-12 7.5z', fill: true }]],
  restart: [['path', { d: 'M4.5 12a7.5 7.5 0 1 0 2.6-5.7M4.5 3.8v4.7h4.7' }]],
  back: [['path', { d: 'M15 5l-7 7 7 7' }]],
  next: [['path', { d: 'M9 5l7 7-7 7' }]],
  skip: [['path', { d: 'M5 5.5l8.5 6.5L5 18.5z', fill: true }], ['path', { d: 'M17.5 5.5v13' }]],
  check: [['path', { d: 'M5 12.5l4.5 4.5L19 7.5' }]],
  lock: [['rect', { x: 5, y: 10.5, width: 14, height: 10, rx: 2 }], ['path', { d: 'M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2' }]],
  talk: [['path', { d: 'M4.5 5.5h15v10h-9l-6 4.5z' }], ['path', { d: 'M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01' }]],
  puzzle: [['path', { d: 'M5 5h5v1.5a2 2 0 1 0 4 0V5h5v5h-1.5a2 2 0 1 0 0 4H19v5H5z' }]],
  lab: [['path', { d: 'M9.5 3h4l-1 7h-2zM11.5 10v3M5.5 21h13M8 21a6.3 6.3 0 0 1 9.6-8.3M9.5 17.5h5' }]],
  arrest: [['circle', { cx: 7, cy: 15, r: 3.8 }], ['circle', { cx: 17, cy: 15, r: 3.8 }], ['path', { d: 'M9.6 12.2L12 6l2.4 6.2' }]],
  pause: [['path', { d: 'M9 5.5v13M15 5.5v13' }]],
  close: [['path', { d: 'M6.5 6.5l11 11M17.5 6.5l-11 11' }]],
  zoomIn: [['circle', { cx: 11, cy: 11, r: 6.5 }], ['path', { d: 'M20 20l-4.2-4.2M8.5 11h5M11 8.5v5' }]],
  zoomOut: [['circle', { cx: 11, cy: 11, r: 6.5 }], ['path', { d: 'M20 20l-4.2-4.2M8.5 11h5' }]],
  fullscreen: [['path', { d: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5' }]],
  sound: [['path', { d: 'M4 9.5h3.5L12.5 5v14l-5-4.5H4zM16 9a4.2 4.2 0 0 1 0 6M18.6 6.4a8 8 0 0 1 0 11.2' }]],
  music: [['path', { d: 'M9 17.5V5.5l10-2v12' }], ['circle', { cx: 6.5, cy: 17.5, r: 2.5 }], ['circle', { cx: 16.5, cy: 15.5, r: 2.5 }]],
  clock: [['circle', { cx: 12, cy: 12, r: 8.5 }], ['path', { d: 'M12 7.5V12l3 2' }]],
  trophy: [['path', { d: 'M8 4h8v5a4 4 0 0 1-8 0zM8 5.5H5a3 3 0 0 0 3.2 4M16 5.5h3a3 3 0 0 1-3.2 4M12 13v4M8 21h8M9.5 17h5v4h-5z' }]],
  gift: [['rect', { x: 3.5, y: 8, width: 17, height: 4, rx: 1 }], ['path', { d: 'M5.5 12v8.5h13V12M12 8v12.5M12 8c-1.5-3.5-5.5-3.3-5-1.2.4 1.7 5 1.2 5 1.2zM12 8c1.5-3.5 5.5-3.3 5-1.2-.4 1.7-5 1.2-5 1.2z' }]],
  chapter: [['path', { d: 'M4.5 5.5a2 2 0 0 1 2-2h12.5v15.5H6.5a2 2 0 0 0-2 2zM4.5 20.5v-15M8.5 8h6.5' }]],
  notes: [['rect', { x: 5.5, y: 3, width: 13, height: 18, rx: 1.5 }], ['path', { d: 'M9 8h6M9 12h6M9 16h3.5' }]],
  verdict: [['path', { d: 'M13.5 3.5l7 7M10 7l7 7M11.8 5.2l-5.6 5.6 7 7 5.6-5.6M8.8 13.6L3 19.4' }]],
  unknown: [['circle', { cx: 12, cy: 12, r: 8.8 }], ['path', { d: 'M9.6 9.3a2.5 2.5 0 1 1 3.6 2.3c-.7.3-1.2.9-1.2 1.7v.4M12 16.8v.2' }]],
  user: [['circle', { cx: 12, cy: 8.5, r: 4 }], ['path', { d: 'M4.5 21c.6-4 3.6-6.2 7.5-6.2s6.9 2.2 7.5 6.2' }]],
  home: [['path', { d: 'M3.5 11L12 4l8.5 7M6 9.5V20h12V9.5M10 20v-5.5h4V20' }]],
};

/**
 * @param {string} name a key of ICONS
 * @param {string} [label] accessible label; without one the icon is decorative (hidden from screen readers)
 * @returns {SVGSVGElement}
 */
export function icon(name, label) {
  const parts = ICONS[name];
  if (!parts) throw new Error(`Unknown icon: ${name}`);
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', `ico ico-${name}`);
  if (label) {
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', label);
  } else {
    svg.setAttribute('aria-hidden', 'true');
  }
  parts.forEach(([tag, attrs]) => {
    const el = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs).forEach(([k, v]) => { if (k !== 'fill') el.setAttribute(k, String(v)); });
    if (attrs.fill) el.setAttribute('class', 'ico-fill');
    svg.append(el);
  });
  return svg;
}

export const ICON_NAMES = Object.freeze(Object.keys(ICONS));
