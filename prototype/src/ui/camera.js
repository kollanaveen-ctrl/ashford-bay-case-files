// Crime-scene camera: pure math, no DOM. One transform is shared by the picture, its tap areas, hint highlights
// and touch input, so what the player sees is exactly what a tap hits.
// Camera state is { zoom, cx, cy }: zoom 1 = the whole picture fits; (cx, cy) = the picture point at the centre of
// the view, normalised 0..1. Keeping the centre normalised means a resize or rotation never moves the focus.
// view = { w, h } (CSS px of the visible box), image = { w, h } (picture pixels).

export const ZOOM_LEVELS = Object.freeze([1, 1.6, 2.4]);
export const HIGH_ZOOM = 3;
const LEVEL_EPSILON = 0.01;
const MIN_SOURCE_PER_DEVICE_PX = 0.5; // 3x is only offered while the art is upscaled at most 2x

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export const createCamera = () => ({ zoom: 1, cx: 0.5, cy: 0.5 });

/** Scale at zoom 1: the whole picture fits inside the view (never cropped, never stretched). */
export function fitScale(view, image) {
  if (!view.w || !view.h || !image.w || !image.h) return 0;
  return Math.min(view.w / image.w, view.h / image.h);
}

/** Zoom that makes the picture fill the whole view (cropping the long side); 1 when the shapes already match. */
export function coverZoom(view, image) {
  const fit = fitScale(view, image);
  if (!fit) return 1;
  return Math.max(view.w / image.w, view.h / image.h) / fit;
}

/** Offset of the picture on one axis: centred when it is smaller than the view, otherwise kept inside the edges. */
function axisOffset(viewLen, contentLen, centre) {
  if (contentLen <= viewLen) return (viewLen - contentLen) / 2;
  return clamp(viewLen / 2 - centre * contentLen, viewLen - contentLen, 0);
}

/** @returns {{ scale: number, tx: number, ty: number }} screen = image * scale + t */
export function transformOf(camera, view, image) {
  const scale = fitScale(view, image) * camera.zoom;
  return {
    scale,
    tx: axisOffset(view.w, image.w * scale, camera.cx),
    ty: axisOffset(view.h, image.h * scale, camera.cy),
  };
}

export const screenToImage = (t, x, y) => ({ x: (x - t.tx) / t.scale, y: (y - t.ty) / t.scale });
export const imageToScreen = (t, x, y) => ({ x: x * t.scale + t.tx, y: y * t.scale + t.ty });

/** Brings a camera inside its limits: zoom in [1, maxZoom], and a centre that keeps the picture filling the view. */
export function clampCamera(camera, view, image, maxZoom = ZOOM_LEVELS[ZOOM_LEVELS.length - 1]) {
  const zoom = clamp(Number.isFinite(camera.zoom) ? camera.zoom : 1, 1, maxZoom);
  const t = transformOf({ ...camera, zoom }, view, image);
  if (t.scale <= 0) return { zoom, cx: 0.5, cy: 0.5 };
  return {
    zoom,
    cx: (view.w / 2 - t.tx) / (image.w * t.scale),
    cy: (view.h / 2 - t.ty) / (image.h * t.scale),
  };
}

/** Zooms to `zoom` keeping the picture point under `point` (view px) in place, like a pinch or a double tap. */
export function zoomAt(camera, view, image, zoom, point, maxZoom) {
  const before = transformOf(camera, view, image);
  if (before.scale <= 0) return camera;
  const anchor = screenToImage(before, point.x, point.y);
  const nextZoom = clamp(zoom, 1, maxZoom ?? zoom);
  const scale = fitScale(view, image) * nextZoom;
  const tx = point.x - anchor.x * scale;
  const ty = point.y - anchor.y * scale;
  const cx = (view.w / 2 - tx) / (image.w * scale);
  const cy = (view.h / 2 - ty) / (image.h * scale);
  return clampCamera({ zoom: nextZoom, cx, cy }, view, image, maxZoom);
}

/** Moves the picture by (dx, dy) view px (a drag), staying inside the edges. */
export function panBy(camera, view, image, dx, dy, maxZoom) {
  const t = transformOf(camera, view, image);
  if (t.scale <= 0) return camera;
  const cx = (view.w / 2 - (t.tx + dx)) / (image.w * t.scale);
  const cy = (view.h / 2 - (t.ty + dy)) / (image.h * t.scale);
  return clampCamera({ ...camera, cx, cy }, view, image, maxZoom);
}

/** Centres the camera on a normalised picture point (as far as the edges allow). */
export const focusOn = (camera, view, image, nx, ny, maxZoom) => clampCamera({ ...camera, cx: nx, cy: ny }, view, image, maxZoom);

/** Highest zoom worth offering: 3x only when the source art has enough pixels for this display. */
export function maxZoomFor(naturalWidth, displayWidthCss, dpr = 1) {
  if (!naturalWidth || !displayWidthCss) return ZOOM_LEVELS[ZOOM_LEVELS.length - 1];
  const sourcePerDevicePx = naturalWidth / (displayWidthCss * HIGH_ZOOM * Math.max(1, dpr));
  return sourcePerDevicePx >= MIN_SOURCE_PER_DEVICE_PX ? HIGH_ZOOM : ZOOM_LEVELS[ZOOM_LEVELS.length - 1];
}

export const levelsFor = (maxZoom) => (maxZoom >= HIGH_ZOOM ? [...ZOOM_LEVELS, HIGH_ZOOM] : [...ZOOM_LEVELS]);

/** The next zoom step up (dir 1) or down (dir -1) from any zoom, including in-between pinch zooms. */
export function stepZoom(zoom, levels, dir) {
  if (dir > 0) return levels.find((z) => z > zoom + LEVEL_EPSILON) ?? levels[levels.length - 1];
  return [...levels].reverse().find((z) => z < zoom - LEVEL_EPSILON) ?? levels[0];
}

/** An area [x, y, w, h] grown around its centre to at least `minSize` picture px each way. */
export function padArea([x, y, w, h], minSize) {
  const padX = Math.max(0, (minSize - w) / 2);
  const padY = Math.max(0, (minSize - h) / 2);
  return [x - padX, y - padY, w + 2 * padX, h + 2 * padY];
}

const inside = ([x, y, w, h], p) => p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h;

/**
 * Which object a tap at picture point `p` hits. Tiny objects get at least `minTapPx` on screen. When areas
 * overlap, an object the player is still looking for wins, then the smallest object (it sits on top).
 * @returns {string|null}
 */
export function hitTest(objects, p, scale, { targets = [], found = [], minTapPx = 0 } = {}) {
  const minSize = scale > 0 ? minTapPx / scale : 0;
  const hits = objects.flatMap((obj) => obj.areas
    .filter((area) => inside(padArea(area, minSize), p))
    .map((area) => ({ id: obj.id, size: area[2] * area[3] })));
  if (hits.length === 0) return null;
  const wanted = (hit) => targets.includes(hit.id) && !found.includes(hit.id);
  const pool = hits.some(wanted) ? hits.filter(wanted) : hits;
  return pool.reduce((best, hit) => (hit.size < best.size ? hit : best)).id;
}
