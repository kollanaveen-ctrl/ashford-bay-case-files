// Puzzle kind -> (ctx, route, task) => ({ node, dispose }). The note puzzle lives in screens/puzzle.js.
import { renderClockPuzzle } from './clock.js';
import { renderWaveformPuzzle } from './waveform.js';
import { renderCustodyPuzzle } from './custody.js';

export const PUZZLES = { clock: renderClockPuzzle, waveform: renderWaveformPuzzle, custody: renderCustodyPuzzle };
