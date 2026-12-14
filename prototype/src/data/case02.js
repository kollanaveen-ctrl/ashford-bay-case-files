// Case 2 "The Last Crossing" (Pier 4 ferry dispatch office). All characters, places and story are original.
// Dialogue: text in *asterisks* is highlighted; {player} becomes the player's name. Rowan Vale speaks as 'rival'.
//
// The logic of the mystery (every clue is found in play and only one suspect fits both traits):
//   key evidence  office_recording (desk recorder on harbour time; the cabinet key turns at 23:52, a voice answers the radio at 23:58)
//   trait 1  in the office after the REAL 23:40 departure -> June (left 23:45) and Dev
//   trait 2  holds a ledger-cabinet key                    -> Mira (sailed on the Kestrel) and Dev
//   the office clock runs ten minutes fast: the camera still stamped 23:58 is really 23:48 (ledger still in the cabinet),
//   so the ledger left the cabinet at 23:52, after the 23:40 sailing. Only Dev was alone in the office then.
import { TEAM } from './team.js';

const line = (speaker, text, extra = {}) => ({ speaker, text, ...extra });
const art = (file) => `assets/characters/${file}.jpg`;
const proof = (id) => `assets/evidence/${id}_standin.svg`;
const photo = (file) => `assets/evidence/${file}.jpg`;
const o = (id, name, ...areas) => ({ id, name, areas });
const STARS = [4000, 9000, 15000, 22000, 30000];

const CHARACTERS = {
  ...TEAM,
  player: { name: 'You', color: '#16a085', side: 'left', role: 'Detective' },
  judge: { name: 'Judge Okafor', color: '#4a4f57', side: 'right', role: 'Judge', image: 'assets/characters/judge.jpg' },
};

const SUSPECTS = {
  mira: {
    name: 'Mira Castell', job: 'Ferry dispatcher', age: 39, height: '1.70 m', weight: '62 kg', eyes: 'Grey', blood: 'A-',
    color: '#2f6f8f', side: 'right', traits: ['cabinet_key'], image: art('mira'), imageAlt: art('mira_concerned'),
    bio: 'Runs Pier 4 and keeps the ledger cabinet. Sails home to Sable Isle on the last crossing most nights.',
    ageRange: '35-44', occupation: 'Ferry dispatcher',
    background: 'Fifteen years on the ferries. Took over the dispatch desk when the old harbour master retired.',
    personality: 'Brisk, exact, proud of her timetable. Hates being late and hates being doubted even more.',
    relation: 'Keeper of one of the two cabinet keys. Dev and June report to her.',
    motive: 'The ledger proves the ferry licence. Its loss threatens her job, so she has more to lose than to gain.',
    alibi: 'Signed the departure log at the gangway and sailed on the Kestrel; radioed in mid-channel.',
    speech: 'Short, precise sentences. Quotes times to the minute.',
  },
  dev: {
    name: 'Dev Rao', job: 'Harbour porter', age: 32, height: '1.82 m', weight: '84 kg', eyes: 'Brown', blood: 'O+',
    color: '#b9893a', side: 'right', traits: ['after_departure', 'cabinet_key'], image: art('dev'), imageAlt: art('dev_uneasy'),
    bio: 'Carries the freight, loads the last crate and locks the gangway. Holds the spare cabinet key for the freight manifests.',
    ageRange: '30-39', occupation: 'Harbour porter',
    background: 'Grew up on the quay. Took a loan for his sister\'s fishing boat and has been behind on it since spring.',
    personality: 'Easy-going and friendly on the surface, tired underneath. Jokes when he is nervous.',
    relation: 'Holds the second cabinet key. Works the pier under Mira\'s orders.',
    motive: 'Money worries: an overdue boat loan and a buyer who wants old ferry papers.',
    alibi: 'Says he watched the Kestrel sail at "half eleven", locked the gangway and went straight home.',
    speech: 'Casual, warm, quick with a joke. Repeats "no worries" when pressed.',
  },
  june: {
    name: 'June Hallett', job: 'Ticket clerk', age: 57, height: '1.60 m', weight: '58 kg', eyes: 'Blue', blood: 'B+',
    color: '#4f7a58', side: 'right', traits: ['after_departure'], image: art('june'), imageAlt: art('june_concerned'),
    bio: 'Has sold ferry tickets from the same booth for thirty years. Counts the till twice and trusts nobody else to.',
    ageRange: '55-64', occupation: 'Ticket clerk',
    background: 'Lifelong North Quay resident. Her job is rumoured to be on the line when the ferry licence is renewed.',
    personality: 'Precise, dry-humoured, a little prickly. Remembers every face and every fare.',
    relation: 'Works the ticket booth beside the office. Has no key to the cabinet.',
    motive: 'A rumoured redundancy and years of feeling overlooked, but no access to the cabinet.',
    alibi: 'Cashed up after the sailing and left for the midnight bus.',
    speech: 'Dry and exact. Starts answers with "Well, dear".',
  },
};

