// A very small DOM stand-in so engine screens can be rendered in node:test (no dependencies).
// Supports what src/ui/dom.js and the engine screens use; querySelector understands `.class` and `[data-x="y"]`.

class FakeNode {
  constructor(tag) {
    this.tagName = tag.toUpperCase();
    this.children = [];
    this.attributes = {};
    this.dataset = {};
    this.listeners = {};
    this.parent = null;
    this.text = '';
    const classes = new Set();
    this.classList = {
      add: (...c) => c.forEach((x) => classes.add(x)), remove: (...c) => c.forEach((x) => classes.delete(x)),
      contains: (c) => classes.has(c), toggle: (c, on) => ((on ?? !classes.has(c)) ? classes.add(c) : classes.delete(c)),
    };
    this.classSet = classes;
    this.style = { setProperty: () => {} };
  }

  set className(v) { this.classSet.clear(); String(v).split(/\s+/).filter(Boolean).forEach((c) => this.classSet.add(c)); }

  get className() { return [...this.classSet].join(' '); }

  set textContent(v) { this.children = []; this.text = String(v); }

  get textContent() { return this.text + this.children.map((c) => c.textContent).join(''); }

  setAttribute(k, v) { this.attributes[k] = String(v); }

  getAttribute(k) { return this.attributes[k] ?? null; }

  removeAttribute(k) { delete this.attributes[k]; }

  addEventListener(type, fn) { (this.listeners[type] ??= []).push(fn); }

  removeEventListener() {}

  append(...nodes) {
    nodes.forEach((n) => {
      const node = n instanceof FakeNode ? n : new FakeText(String(n));
      node.parent = this;
      this.children.push(node);
    });
  }

  replaceChildren(...nodes) { this.children = []; this.append(...nodes); }

  remove() { if (this.parent) this.parent.children = this.parent.children.filter((c) => c !== this); }

  focus() {}

  click() { (this.listeners.click ?? []).forEach((fn) => fn({ target: this })); }

  all() { return this.children.flatMap((c) => (c instanceof FakeText ? [] : [c, ...c.all()])); }

  matches(sel) {
    const data = sel.match(/^\[data-([a-z]+)="(.+)"\]$/);
    if (data) return this.dataset[data[1]] === data[2];
    if (sel.startsWith('.')) return sel.slice(1).split('.').every((c) => this.classSet.has(c));
    return this.tagName === sel.toUpperCase();
  }

  querySelectorAll(sel) { return this.all().filter((n) => n.matches(sel)); }

  querySelector(sel) { return this.querySelectorAll(sel)[0] ?? null; }
}

class FakeText extends FakeNode {
  constructor(text) { super('#text'); this.text = text; }
}

/** Installs the fake `document` (and a body with a #modals host). Returns the modal host. */
export function installFakeDom() {
  const body = new FakeNode('body');
  const modals = new FakeNode('div');
  body.append(modals);
  globalThis.Node = FakeNode;
  globalThis.document = {
    body,
    createElement: (tag) => new FakeNode(tag),
    createElementNS: (_ns, tag) => new FakeNode(tag),
    createTextNode: (text) => new FakeText(String(text)),
    getElementById: (id) => (id === 'modals' ? modals : null),
    addEventListener() {}, removeEventListener() {},
    querySelectorAll: () => [],
  };
  return modals;
}

/** Finds the first button whose text includes `label`. */
export const findButton = (root, label) => root.querySelectorAll('button').find((b) => b.textContent.includes(label));
