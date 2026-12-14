// Shared fixtures for the AI tests.
import { CASE_01 } from '../src/data/case01.js';

export const TASK = 'c1_deduction_note';

/** Progress after doing these Case 1 tasks (effects applied). */
export function progressAfter(taskIds, extra = {}) {
  const tasks = CASE_01.tasks.filter((t) => taskIds.includes(t.id));
  return {
    doneTasks: tasks.map((t) => t.id),
    evidence: [...new Set(tasks.flatMap((t) => t.effects?.evidence ?? []))],
    suspects: [...new Set(tasks.flatMap((t) => t.effects?.suspects ?? []))],
    traits: [], deductions: [], mistakes: [], solved: false, lives: 3,
    ...extra,
  };
}

export const AT_DEDUCTION = progressAfter(['c1_scene_market', 'c1_puzzle_note']);
export const LATE = progressAfter(CASE_01.tasks.filter((t) => t.type !== 'arrest').map((t) => t.id));
export { CASE_01 };