const EVIDENCE = {
  analog_clock: { name: 'Office clock', image: proof('analog_clock'), about: 'Brass plate on the back: "Kept ten minutes fast for crews." The office clock always reads ten minutes ahead of harbour time.' },
  ferry_ticket: { name: 'Ferry ticket', image: proof('ferry_ticket'), about: 'A coral ticket for the "Last sailing, 23:30" that someone left on the counter. The posted timetable says 23:30.' },
  ledger_sleeve: { name: 'Empty ledger sleeve', image: proof('ledger_sleeve'), about: 'Green leather sleeve from the cabinet. Empty. The cabinet was locked and the glass door is undamaged.' },
  departure_log: { name: 'Signed departure log', image: photo('departure_log'), about: 'Gangway log, signed by Mira: "Posted 23:30. Cast off 23:40, late crate." The Kestrel really sailed at 23:40.' },
  office_photo: { name: 'Timestamped photograph', image: photo('office_photo'), about: 'Office camera still stamped 23:58 on the fast office clock, so really 23:48. The ledger is still in its sleeve behind the cabinet glass.' },
  office_recording: { name: 'Office recording', image: proof('office_recording'), about: 'Desk recorder on harbour time: 23:45 booth door, 23:52 a key turns in the cabinet lock, 23:58 a voice answers the Kestrel\'s radio call.' },
};

const FERRY_OFFICE = {
  id: 'ferry_office', name: 'Ferry Dispatch Office', image: 'assets/scenes/ferry_office_scene.jpg', width: 1280, height: 720,
  energyCost: 20, findCount: 8, starThresholds: STARS,
  objects: [
    o('analog_clock', 'Brass porthole clock', [432, 60, 125, 128]),
    o('ferry_ticket', 'Coral ferry ticket', [361, 503, 95, 44]),
    o('ledger_sleeve', 'Empty ledger sleeve', [473, 486, 305, 73]),
    o('brass_ticket_punch', 'Brass ticket punch', [780, 411, 91, 100]),
    o('navy_cap', 'Captain\'s peaked cap', [46, 138, 96, 136]),
    o('coiled_rope', 'Coil of mooring rope', [1125, 547, 147, 105]),
    o('orange_thermos', 'Orange flask', [1187, 181, 54, 96]),
    o('silver_handbell', 'Counter hand bell', [275, 331, 44, 71]),
    // distractors: they rotate into the 8 targets
    o('wall_calendar', 'Moon-phase calendar', [574, 96, 93, 111]),
    o('timetable_board', 'Blank sailing board', [690, 121, 168, 90]),
    o('oil_lantern', 'Storm lantern', [1164, 60, 69, 97]),
    o('key_hooks', 'Empty key rack', [426, 207, 117, 94]),
    o('wall_phone', 'Rotary wall telephone', [563, 233, 71, 111]),
    o('lifebelt', 'Rope-ringed lifebuoy', [674, 217, 165, 158]),
    o('glass_cabinet', 'Locked ledger cabinet', [869, 83, 256, 315]),
    o('radio_set', 'Marine radio set', [528, 348, 130, 56]),
    o('first_aid_box', 'Red-cross tin', [1162, 314, 99, 84]),
    o('desk_lamp', 'Brass desk lamp', [322, 308, 150, 188]),
    o('enamel_cup', 'Enamel mug', [922, 436, 64, 44]),
    o('paper_stack', 'Blank manifests', [952, 481, 134, 63]),
    o('umbrella_stand', 'Anchor umbrella stand', [31, 371, 98, 295]),
    o('rain_boots', 'Rubber sea boots', [144, 498, 101, 141]),
    // harder finds: small or half-hidden
    o('lighthouse', 'Lighthouse beyond the pier', [294, 238, 44, 46]),
    o('pier_lamp', 'Pier lamp post', [195, 119, 46, 165]),
    o('pendant_lamp', 'Hanging brass lamp', [684, 60, 162, 56]),
    o('drawer_chest', 'Chest of drawers', [490, 406, 231, 52]),
  ],
};
export const SCENES_02 = { [FERRY_OFFICE.id]: FERRY_OFFICE };

const CLOCK_PUZZLE = {
  kind: 'clock',
  title: 'Set the office clock right',
  intro: 'The camera still is stamped 23:58 by the office clock, which runs ten minutes fast. Set the dial to the true harbour time.',
  clock: { shown: '23:58', offsetMinutes: 10, caption: 'Office camera stamp' },
  timelineIntro: 'Now put the evening in order, using the true time of every event.',
  events: [
    { id: 'due', label: 'Timetable: last sailing is due', stamp: '23:30', source: 'posted' },
    { id: 'crate', label: 'A late crate is wheeled down the pier', stamp: '23:34', source: 'harbour' },
    { id: 'castoff', label: 'Kestrel casts off (log signed by Mira)', stamp: '23:40', source: 'harbour' },
    { id: 'june', label: 'June locks her booth and leaves', stamp: '23:45', source: 'harbour' },
    { id: 'photo', label: 'Camera still: ledger still in its sleeve', stamp: '23:58', source: 'office' },
    { id: 'click', label: 'A key turns in the cabinet lock', stamp: '23:52', source: 'harbour' },
    { id: 'radio', label: 'Someone answers the Kestrel\'s radio call', stamp: '23:58', source: 'harbour' },
  ],
  summary: ['Due 23:30', 'Sailed 23:40', 'Ledger still there 23:48', 'Key turns 23:52'],
};

