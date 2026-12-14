// The crime-scene picture and its camera. The picture, the tap areas and the hint highlights all live inside one
// `.stage` element that gets ONE transform (translate + scale) from camera.js; taps go through the inverse of the
// same transform. So the picture, the highlights and the touch input can never drift apart.
import { h, px } from './dom.js';
import {
  createCamera, coverZoom, transformOf, screenToImage, clampCamera, zoomAt, panBy, focusOn, maxZoomFor, levelsFor, stepZoom,
} from './camera.js';

function hotspotEl(id, [x, y, w, hgt]) {
  return h('div', { class: 'hotspot', dataset: { id }, style: { left: px(x), top: px(y), width: px(w), height: px(hgt) } });
}

/** Builds the picture, its tap areas (biggest first so small ones sit on top) and the viewport around them. */
export function buildStage(scene, { onLoad, onError, debug = false }) {
  const photo = h('img', {
    class: 'scene-photo', alt: `Crime scene: ${scene.name}. Find the listed objects.`, width: scene.width, height: scene.height,
    draggable: 'false', decoding: 'async', onload: onLoad, onerror: onError,
  });
  photo.src = scene.image; // set after the listeners so a cached photo can't load before we listen
  const stage = h('div', { class: `stage ${debug ? 'debug' : ''}`, style: { width: px(scene.width), height: px(scene.height) } }, photo);
  const objectEls = new Map();
  scene.objects.flatMap((obj) => obj.areas.map((area) => ({ id: obj.id, area })))
    .sort((a, b) => b.area[2] * b.area[3] - a.area[2] * a.area[3])
    .forEach(({ id, area }) => {
      const el = hotspotEl(id, area);
      objectEls.set(id, [...(objectEls.get(id) ?? []), el]);
      stage.append(el);
    });
  const wrap = h('div', {
    class: 'stage-wrap', tabindex: '0', role: 'application',
    'aria-label': `${scene.name}. Tap objects to collect them. Plus and minus keys zoom, arrow keys move, 0 shows everything.`,
  }, stage);
  return { wrap, stage, photo, objectEls };
}

/** A highlight in picture coordinates (moves and scales with the picture). */
export function stageMarker(stage, [x, y, w, hgt], cls) {
  const el = h('div', { class: cls, style: { left: px(x), top: px(y), width: px(w), height: px(hgt) } });
  stage.append(el);
  return el;
}

/**
 * Binds the camera to the DOM and keeps it right on resize / rotation (the normalised centre is kept).
 * @param {{ onChange?: (zoom: number, maxZoom: number) => void }} [options]
 */
export function createCameraView(wrap, stage, photo, scene, { onChange } = {}) {
  const image = { w: scene.width, h: scene.height };
  // autoCover: until the player moves the camera, a view taller than the picture (portrait phones) opens filled.
  const v = { camera: createCamera(), view: { w: 0, h: 0 }, maxZoom: 2.4, levels: levelsFor(2.4), autoCover: true };

  function apply(smooth) {
    const t = transformOf(v.camera, v.view, image);
    wrap.classList.toggle('smooth', Boolean(smooth));
    stage.style.transform = `translate(${t.tx}px, ${t.ty}px) scale(${t.scale})`;
    wrap.classList.toggle('zoomed', v.camera.zoom > 1.01);
    wrap.dataset.zoom = v.camera.zoom.toFixed(2);
    onChange?.(v.camera.zoom, v.maxZoom);
  }
  function set(camera, smooth = false) {
    v.camera = clampCamera(camera, v.view, image, v.maxZoom);
    apply(smooth);
  }
  function measure() {
    const view = { w: wrap.clientWidth, h: wrap.clientHeight };
    if (!view.w || !view.h) return; // not on screen yet
    v.view = view;
    const shownWidth = Math.min(view.w, (view.h * image.w) / image.h);
    v.maxZoom = maxZoomFor(photo.naturalWidth || image.w, shownWidth, window.devicePixelRatio || 1);
    v.levels = levelsFor(v.maxZoom);
    if (v.autoCover) v.camera = { ...v.camera, zoom: coverZoom(view, image) };
    set(v.camera); // same normalised centre, new size: the focus survives rotation
  }
  const observer = new ResizeObserver(measure);
  observer.observe(wrap);
  photo.addEventListener('load', measure);
  measure();

  const centre = () => ({ x: v.view.w / 2, y: v.view.h / 2 });
  const byPlayer = (fn) => (...args) => { v.autoCover = false; return fn(...args); };
  return {
    zoom: () => v.camera.zoom,
    maxZoom: () => v.maxZoom,
    transform: () => transformOf(v.camera, v.view, image),
    /** Client (page) coordinates -> picture pixels, through the inverse of the shown transform. */
    toImage(clientX, clientY) {
      const rect = wrap.getBoundingClientRect();
      return screenToImage(transformOf(v.camera, v.view, image), clientX - rect.left, clientY - rect.top);
    },
    toView(clientX, clientY) {
      const rect = wrap.getBoundingClientRect();
      return { x: clientX - rect.left, y: clientY - rect.top };
    },
    step: byPlayer((dir, point = centre()) => { set(zoomAt(v.camera, v.view, image, stepZoom(v.camera.zoom, v.levels, dir), point, v.maxZoom), true); }),
    zoomTo: byPlayer((zoom, point = centre(), smooth = true) => { set(zoomAt(v.camera, v.view, image, zoom, point, v.maxZoom), smooth); }),
    fit: byPlayer(() => { set(createCamera(), true); }),
    pan: byPlayer((dx, dy) => { set(panBy(v.camera, v.view, image, dx, dy, v.maxZoom)); }),
    pinch: byPlayer(({ factor, x, y, dx, dy }) => {
      const zoomed = zoomAt(v.camera, v.view, image, v.camera.zoom * factor, { x, y }, v.maxZoom);
      set(panBy(zoomed, v.view, image, dx, dy, v.maxZoom));
    }),
    /** Centres a picture point (normalised), zooming in to at least `minZoom` first. */
    focus: byPlayer((nx, ny, minZoom = v.camera.zoom) => { set(focusOn({ ...v.camera, zoom: Math.max(minZoom, v.camera.zoom) }, v.view, image, nx, ny, v.maxZoom), true); }),
    nextLevel: () => stepZoom(v.camera.zoom, v.levels, 1),
    dispose: () => { observer.disconnect(); photo.removeEventListener('load', measure); },
  };
}
