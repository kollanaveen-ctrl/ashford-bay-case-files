// Waveform shapes for the waveform puzzle: 12 bars each (0..1 height) plus a plain-words description,
// so the puzzle never depends on hearing anything.
export const WAVE_PATTERNS = {
  jingle: { words: 'rising steps', bars: [0.15, 0.2, 0.3, 0.35, 0.45, 0.5, 0.6, 0.65, 0.75, 0.8, 0.9, 0.95] },
  host_open: { words: 'uneven speech', bars: [0.3, 0.6, 0.4, 0.7, 0.5, 0.35, 0.65, 0.45, 0.55, 0.3, 0.6, 0.4] },
  host_open_b: { words: 'uneven speech, other rhythm', bars: [0.5, 0.3, 0.7, 0.3, 0.6, 0.7, 0.35, 0.55, 0.3, 0.65, 0.35, 0.5] },
  bell: { words: 'three tall spikes', bars: [0.1, 0.95, 0.3, 0.1, 0.8, 0.25, 0.1, 0.65, 0.2, 0.1, 0.3, 0.1] },
  appeal: { words: 'long slow swells', bars: [0.4, 0.55, 0.7, 0.6, 0.8, 0.65, 0.75, 0.6, 0.7, 0.5, 0.6, 0.45] },
  pledges: { words: 'steady with sharp ticks', bars: [0.5, 0.5, 0.5, 0.9, 0.5, 0.5, 0.5, 0.9, 0.5, 0.5, 0.5, 0.9] },
  applause: { words: 'dense noise', bars: [0.7, 0.8, 0.65, 0.85, 0.75, 0.8, 0.7, 0.9, 0.75, 0.8, 0.7, 0.85] },
  sign_off: { words: 'falling steps', bars: [0.9, 0.85, 0.75, 0.7, 0.6, 0.5, 0.45, 0.35, 0.3, 0.2, 0.15, 0.1] },
};

/** One fragment per slot plus the decoys, with a letter label (A, B, C...). */
export function buildFragments(puzzle) {
  const patterns = [...puzzle.slots.map((s) => s.pattern), ...(puzzle.decoys ?? [])];
  return patterns.map((pattern, i) => ({ fid: `frag${i}`, pattern, letter: String.fromCharCode(65 + i) }));
}