const CHAPTER_1_TASKS = [
  {
    id: 'c2_scene_office', chapter: 1, type: 'scene', sceneId: 'ferry_office',
    label: 'Search the Pier 4 dispatch office', requires: [], cost: {},
    effects: { evidence: ['analog_clock', 'ferry_ticket', 'ledger_sleeve'] },
    journal: 'Searched the dispatch office: a clock that is kept ten minutes fast, a ticket for the 23:30 sailing, and an empty ledger sleeve.',
    afterScene: [
      line('reyes', 'An *empty green sleeve* in a locked cabinet, and not a scratch on the door. Whoever did this had a key.', { emote: 'alert', cards: [['evidence', 'ledger_sleeve']] }),
      line('reyes', "And look at the *office clock*. The plate on its back says it's kept ten minutes fast.", { cards: [['evidence', 'analog_clock']] }),
      line('player', 'So every time we read off that dial is ten minutes ahead of the harbour.'),
      line('reyes', 'Keep that in your pocket. Now, who was around? Talk to the dispatcher and the ticket clerk.', { emote: 'think', cards: [['evidence', 'ferry_ticket']] }),
    ],
  },
  {
    id: 'c2_talk_mira', chapter: 1, type: 'talk', label: 'Question Mira Castell, the dispatcher',
    requires: ['c2_scene_office'], cost: {}, effects: { suspects: ['mira'] },
    journal: 'Mira sailed on the Kestrel, which left ten minutes late. She holds one cabinet key; Dev holds the other. She keeps the office clock ten minutes fast.',
    dialogue: [
      line('reyes', 'Ms. Castell, Detective Reyes. Thank you for taking our call from the island.', { cards: [['suspect', 'mira']] }),
      line('mira', "Don't thank me, find my ledger. The *Kestrel Ledger* is the ferry's licence on paper. Without it, Pier 4 is a car park."),
      line('player', 'When did you leave the office?'),
      line('mira', 'I signed the *departure log* at the gangway and sailed with her. I live on Sable Isle. The posted sailing was half past eleven, but a late crate held us. We cast off at *twenty to twelve*.'),
      line('reyes', 'Who has keys to the glass cabinet?'),
      line('mira', 'Two. Mine, which was in my pocket aboard, and the spare. *Dev Rao* has the spare, for the freight manifests.', { mood: 'alt' }),
      line('player', "The office clock reads ten minutes ahead. Is that a fault?"),
      line('mira', "Policy. I keep it *ten minutes fast* so crews never miss a sailing. Read it, then take ten off."),
    ],
  },
  {
    id: 'c2_talk_june', chapter: 1, type: 'talk', label: 'Question June Hallett, the ticket clerk',
    requires: ['c2_scene_office'], cost: {}, effects: { suspects: ['june'] },
    journal: 'June cashed up after the sailing and left for her midnight bus at five to twelve by the office clock. She has never had a cabinet key.',
    dialogue: [
      line('reyes', 'Ms. Hallett? We are looking into the missing ledger.', { cards: [['suspect', 'june']] }),
      line('june', "Well, dear, it's about time. I sold my last ticket, counted the till twice, and went for my bus. Nothing else to my evening."),
      line('player', 'When did you leave?'),
      line('june', 'Five to midnight by the office clock, as I always do. The bus goes at midnight sharp. The *dispatch desk* was still lit, and Dev was tidying.'),
      line('reyes', 'Did you ever have a key to the glass cabinet?'),
      line('june', 'I have never been trusted with one, and I have stopped being offended. Ask Mira. Ask the porter. Not me.', { mood: 'alt' }),
      line('player', 'Who else was near the office?'),
      line('june', "Dev, mostly. He's a good lad, though he's been quiet since the spring. Money, I gather."),
    ],
  },
  {
    id: 'c2_lab_sleeve', chapter: 1, type: 'lab', expert: 'anand', evidenceId: 'ledger_sleeve', label: 'Examine the cabinet and sleeve',
    requires: ['c2_scene_office'], cost: { stars: 1 }, effects: { traits: ['cabinet_key'] },
    journal: 'Lab: the cabinet lock has no tool marks and the sleeve was slid out cleanly. The thief used a key.',
    dialogue: [
      line('anand', 'Cabinet lock: no scratches, no pick marks, no bent pins. The door was *opened with a key* and locked again afterwards.', { cards: [['evidence', 'ledger_sleeve']] }),
      line('anand', 'The sleeve was slid out in one clean motion, then put back. Careful, calm hands. Nobody forced anything.', { mood: 'alt' }),
      line('reyes', 'So our thief is someone who *holds a cabinet key*.', { emote: 'alert', cards: [['trait', 'cabinet_key']] }),
    ],
  },
  {
    id: 'c2_lab_recording', chapter: 1, type: 'lab', expert: 'byte', evidenceId: 'office_recording', label: 'Play back the office desk recorder',
    requires: ['c2_scene_office', 'c2_talk_mira'], cost: { stars: 1 }, effects: { evidence: ['office_recording'], weapon: 'office_recording' },
    journal: 'The desk recorder runs on harbour time: 23:45 booth door, 23:52 a key turns in the cabinet, 23:58 a voice answers the Kestrel on the radio.',
    dialogue: [
      line('byte', "Found the old desk recorder under the radio set. It's wired to the harbour time signal, so its stamps are *real harbour time*, not the fast office clock.", { cards: [['evidence', 'office_recording']] }),
      line('byte', '*23:45:20*, a booth door and June saying "Night, Dev. Lamp off when you go." Dev: "Will do." Then footsteps leave.', { mood: 'alt' }),
      line('byte', '*23:52:08*, a key turns in the cabinet lock. Paper slides. Then someone mutters "Light\'s off."'),
      line('byte', '*23:58:12*, the Kestrel calls from mid-channel. A voice at the desk answers "Pier Four, copy, Kestrel." Mira heard it on her end.', { emote: 'alert' }),
      line('reyes', 'So after the ferry left, *someone alone at the desk* opened that cabinet with a key.', { emote: 'think' }),
    ],
  },
];

