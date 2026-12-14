// Small, stable cases for engine tests (independent of the real story content).

export const MINI_SCENES = {
  dock: { id: 'dock', name: 'Dock', image: 'assets/scenes/x.jpg', energyCost: 20, starThresholds: [1000, 2000, 3000], objects: [] },
  vault: { id: 'vault', name: 'Vault', image: 'assets/scenes/y.jpg', energyCost: 20, starThresholds: [1000, 2000], objects: [] },
};

const challenge = (id, skillTag, level) => ({
  id, caseId: 'caseA', taskId: 'a_rival', skillTag, level, prompt: '?', sourceIds: [], requiresFacts: [], explanation: '',
  options: [{ id: 'a', text: 'yes', correct: true, why: '' }, { id: 'b', text: 'no', correct: false, why: '' }],
});

function miniCase(id, number, sceneId, prefix) {
  return {
    id, number, title: `Case ${number}`, district: 'Docks', difficulty: 'Beginner', setting: 'Pier', tagline: 'A test.',
    killerId: 'kim', weaponId: 'knife', killerTraits: ['tall'],
    traits: { tall: { icon: 'user', label: 'Tall' } },
    chapters: [{ n: 1, title: 'One', image: '', opening: [], ending: [] }, { n: 2, title: 'Two', image: '', opening: [], ending: [] }],
    characters: {}, story: { intro: [], epilogue: [] },
    suspects: { kim: { name: 'Kim', traits: ['tall'] }, lee: { name: 'Lee', traits: [] } },
    evidence: { knife: { name: 'Knife' }, glove: { name: 'Glove' }, hat: { name: 'Hat' } },
    arrestEvidence: ['knife', 'glove'],
    tasks: [
      { id: `${prefix}_scene`, chapter: 1, type: 'scene', sceneId, requires: [], cost: {}, effects: { evidence: ['knife', 'hat'], suspects: ['kim', 'lee'] }, journal: '' },
      { id: `${prefix}_lab`, chapter: 1, type: 'lab', requires: [`${prefix}_scene`], cost: { stars: 1 }, effects: { weapon: 'knife', traits: ['tall'], evidence: ['glove'] }, journal: '' },
      { id: `${prefix}_rival`, chapter: 2, type: 'deduction', requires: [`${prefix}_lab`], cost: {}, effects: {}, required: 2, journal: '' },
      { id: `${prefix}_arrest`, chapter: 2, type: 'arrest', requires: [`${prefix}_rival`], cost: {}, effects: {}, journal: '' },
    ],
    challenges: prefix === 'a'
      ? [challenge('c_one', 'timeline', 1), challenge('c_two', 'correlation', 2), challenge('c_three', 'timeline', 3)]
      : [{ ...challenge('b_one', 'timeline', 1), caseId: id, taskId: 'b_rival' }, { ...challenge('b_two', 'timeline', 2), caseId: id, taskId: 'b_rival' }],
  };
}

export const CASE_A = miniCase('caseA', 1, 'dock', 'a');
export const CASE_B = miniCase('caseB', 2, 'vault', 'b');
export const MINI_CASES = { caseA: CASE_A, caseB: CASE_B, caseC: null };
export const MINI_ORDER = ['caseA', 'caseB', 'caseC'];
