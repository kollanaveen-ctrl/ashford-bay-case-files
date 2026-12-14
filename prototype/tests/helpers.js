// Shared test helpers.

/** Deterministic pseudo-random generator (mulberry32) so shuffles are repeatable. */
export function makeRng(seed = 1) {
  let a = seed >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Recursively freezes an object so any accidental mutation throws in strict mode. */
export function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(deepFreeze);
  }
  return value;
}

/** The correct ANSWER_DEDUCTION actions that finish every deduction task of a case (one per required count). */
export function deductionAnswers(caseData, taskId) {
  const task = caseData.tasks.find((t) => t.id === taskId);
  return (caseData.challenges ?? []).filter((c) => c.taskId === taskId).slice(0, task.required ?? 1)
    .map((c) => ({ type: 'ANSWER_DEDUCTION', taskId, challengeId: c.id, correct: true, skillTag: c.skillTag }));
}

/** Actions that finish the given tasks in order (deductions via correct answers, everything else via COMPLETE_TASK). */
export function finishTasks(caseData, tasks) {
  return tasks.flatMap((t) => (t.type === 'deduction' ? deductionAnswers(caseData, t.id) : [{ type: 'COMPLETE_TASK', taskId: t.id }]));
}