const CHAPTER_2_TASKS = [
  {
    id: 'c2_puzzle_clock', chapter: 2, type: 'puzzle', label: 'Correct the clock and rebuild the evening',
    requires: ['c2_lab_recording', 'c2_talk_june'], cost: { stars: 1 },
    effects: { evidence: ['departure_log', 'office_photo'], traits: ['after_departure'] },
    journal: 'Corrected the camera stamp: 23:58 on the fast clock is 23:48 harbour time. The ledger was still there after the real 23:40 sailing. It left at 23:52.',
    puzzle: CLOCK_PUZZLE,
    dialogue: [
      line('reyes', "There it is. The camera runs on the *office clock*, so its 23:58 is really *23:48*. The ledger sat in its sleeve eight minutes after the Kestrel sailed.", { cards: [['evidence', 'office_photo'], ['evidence', 'departure_log']] }),
      line('player', 'And the key turned at 23:52, four minutes later. So the theft happened after the real departure.'),
      line('reyes', 'Right. The timetable says 23:30, but the *signed log* says the Kestrel sailed at 23:40. The thief was in the office *after the real departure*.', { emote: 'alert', cards: [['trait', 'after_departure']] }),
    ],
  },
  {
    id: 'c2_talk_dev', chapter: 2, type: 'talk', label: 'Question Dev Rao, the harbour porter',
    requires: ['c2_puzzle_clock'], cost: {}, effects: { suspects: ['dev'] },
    journal: 'Dev says he watched the Kestrel go at half eleven and went straight home. The recording has him at the dispatch desk at 23:58. He holds the spare cabinet key.',
    dialogue: [
      line('reyes', 'Dev Rao? We would like your version of the last sailing.', { cards: [['suspect', 'dev']] }),
      line('dev', "No worries. I loaded the late crate, watched the Kestrel go at *half eleven*, locked the gangway and went straight home. Never went back in."),
      line('player', "The signed log says she sailed at twenty to twelve, not half eleven."),
      line('dev', "Twenty to, half past, what's ten minutes? I'm a porter, not a timetable.", { mood: 'alt' }),
      line('reyes', 'You hold the spare cabinet key, Dev.'),
      line('dev', "For the freight manifests. It's on my belt, always has been. Check it. Check the whole belt."),
      line('player', 'The desk recorder caught a voice answering the Kestrel at 23:58, from the desk.'),
      line('dev', "...Radios squawk all night. Could be anyone. I was home. I think. No worries.", { emote: 'think' }),
    ],
  },
  {
    id: 'c2_deduction_time', chapter: 2, type: 'deduction', label: "Answer Rowan Vale's challenge",
    requires: ['c2_puzzle_clock', 'c2_talk_dev', 'c2_lab_sleeve'], cost: {}, effects: {}, required: 1,
    journal: 'Rowan Vale tested my reasoning about scheduled versus actual times and about key access versus action.',
  },
  {
    id: 'c2_arrest', chapter: 2, type: 'arrest', label: 'Arrest the thief',
    requires: ['c2_talk_mira', 'c2_talk_june', 'c2_talk_dev', 'c2_lab_sleeve', 'c2_lab_recording', 'c2_puzzle_clock', 'c2_deduction_time'],
    cost: {}, effects: {},
    journal: 'Arrested Dev Rao for stealing the Kestrel Ledger.',
    dialogue: [
      line('reyes', 'In the office after the real departure, and a cabinet key. June stayed late but has no key. Mira has a key, and she was at sea. Only one of them has *both*.', { emote: 'think' }),
      line('brooks', 'Then name the thief, {player}, and back it with the right evidence.'),
    ],
  },
];

const STORY = {
  intro: [
    line('brooks', "Detective {player}, I'm Captain *Helen Brooks*. A ferry office on Pier 4 has just lost its most valuable paper.", { cards: [['scene', 'ferry_office']] }),
    line('brooks', 'The *Kestrel Ledger*, the bound charter that proves who runs the Sable Isle crossing, vanished after the last sailing.', { cards: [['victim', 'victim']] }),
    line('brooks', 'The night watchman found the glass cabinet locked and the green sleeve empty at 00:20. No forced lock. Three people were near.'),
    line('reyes', "Last crossing, locked cabinet, empty sleeve. A tidy thief, rookie. Let's see what the office remembers.", { emote: 'go' }),
    line('brooks', 'And {player}, in a case about a ferry, *when* matters as much as *who*. Check every clock you trust.'),
  ],
  epilogue: [
    line('reyes', "The ledger was inside a coil of rope in Dev's locker, ready for a buyer from Port Hale. Dev Rao is done.", { emote: 'good', cards: [['evidence', 'ledger_sleeve']] }),
    line('rival', 'Ten minutes, {player}. Everyone read the same dial. You asked which clock they were reading.', { mood: 'alt' }),
    line('brooks', 'Good work. Now a harder one. A charity broadcast at Coast Radio was tampered with last night, live on air.'),
    line('reyes', 'A radio station. Time to put our ears to the case.', { emote: 'go' }),
  ],
};

// ---- AI layer: knowledge base, Rowan's challenges and interrogation profiles ----
const ALL = ['rival', 'reyes', 'mira', 'june', 'dev'];
const POLICE = ['rival', 'reyes'];
const fact = (id, characterIds, source, unlock, tags, observation, spoiler = false) => ({
  id, caseId: 'case02', characterIds, source, unlock, tags, observation, spoiler,
});
const afterTask = (task) => ({ task });
const withEvidence = (evidence) => ({ evidence });

const KB = [
  fact('f2_theft', ALL, 'ledger_sleeve', afterTask('c2_scene_office'), ['ledger', 'theft', 'cabinet', 'sleeve', 'watchman', 'locked'],
    'The Kestrel Ledger was kept in a glass-fronted cabinet. The watchman found it locked and the sleeve empty at 00:20.'),
  fact('f2_clock_fast', ALL, 'analog_clock', withEvidence('analog_clock'), ['clock', 'fast', 'ten', 'minutes', 'office', 'time'],
    'The office clock is kept ten minutes fast, so a time read off it is ten minutes ahead of harbour time.'),
  fact('f2_timetable', ALL, 'ferry_ticket', withEvidence('ferry_ticket'), ['timetable', 'ticket', 'posted', 'sailing', 'half', 'past', 'eleven'],
    'The ticket and the timetable show the last sailing was posted for 23:30.'),
  fact('f2_mira_account', [...POLICE, 'mira'], 'c2_talk_mira', afterTask('c2_talk_mira'), ['mira', 'sailed', 'kestrel', 'log', 'island', 'gangway'],
    'Mira signed the departure log at the gangway and sailed on the Kestrel, which cast off late because of a crate. She lives on Sable Isle.'),
  fact('f2_keys', [...POLICE, 'mira', 'dev'], 'c2_talk_mira', afterTask('c2_talk_mira'), ['key', 'keys', 'cabinet', 'spare', 'mira', 'dev', 'two'],
    'Only two cabinet keys exist: Mira\'s, which was in her pocket aboard the ferry, and a spare held by Dev for the freight manifests.'),
  fact('f2_policy_fast', [...POLICE, 'mira'], 'c2_talk_mira', afterTask('c2_talk_mira'), ['policy', 'fast', 'clock', 'crews', 'miss'],
    'Mira keeps the office clock ten minutes fast on purpose so crews never miss a sailing.'),
  fact('f2_june_account', [...POLICE, 'june'], 'c2_talk_june', afterTask('c2_talk_june'), ['june', 'left', 'bus', 'midnight', 'five', 'booth', 'till'],
    'June says she left for her midnight bus at five to twelve by the office clock, after cashing up.'),
  fact('f2_june_nokey', [...POLICE, 'june'], 'c2_talk_june', afterTask('c2_talk_june'), ['june', 'key', 'cabinet', 'never', 'trusted'],
    'June has never had a key to the glass cabinet.'),
  fact('f2_dev_tidying', [...POLICE, 'june', 'dev'], 'c2_talk_june', afterTask('c2_talk_june'), ['dev', 'tidying', 'desk', 'lit', 'money', 'quiet'],
    'June saw the dispatch desk still lit with Dev tidying, and says Dev has been quiet since spring, possibly over money.'),
  fact('f2_no_force', POLICE, 'ledger_sleeve', afterTask('c2_lab_sleeve'), ['cabinet', 'lock', 'force', 'scratches', 'key', 'sleeve', 'clean'],
    'The cabinet lock shows no tool marks. It was opened with a key, and the sleeve was slid out cleanly.'),
  fact('f2_recorder_sync', POLICE, 'office_recording', afterTask('c2_lab_recording'), ['recorder', 'harbour', 'time', 'signal', 'stamps', 'synced'],
    'The desk recorder is wired to the harbour time signal, so its stamps are true harbour time, not office-clock time.'),
  fact('f2_rec_door', [...POLICE, 'june', 'dev'], 'office_recording', afterTask('c2_lab_recording'), ['recording', '23:45', 'door', 'june', 'dev', 'lamp'],
    'At 23:45 the recorder caught June saying "Night, Dev. Lamp off when you go", and Dev answering "Will do."'),
  fact('f2_rec_click', POLICE, 'office_recording', afterTask('c2_lab_recording'), ['recording', '23:52', 'key', 'cabinet', 'lock', 'paper'],
    'At 23:52 the recorder caught a key turning in the cabinet lock and paper sliding.'),
  fact('f2_rec_radio', [...POLICE, 'mira', 'dev'], 'office_recording', afterTask('c2_lab_recording'), ['recording', '23:58', 'radio', 'voice', 'desk', 'kestrel', 'answer'],
    'At 23:58 the Kestrel called from mid-channel and a voice at the desk answered "Pier Four, copy, Kestrel."'),
  fact('f2_log_actual', ALL, 'departure_log', afterTask('c2_puzzle_clock'), ['log', 'departure', 'signed', 'cast', 'off', '23:40', 'late', 'crate'],
    'The signed log shows the Kestrel cast off at 23:40, ten minutes after the posted 23:30, because of a late crate.'),
  fact('f2_camera_fast', POLICE, 'office_photo', afterTask('c2_puzzle_clock'), ['camera', 'stamp', '23:58', 'office', 'clock', 'fast', 'photo'],
    'The office camera takes its stamp from the fast office clock. Its 23:58 still is really 23:48 harbour time.'),
  fact('f2_ledger_present', POLICE, 'office_photo', afterTask('c2_puzzle_clock'), ['ledger', 'present', 'sleeve', 'cabinet', '23:48', 'photo'],
    'The corrected still shows the ledger in its sleeve at 23:48, eight minutes after the real departure and four minutes before the key turned.'),
  fact('f2_dev_account', [...POLICE, 'dev'], 'c2_talk_dev', afterTask('c2_talk_dev'), ['dev', 'half', 'eleven', 'home', 'watched', 'gangway', 'alibi'],
    'Dev says he watched the Kestrel go at "half eleven", locked the gangway and went straight home without going back inside.'),
  fact('f2_dev_key', [...POLICE, 'dev'], 'c2_talk_dev', afterTask('c2_talk_dev'), ['dev', 'key', 'belt', 'spare', 'manifests'],
    'Dev says the spare cabinet key is on his belt and always has been.'),
  fact('f2_solution', [...POLICE, 'dev'], 'c2_arrest', afterTask('c2_arrest'), ['solution', 'dev', 'ledger', 'thief', 'confession'],
    'Dev Rao opened the cabinet with his spare key at 23:52, after the real departure, and took the Kestrel Ledger.', true),
  fact('f2_confession_plan', [...POLICE, 'dev'], 'c2_arrest', afterTask('c2_arrest'), ['motive', 'debt', 'buyer', 'port', 'hale', 'plan', 'rope'],
    'Dev owed money on a boat loan, hid the ledger in a coil of rope and planned to sell it to a collector in Port Hale.', true),
];

const option = (id, text, correct, why) => ({ id, text, correct, why });
const challenge = (id, skillTag, level, prompt, options, sourceIds, explanation) => ({
  id, caseId: 'case02', taskId: 'c2_deduction_time', skillTag, level, prompt, options, sourceIds, requiresFacts: sourceIds, explanation,
});

const CHALLENGES = [
  challenge('case02_time_departure', 'timeline', 1, 'The timetable says the last sailing was due at 23:30. The signed log says the Kestrel cast off at 23:40. Which time counts as "after the ferry left"?', [
    option('a', '23:30, because the timetable is the official time.', false, 'A timetable says when the ferry should leave. It does not record when it did.'),
    option('b', '23:40, because the signed log records the actual departure.', true, 'Yes. The scheduled time is a plan; the signed log is what happened.'),
    option('c', '23:50, because that is what the office clock showed.', false, 'The office clock runs ten minutes fast, so 23:50 on it is really 23:40.'),
  ], ['f2_timetable', 'f2_log_actual'], 'Scheduled and actual are different things. Anchor the timeline to the recorded event, not the plan.'),
  challenge('case02_time_photo', 'timeline', 2, 'The camera still is stamped 23:58 on the office clock. The recorder logs the cabinet key turning at 23:52 harbour time. What does that tell you?', [
    option('a', 'The ledger was still there after the key turned, so the key was harmless.', false, 'That reads the fast clock as if it were harbour time. Convert it first.'),
    option('b', 'The still is really 23:48, so the ledger was there four minutes before the key turned.', true, 'Exactly. Taking ten minutes off the camera stamp puts the photo before the click.'),
    option('c', 'The photo and the key turning happened at the same moment.', false, 'They are six minutes apart on the face of the clocks and four minutes apart once corrected.'),
  ], ['f2_camera_fast', 'f2_rec_click', 'f2_recorder_sync'], 'Evidence stamped by different clocks must be put on one clock before you compare it.'),
  challenge('case02_contradiction_dev', 'contradiction', 2, 'Dev says he watched the Kestrel go and went straight home. What does the evidence say about that?', [
    option('a', 'His account is contradicted: a voice answered the radio from the desk at 23:58, eighteen minutes after the sailing.', true, 'Yes. The recording puts someone at the desk long after the ferry left, while Dev claims he was gone.'),
    option('b', 'His account is confirmed, because the Kestrel did leave.', false, 'The ferry leaving does not show where Dev went afterwards.'),
    option('c', 'His account cannot be tested, because the radio could be anyone.', false, 'It can be tested: the recorder gives the time, and the voice and keys narrow it down.'),
  ], ['f2_dev_account', 'f2_rec_radio', 'f2_log_actual'], 'A contradiction is a statement that clashes with a time-stamped record. Test the statement against it.'),
  challenge('case02_access_key', 'access_vs_action', 2, 'Mira and Dev both hold a cabinet key. Does holding a key show who opened the cabinet?', [
    option('a', 'Yes, anyone with a key must be the one who opened it.', false, 'A key shows who could open it, not who did.'),
    option('b', 'No. A key shows opportunity; who was in the office at 23:52 shows action.', true, 'Right. Access only narrows the list. Presence at the time decides it.'),
    option('c', 'Yes, but only if the lock has no scratches.', false, 'No scratches show a key was used, not whose.'),
  ], ['f2_keys', 'f2_no_force', 'f2_rec_click'], 'Separate who could have acted from who did act, then look for evidence of the second.'),
  challenge('case02_chain_final', 'chain_of_evidence', 3, 'Which set of evidence best shows the ledger was removed after the real departure?', [
    option('a', 'The timetable, the ticket and the office clock.', false, 'These show the plan and the clock error, not what happened in the office.'),
    option('b', 'The signed log, the corrected photograph and the recording of the key.', true, 'Yes: actual sailing, ledger still present afterwards, and the moment it was opened.'),
    option('c', 'The empty sleeve alone.', false, 'An empty sleeve shows it was taken, not when or by whom.'),
  ], ['f2_log_actual', 'f2_ledger_present', 'f2_rec_click'], 'A chain of evidence ties the time of departure, the last sighting and the act itself together.'),
];

const preset = (id, q, answer, unlock) => ({ id, q, answer, ...(unlock ? { unlock } : {}) });

const INTERROGATION = {
  mira: {
    presets: [
      preset('mira_log', 'When did the Kestrel sail?', 'Twenty to twelve. A crate held us. I signed the log at the gangway as we cast off.'),
      preset('mira_keys', 'Who holds the cabinet keys?', 'Two. Mine, which sailed with me, and the spare on Dev\'s belt for the freight manifests.', { task: 'c2_talk_mira' }),
      preset('mira_clock', 'Why is the clock fast?', 'Policy. Ten minutes ahead so crews never miss a boat. Read it and take ten off.', { task: 'c2_talk_mira' }),
      preset('mira_radio', 'Did you call the office from the ferry?', 'Mid-channel, just before midnight. A man answered the desk. I did not think about it then.', { task: 'c2_lab_recording' }),
    ],
    evidenceReactions: {
      ledger_sleeve: 'My sleeve, empty. It was full when I locked up. Find who did this.',
      departure_log: 'My signature. Twenty to twelve. I do not sign guesses.',
      office_recording: 'The radio voice was a man. I only heard "Pier Four, copy". I cannot swear to more.',
    },
    withheld: ['f2_rec_radio'],
  },
  dev: {
    presets: [
      preset('dev_night', 'Tell me about last night.', 'Loaded the late crate, watched her go at half eleven, locked the gangway, went home. No worries.'),
      preset('dev_key', 'Where is your spare key?', 'On my belt, like always. For the freight manifests. Check it.', { task: 'c2_talk_dev' }),
      preset('dev_money', 'Are you short of money?', 'Who is not? My sister\'s boat loan, that is all. It is a long story and a short wallet.', { task: 'c2_talk_dev' }),
      preset('dev_june', 'What did June say to you?', 'She said goodnight. Told me to switch the lamp off. Standard June.', { task: 'c2_lab_recording' }),
    ],
    evidenceReactions: {
      ledger_sleeve: 'Empty? Shame. Somebody had a spare key. Hm.',
      departure_log: 'Twenty to twelve then. I was close. Ten minutes is ten minutes.',
      office_recording: 'A recorder? Is that old thing still running? It must have caught lots of nonsense.',
      office_photo: 'Cameras lie. It runs on that daft fast clock, everyone knows that.',
    },
    contradictions: {
      office_recording: {
        line: 'You said you went straight home, Dev. The recorder has your voice answering the Kestrel at the desk, eighteen minutes after she sailed.',
        reply: 'I... popped back for my flask. Took the radio, that is all. It is not what you think.',
        factIds: ['f2_dev_account', 'f2_rec_radio'],
        requires: ['c2_talk_dev', 'c2_lab_recording'],
      },
    },
    withheld: ['f2_rec_click'],
  },
  june: {
    presets: [
      preset('june_left', 'When did you leave?', 'Five to midnight by the office clock, dear. The bus goes at midnight.'),
      preset('june_key', 'Did you have a cabinet key?', 'Never. Not in thirty years. Ask Mira, ask the porter.', { task: 'c2_talk_june' }),
      preset('june_dev', 'Who was in the office when you left?', 'Dev, tidying up. I told him to turn the lamp off when he went.', { task: 'c2_talk_june' }),
    ],
    evidenceReactions: {
      ferry_ticket: 'My punch, my ink. The last sailing is half past eleven on every ticket, and always has been.',
      office_recording: 'That is me saying goodnight, and Dev answering. A perfectly ordinary goodnight.',
      analog_clock: 'Fast, yes. Ten minutes, I was told. So I left at a quarter to twelve, really. Well, I suppose I did.',
    },
    withheld: [],
  },
};

export const CASE_02 = {
  id: 'case02',
  number: 2,
  title: 'The Last Crossing',
  district: 'Pier 4 Ferry Terminal',
  difficulty: 'Intermediate',
  setting: 'The rain-soaked Pier 4 ferry dispatch office, the night of the last sailing.',
  tagline: 'A priceless ledger vanishes after the last ferry. Whose clock can you trust?',
  culpritLabel: 'thief',
  solutionSummary: 'Dev Rao opened the cabinet with his spare key at 23:52, twelve minutes after the real 23:40 departure, while he was alone in the office, and took the ledger.',
  reward: { unlock: 'timeline', label: 'Timeline comparison' },
  arrestEvidence: ['departure_log', 'office_photo', 'office_recording', 'ledger_sleeve', 'analog_clock'],
  spoilerTerms: ['coil of rope', 'Port Hale'],
  victim: { name: 'The Kestrel Ledger', job: 'Ferry charter ledger', image: photo('ledger_victim'), color: '#2f6f4f' },
  killerId: 'dev',
  weaponId: 'office_recording',
  killerTraits: ['after_departure', 'cabinet_key'],
  traits: {
    after_departure: { icon: 'clock', label: 'In the office after the real 23:40 departure' },
    cabinet_key: { icon: 'lock', label: 'Holds a ledger-cabinet key' },
  },
  chapters: [
    {
      n: 1, title: 'The Fast Clock', image: 'assets/scenes/ferry_office_scene.jpg',
      opening: [line('reyes', 'Chapter one, {player}: search the office, hear the three people who were near it, and find out how the cabinet was opened.', { emote: 'go' })],
      ending: [
        line('brooks', 'Good start. A cabinet opened with a key, a desk recorder on harbour time, and a clock that cannot be trusted.', { mood: 'alt', cards: [['evidence', 'office_recording'], ['trait', 'cabinet_key']] }),
        line('reyes', 'Now we line the clocks up. Time to rebuild that evening, minute by minute.', { emote: 'go' }),
      ],
    },
    {
      n: 2, title: 'Ten Minutes', image: 'assets/scenes/ferry_office_scene.jpg',
      opening: [
        line('rival', "{player}. Rowan Vale. Everyone in this office read one dial. Do you know which one they were really reading?", { cards: [['evidence', 'analog_clock']] }),
        line('reyes', 'They turn up everywhere, but they ask good questions. Fix that clock, rookie.', { emote: 'think' }),
      ],
      ending: [
        line('reyes', 'Case closed, {player}. Twelve minutes after the real sailing, and the clock gave him away.', { emote: 'good' }),
        line('brooks', 'Dev Rao will answer for it. Well done, Detective.', { mood: 'alt' }),
      ],
    },
  ],
  characters: CHARACTERS,
  suspects: SUSPECTS,
  evidence: EVIDENCE,
  story: STORY,
  tasks: [...CHAPTER_1_TASKS, ...CHAPTER_2_TASKS],
  wrongArrestLine: "That doesn't match the profile, Detective. Check who was in the office after the real departure, and who held a key. (-1 star)",
  arrestQuestion: 'Do you think {suspect} stole the ledger?',
  kb: KB,
  challenges: CHALLENGES,
  interrogation: INTERROGATION,
  confession: [
    line('reyes', 'Dev Rao, you are under arrest for stealing the Kestrel Ledger.', { emote: 'alert' }),
    line('dev', "The crate was my job. I knew the Kestrel would sail late, and I knew everyone would still say half eleven.", { mood: 'alt' }),
    line('dev', 'I waited until June left, used the spare key and took the ledger. A man from Port Hale offered me enough to clear my sister\'s boat loan.', { mood: 'alt' }),
    line('dev', "I told you I left at half eleven so the theft would sit before the sailing, on Mira. I forgot that desk recorder keeps the real time.", { mood: 'alt' }),
    line('judge', 'Dev Rao, this court sentences you to *five years*. The ledger returns to Pier 4. Case closed.'),
    line('reyes', 'Good work, {player}. Ten minutes was all it took.', { emote: 'good' }),
  ],
};
