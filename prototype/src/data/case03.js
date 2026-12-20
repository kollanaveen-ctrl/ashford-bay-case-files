// Case 3 "The Silent Broadcast" (Coast Radio, Gull Point). All characters, places and story are original.
// Dialogue: text in *asterisks* is highlighted; {player} becomes the player's name. Rowan Vale speaks as 'rival'.
//
// The logic of the mystery (every clue is found in play and only one suspect fits both traits):
//   key evidence  console_log: at 21:07:41 slot 2 was overwritten with last year's appeal by the SHARED desk login DESK-2
//   trait 1  shared desk login            -> Arun (engineer) and Bea (producer)
//   trait 2  signed out last year's tape  -> Inez (borrowed and returned it) and Bea (never returned it)
//   the studio photograph (21:07:30) shows Inez and Arun on the stage with the choir and Bea at the console.
//   A repeated bell jingle in both recordings proves nothing: it is a scheduled pad cue.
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
  inez: {
    name: 'Inez Varga', job: 'Radio host', age: 36, height: '1.68 m', weight: '60 kg', eyes: 'Dark brown', blood: 'A+',
    color: '#7a3b6e', side: 'right', traits: ['archive_signout'], image: art('inez'), imageAlt: art('inez_concerned'),
    bio: 'The warm voice of Coast Radio. Hosts the lifeboat appeal every year and loves a nostalgic clip.',
    ageRange: '35-44', occupation: 'Radio host',
    background: 'Grew up in a lifeboat family on Gull Point. Joined the station as a trainee and never left.',
    personality: 'Expressive, theatrical, generous. Cannot resist a big moment on air.',
    relation: 'Hosts the show from the stage room. Uses the host pad only; she has no desk login.',
    motive: 'Pride: last year\'s appeal was her biggest night. But tonight\'s total beat it.',
    alibi: 'Introduced the Quay Singers and stayed on the stage with them until 21:15.',
    speech: 'Warm and theatrical, with a presenter\'s rhythm. Says "darling" when nervous.',
  },
  arun: {
    name: 'Arun Pillai', job: 'Sound engineer', age: 48, height: '1.78 m', weight: '80 kg', eyes: 'Brown', blood: 'B+',
    color: '#3d4f91', side: 'right', traits: ['desk_login'], image: art('arun'), imageAlt: art('arun_uneasy'),
    bio: 'Built the studio console himself and records a cassette backup of every live show, just in case.',
    ageRange: '45-54', occupation: 'Sound engineer',
    background: 'Twenty years of live radio. Distrusts anything that is only stored as a file.',
    personality: 'Calm, technical, dry. Answers a question exactly as asked and nothing more.',
    relation: 'Shares the desk login with the producer. Maintains every piece of equipment.',
    motive: 'Rumours the station will replace him with automation. No reason to hurt a broadcast he guards.',
    alibi: 'On the stage from 21:04, placing microphones for the Quay Singers.',
    speech: 'Measured and literal. Gives numbers and model names.',
  },
  bea: {
    name: 'Bea Calloway', job: 'Producer', age: 41, height: '1.65 m', weight: '59 kg', eyes: 'Green', blood: 'O-',
    color: '#5f7a3a', side: 'right', traits: ['desk_login', 'archive_signout'], image: art('bea'), imageAlt: art('bea_concerned'),
    bio: 'Keeps the show on schedule and counts the cash pledges at the donation desk.',
    ageRange: '40-49', occupation: 'Producer',
    background: 'Moved to North Quay six years ago from a city station. Rose quickly and keeps the station\'s books tidy.',
    personality: 'Composed, efficient, quietly under pressure. Always seems to have a ready explanation.',
    relation: 'Shares the desk login with Arun and handles the donation desk.',
    motive: 'Her cash-pledge count was short, and the true recording would show by how much.',
    alibi: 'Says she was in the green room confirming pledge cards with the charity treasurer.',
    speech: 'Smooth and reasonable. Rephrases your question before answering it.',
  },
};

const EVIDENCE = {
  recording_reel: { name: 'Archive reel', image: photo('recording_reel'), about: 'Loose reel on the left table. The box is tagged "ARCHIVE: APPEAL 2025". A sign-out sheet is clipped to it.' },
  violet_cassette: { name: 'Violet cassette', image: photo('violet_cassette'), about: 'Arun\'s backup of the live appeal. The tape has spooled out and tangled into pieces.' },
  brass_bell: { name: 'Brass bell', image: photo('brass_bell'), about: 'The station bell on the windowsill. Its three-ring chime is the appeal jingle, also stored as pad 3 on the console.' },
  original_recording: { name: 'Original recording', image: proof('original_recording'), about: 'Rebuilt from the cassette: the live appeal of 20:30 to 21:05, with the total of 31,400 pounds read out by Inez.' },
  bell_pattern: { name: 'Repeated bell sound', image: proof('bell_pattern'), about: 'The same three-ring bell sounds twice in both the original and the replay. It is the pad 3 jingle, so an identical repeat is expected.' },
  console_log: { name: 'Console activity log', image: photo('console_log'), about: '21:07:41 slot 2 loaded ARCH_APPEAL_2025 by login DESK-2. 21:07:58 live master unlinked by DESK-2. DESK-2 is a login shared by the engineer and the producer.' },
  studio_photo: { name: 'Timestamped studio photograph', image: photo('studio_photo'), about: 'Livestream camera still, 21:07:30, synced to the console clock: Inez and Arun on the stage with the choir, Bea at the console.' },
  witness_statements: { name: 'Witness statements', image: photo('witness_statements'), about: 'Inez, Arun and two choir members: Inez and Arun were on the stage from 21:04 to 21:15. Nobody saw Bea after 21:00.' },
};

const RADIO_STUDIO = {
  id: 'radio_studio', name: 'Coast Radio Studio', image: 'assets/scenes/radio_studio_scene.jpg', width: 1280, height: 720,
  energyCost: 20, findCount: 8, starThresholds: STARS,
  objects: [
    o('recording_reel', 'Recording reel', [48, 375, 117, 67]),
    o('cue_card', 'Cue card', [593, 532, 127, 63]),
    o('headphones', 'Headphones', [1158, 60, 105, 147]),
    o('microphone', 'Broadcast microphone', [250, 108, 125, 108]),
    o('brass_bell', 'Brass bell', [635, 298, 68, 65]),
    o('blue_mug', 'Blue mug', [1104, 505, 102, 98]),
    o('violet_cassette', 'Violet cassette', [829, 540, 100, 48]),
    o('white_cable', 'White cable', [57, 646, 173, 74]),
    // distractors
    o('pinned_notice', 'Pinned notice', [973, 78, 170, 222]),
    o('tape_rack', 'Tape rack', [133, 175, 117, 195]),
    o('desk_lamp', 'Desk lamp', [902, 303, 162, 227]),
    o('monitor_speaker', 'Monitor speaker', [1155, 258, 123, 197]),
    o('mixing_faders', 'Mixing faders', [498, 485, 200, 47]),
    o('running_order', 'Running-order clipboard', [119, 465, 158, 129]),
    o('pop_filter', 'Pop filter', [343, 223, 104, 100]),
    o('spiral_notebook', 'Spiral notebook', [278, 525, 138, 83]),
    o('stopwatch', 'Stopwatch', [429, 523, 65, 73]),
    o('potted_fern', 'Potted fern', [4, 60, 125, 290]),
    o('coffee_flask', 'Coffee flask', [1080, 360, 63, 140]),
  ],
};
export const SCENES_03 = { [RADIO_STUDIO.id]: RADIO_STUDIO };

// Waveform puzzle: shapes are defined in screens/puzzles/waveformData.js. Two slots hold the identical bell jingle.
const WAVEFORM_PUZZLE = {
  kind: 'waveform',
  title: 'Rebuild the appeal recording',
  intro: 'The violet cassette spooled out into pieces. Match each fragment to the ghost shape on the console overview, then tap a slot to place it.',
  slots: [
    { pattern: 'jingle', label: 'Opening jingle' },
    { pattern: 'host_open', label: 'Host welcome' },
    { pattern: 'bell', label: 'Bell jingle' },
    { pattern: 'appeal', label: 'The appeal' },
    { pattern: 'pledges', label: 'Pledge total' },
    { pattern: 'bell', label: 'Bell jingle' },
    { pattern: 'sign_off', label: 'Sign-off' },
  ],
  decoys: ['host_open_b', 'applause'],
  summary: ['Appeal 20:30 to 21:05', 'Total read out: 31,400 pounds', 'Bell jingle sounds twice by design'],
};

const CHAPTER_1_TASKS = [
  {
    id: 'c3_scene_studio', chapter: 1, type: 'scene', sceneId: 'radio_studio',
    label: 'Search the Coast Radio studio', requires: [], cost: {},
    effects: { evidence: ['recording_reel', 'violet_cassette', 'brass_bell'] },
    journal: 'Searched the studio: an archive reel tagged APPEAL 2025, a tangled backup cassette, and the brass bell rung for every segment.',
    afterScene: [
      line('reyes', 'A *loose reel* tagged "APPEAL 2025", a *violet cassette* spooled halfway out, and a *brass bell* on the sill.', { emote: 'alert', cards: [['evidence', 'recording_reel'], ['evidence', 'violet_cassette']] }),
      line('player', "The reel is last year's appeal. That's what went out at 22:00."),
      line('reyes', 'Probably. But probably is not proof. Talk to the host and the engineer, then see if that cassette can be saved.', { emote: 'think', cards: [['evidence', 'brass_bell']] }),
    ],
  },
  {
    id: 'c3_talk_inez', chapter: 1, type: 'talk', label: 'Question Inez Varga, the host',
    requires: ['c3_scene_studio'], cost: {}, effects: { suspects: ['inez'] },
    journal: 'Inez read out a record 31,400 pounds on air, then stayed on the stage with the Quay Singers until 21:15. She borrowed last year\'s tape at 17:10 and returned it.',
    dialogue: [
      line('reyes', 'Ms. Varga, you hosted the lifeboat appeal tonight.', { cards: [['suspect', 'inez']] }),
      line('inez', 'Hosted, hugged, sobbed, darling. *Thirty-one thousand four hundred pounds*. A record. I said it into a live mic and half the coast cheered.'),
      line('player', 'What did you do after the appeal?'),
      line('inez', 'Introduced the *Quay Singers* in the stage room and stayed in there until their last chorus, about a quarter past nine. I have not touched a fader since Christmas.'),
      line('reyes', 'You borrowed last year\'s appeal tape this afternoon.'),
      line('inez', 'Ten past five, for a nostalgic clip. Back on the shelf by five to six. The sign-out sheet will say so.', { mood: 'alt' }),
      line('inez', "I'm vain, Detective. Not a vandal."),
    ],
  },
  {
    id: 'c3_talk_arun', chapter: 1, type: 'talk', label: 'Question Arun Pillai, the sound engineer',
    requires: ['c3_talk_inez'], cost: {}, effects: { suspects: ['arun'], evidence: ['witness_statements'] },
    journal: 'Arun built the console and shares the desk login with the producer. He recorded the cassette backup and was on the stage from 21:04. His and Inez\'s accounts agree.',
    dialogue: [
      line('reyes', 'Mr. Pillai, you keep this console running.', { cards: [['suspect', 'arun']] }),
      line('arun', 'I built it. Whatever it did tonight, it did with a human hand.'),
      line('player', 'Who can log in at the desk?'),
      line('arun', 'The desk login is *DESK-2*. Shared between me and the producer. Inez only has the host pad.'),
      line('reyes', 'And the cassette?'),
      line('arun', 'I tape every live appeal. Belt and braces. The violet one. It has spooled into a bird\'s nest, but the console keeps an overview picture of the waveform. You can match the pieces to it.', { mood: 'alt' }),
      line('player', 'Where were you at seven past nine?'),
      line('arun', 'On the stage from *21:04*, placing microphones for the Singers. Inez was beside me. Two choir members can confirm it.'),
      line('reyes', 'Then I have two statements that agree. Noted.', { emote: 'think', cards: [['evidence', 'witness_statements']] }),
    ],
  },
  {
    id: 'c3_puzzle_wave', chapter: 1, type: 'puzzle', label: 'Rebuild the appeal from the cassette',
    requires: ['c3_scene_studio'], cost: { stars: 1 },
    effects: { evidence: ['original_recording', 'bell_pattern'] },
    journal: 'Rebuilt the original appeal from the cassette. It contains the same three-ring bell jingle twice, so a repeated bell is normal.',
    puzzle: WAVEFORM_PUZZLE,
    dialogue: [
      line('byte', "That's the original: *20:30 to 21:05*, the total of 31,400 pounds, and the bell jingle twice, at the opening and again after the appeal.", { cards: [['evidence', 'original_recording']] }),
      line('player', 'The replay had the bell twice as well. Is that the swap?'),
      line('byte', 'Hold on. Both recordings have it. The bell is a *console pad*, pad 3, played at the top of each segment. An identical repeat is the pad doing its job.', { mood: 'alt', cards: [['evidence', 'bell_pattern']] }),
    ],
  },
  {
    id: 'c3_lab_reel', chapter: 1, type: 'lab', expert: 'anand', evidenceId: 'recording_reel', label: 'Examine the archive reel',
    requires: ['c3_scene_studio'], cost: { stars: 1 }, effects: { traits: ['archive_signout'] },
    journal: 'The archive reel was signed out twice today: I.V. at 17:10 (returned 17:55) and B.C. at 20:20 (never returned). Whoever swapped the recording had last year\'s appeal.',
    dialogue: [
      line('anand', 'Box tag: *ARCHIVE, APPEAL 2025*. And a sign-out sheet clipped to it. Two entries today.', { cards: [['evidence', 'recording_reel']] }),
      line('anand', '"I.V., 17:10, returned 17:55." Then "B.C., 20:20", and no return time. The reel was left loose on the table.', { mood: 'alt' }),
      line('reyes', 'The copy that went out at 22:00 was last year\'s appeal. So our swapper *signed out last year\'s tape*.', { emote: 'alert', cards: [['trait', 'archive_signout']] }),
    ],
  },
  {
    id: 'c3_deduction_bell', chapter: 1, type: 'deduction', label: "Answer Rowan Vale's challenge about the bell",
    requires: ['c3_puzzle_wave', 'c3_lab_reel'], cost: {}, effects: {}, required: 1,
    journal: 'Rowan Vale tested my reasoning: a repeated bell sound does not prove a recording was reused.',
  },
];

const CHAPTER_2_TASKS = [
  {
    id: 'c3_lab_log', chapter: 2, type: 'lab', expert: 'byte', evidenceId: 'console_log', label: 'Read the console activity log',
    requires: ['c3_deduction_bell'], cost: { stars: 1 },
    effects: { evidence: ['console_log'], traits: ['desk_login'], weapon: 'console_log' },
    journal: 'The console log shows slot 2 overwritten at 21:07:41 by the shared login DESK-2, shared by the engineer and the producer.',
    dialogue: [
      line('byte', 'Console log. *21:05:12*: live appeal saved to slot 2. *21:07:41*: slot 2 loaded with ARCH_APPEAL_2025.', { cards: [['evidence', 'console_log']] }),
      line('byte', '*21:07:58*: the live master unlinked. Both by login *DESK-2*. That one is shared: Arun and the producer.', { mood: 'alt' }),
      line('reyes', 'So the swap needed the *shared desk login*.', { emote: 'alert', cards: [['trait', 'desk_login']] }),
      line('byte', 'It does not say whose hands. That is a different question.', { emote: 'think' }),
    ],
  },
  {
    id: 'c3_talk_bea', chapter: 2, type: 'talk', label: 'Question Bea Calloway, the producer',
    requires: ['c3_lab_log'], cost: {}, effects: { suspects: ['bea'] },
    journal: 'Bea says she was in the green room on the phone with the charity treasurer at 21:07. She shares the desk login and handles the cash pledges.',
    dialogue: [
      line('reyes', 'Ms. Calloway, you produced the broadcast.', { cards: [['suspect', 'bea']] }),
      line('bea', 'I keep the show on the rails. And I count the *cash pledges*, which I did in the green room. Careful work.'),
      line('player', 'Where were you at seven past nine?'),
      line('bea', 'In the green room, on the phone to the charity treasurer, confirming pledge cards. I did not leave it.'),
      line('reyes', 'You share the desk login with Arun, Ms. Calloway.'),
      line('bea', "So does half the station's history. Logins are shared like biscuits. That doesn't make anyone a thief.", { mood: 'alt' }),
      line('player', 'The tape box has a sign-out at 20:20. B.C.'),
      line('bea', 'I looked at it for the scheduling. I may have left it out. I am not sorry about being tidy-minded, only about not being tidier.', { emote: 'think' }),
    ],
  },
  {
    id: 'c3_lab_photo', chapter: 2, type: 'lab', expert: 'byte', evidenceId: 'studio_photo', label: 'Enhance the studio camera photograph',
    requires: ['c3_talk_bea'], cost: { stars: 1 }, effects: { evidence: ['studio_photo'] },
    journal: 'The livestream camera still at 21:07:30 shows Inez and Arun on the stage and Bea at the console, eleven seconds before the swap.',
    dialogue: [
      line('byte', 'The livestream camera takes its stamp from the *console clock*, by network time. This still is *21:07:30*.', { cards: [['evidence', 'studio_photo']] }),
      line('byte', 'Through the stage window: Inez at the mic, Arun beside her with the choir. And in the foreground at the console, hand on the faders, *Bea*.', { mood: 'alt', emote: 'alert' }),
      line('reyes', 'Eleven seconds later the file was swapped. Bea told us she never left the green room.', { emote: 'alert' }),
    ],
  },
  {
    id: 'c3_deduction_access', chapter: 2, type: 'deduction', label: "Answer Rowan Vale's challenge about access",
    requires: ['c3_lab_photo', 'c3_talk_arun'], cost: {}, effects: {}, required: 1,
    journal: 'Rowan Vale tested my reasoning about access versus action, and about who could have sat at the console.',
  },
  {
    id: 'c3_arrest', chapter: 2, type: 'arrest', label: 'Arrest the saboteur',
    requires: ['c3_talk_inez', 'c3_talk_arun', 'c3_talk_bea', 'c3_puzzle_wave', 'c3_lab_reel', 'c3_lab_log', 'c3_lab_photo', 'c3_deduction_bell', 'c3_deduction_access'],
    cost: {}, effects: {},
    journal: 'Arrested Bea Calloway for replacing the charity appeal recording.',
    dialogue: [
      line('reyes', "A shared desk login, and last year's tape. Inez signed the tape out but has no login. Arun has the login but never touched the tape. One suspect has *both*.", { emote: 'think' }),
      line('brooks', 'Then name the saboteur, {player}, and support it with evidence that proves action, not just access.'),
    ],
  },
];

const STORY = {
  intro: [
    line('brooks', "Detective {player}, Coast Radio, Gull Point. A live charity appeal for the lifeboat raised a record total tonight.", { cards: [['scene', 'radio_studio']] }),
    line('brooks', "At 22:00 the partner stations replayed the appeal. It was last year's, with last year's total. The real recording has been *replaced*.", { cards: [['victim', 'victim']] }),
    line('reyes', 'A swapped tape and an empty studio. Whoever did it knew the console.', { emote: 'go' }),
    line('brooks', 'And {player}: a sound is not a fingerprint. Listen, then verify. Three people had the run of the studio.'),
  ],
  epilogue: [
    line('reyes', 'Bea Calloway has handed back the missing cash pledges. The lifeboat gets the full total.', { emote: 'good', cards: [['evidence', 'original_recording']] }),
    line('rival', "Access is not action, {player}. A login told us who could. A photograph told us who did.", { mood: 'alt' }),
    line('brooks', 'Good work. Now North Quay Glasshouse. A prize orchid has been swapped for a double before the judging.'),
    line('reyes', 'Rain on glass and a locked case. We keep getting the quiet ones.', { emote: 'go' }),
  ],
};

// ---- AI layer ----
const ALL = ['rival', 'reyes', 'inez', 'arun', 'bea'];
const POLICE = ['rival', 'reyes'];
const fact = (id, characterIds, source, unlock, tags, observation, spoiler = false) => ({
  id, caseId: 'case03', characterIds, source, unlock, tags, observation, spoiler,
});
const afterTask = (task) => ({ task });
const withEvidence = (evidence) => ({ evidence });

const KB = [
  fact('f3_replay_wrong', ALL, 'recording_reel', afterTask('c3_scene_studio'), ['replay', 'broadcast', '22:00', 'last', 'year', 'total', 'appeal'],
    'At 22:00 the partner stations replayed last year\'s appeal, with last year\'s total, instead of tonight\'s record appeal.'),
  fact('f3_reel_tag', POLICE, 'recording_reel', withEvidence('recording_reel'), ['reel', 'archive', 'appeal', '2025', 'tag', 'loose', 'sheet'],
    'A loose reel tagged ARCHIVE APPEAL 2025 lay on the left table with a sign-out sheet clipped to it.'),
  fact('f3_cassette', [...POLICE, 'arun'], 'violet_cassette', withEvidence('violet_cassette'), ['cassette', 'violet', 'backup', 'tape', 'spooled', 'tangled'],
    'Arun\'s backup cassette of the live appeal was found spooled out and tangled into pieces.'),
  fact('f3_bell_pad', ALL, 'brass_bell', withEvidence('brass_bell'), ['bell', 'brass', 'jingle', 'pad', 'chime', 'ring'],
    'The brass bell\'s three-ring chime is the appeal jingle, also stored as pad 3 on the console.'),
  fact('f3_inez_account', [...POLICE, 'inez'], 'c3_talk_inez', afterTask('c3_talk_inez'), ['inez', 'stage', 'singers', 'quay', 'fader', 'quarter', 'past', 'nine'],
    'Inez says she introduced the Quay Singers and stayed on the stage until about 21:15. She has not touched a fader since Christmas.'),
  fact('f3_inez_tape', [...POLICE, 'inez'], 'c3_talk_inez', afterTask('c3_talk_inez'), ['inez', 'tape', 'borrowed', '17:10', 'returned', 'sheet', 'nostalgic'],
    'Inez borrowed last year\'s appeal tape at 17:10 for a nostalgic clip and says she returned it by 17:55.'),
  fact('f3_arun_login', [...POLICE, 'arun', 'bea'], 'c3_talk_arun', afterTask('c3_talk_arun'), ['arun', 'login', 'desk', 'shared', 'producer', 'host', 'pad'],
    'The desk login DESK-2 is shared between Arun and the producer. Inez uses only the host pad.'),
  fact('f3_arun_stage', [...POLICE, 'arun', 'inez'], 'c3_talk_arun', afterTask('c3_talk_arun'), ['arun', 'stage', '21:04', 'microphones', 'choir', 'singers'],
    'Arun says he was on the stage from 21:04 placing microphones for the Quay Singers, with Inez beside him.'),
  fact('f3_statements', POLICE, 'witness_statements', withEvidence('witness_statements'), ['witness', 'statements', 'choir', 'stage', 'inez', 'arun', '21:15'],
    'Inez, Arun and two choir members agree that Inez and Arun were on the stage from 21:04 to 21:15. Nobody saw Bea after 21:00.'),
  fact('f3_original_total', [...POLICE, 'inez'], 'original_recording', afterTask('c3_puzzle_wave'), ['original', 'recording', 'total', '31,400', 'appeal', 'live'],
    'The rebuilt original appeal runs 20:30 to 21:05, and Inez reads out a total of 31,400 pounds.'),
  fact('f3_bell_twice', POLICE, 'bell_pattern', afterTask('c3_puzzle_wave'), ['bell', 'twice', 'repeat', 'identical', 'jingle', 'pad', 'both'],
    'The same three-ring bell jingle sounds twice in both the original and the replay. It is console pad 3, played at the top of each segment.'),
  fact('f3_bell_not_proof', POLICE, 'bell_pattern', afterTask('c3_puzzle_wave'), ['bell', 'proof', 'reuse', 'repeat', 'inference'],
    'An identical repeated bell by itself does not show a recording was reused, because the pad plays the same sound every time.'),
  fact('f3_reel_signout', POLICE, 'recording_reel', afterTask('c3_lab_reel'), ['sign', 'out', 'sheet', 'reel', 'B.C.', 'I.V.', '20:20', 'returned'],
    'The sign-out sheet shows I.V. at 17:10 returned 17:55, and B.C. at 20:20 with no return.'),
  fact('f3_log_swap', POLICE, 'console_log', afterTask('c3_lab_log'), ['console', 'log', '21:07:41', 'slot', 'loaded', 'ARCH_APPEAL_2025', 'swap'],
    'The console log shows slot 2 loaded with ARCH_APPEAL_2025 at 21:07:41 and the live master unlinked at 21:07:58.'),
  fact('f3_log_login', POLICE, 'console_log', afterTask('c3_lab_log'), ['login', 'DESK-2', 'shared', 'engineer', 'producer', 'who'],
    'Both log entries use the shared login DESK-2, which does not say whose hands were on the console.'),
  fact('f3_bea_account', [...POLICE, 'bea'], 'c3_talk_bea', afterTask('c3_talk_bea'), ['bea', 'green', 'room', 'treasurer', 'phone', 'pledge', 'cards'],
    'Bea says she was in the green room on the phone to the charity treasurer at seven past nine and never left it.'),
  fact('f3_bea_tape', [...POLICE, 'bea'], 'c3_talk_bea', afterTask('c3_talk_bea'), ['bea', 'tape', 'scheduling', 'left', 'out', 'B.C.'],
    'Bea admits looking at the archive tape for scheduling and says she may have left it out.'),
  fact('f3_photo', POLICE, 'studio_photo', afterTask('c3_lab_photo'), ['photo', 'camera', '21:07:30', 'stage', 'console', 'bea', 'inez', 'arun'],
    'The livestream camera still at 21:07:30, stamped from the console clock, shows Inez and Arun on the stage and Bea at the console.'),
  fact('f3_photo_gap', POLICE, 'studio_photo', afterTask('c3_lab_photo'), ['eleven', 'seconds', 'swap', '21:07:41', 'photo', 'timeline'],
    'The photograph is eleven seconds before the 21:07:41 swap, and shows only Bea at the console.'),
  fact('f3_solution', [...POLICE, 'bea'], 'c3_arrest', afterTask('c3_arrest'), ['solution', 'bea', 'swap', 'confession', 'console'],
    'Bea Calloway used the shared desk login at 21:07:41 to overwrite the live appeal with last year\'s recording.', true),
  fact('f3_confession_motive', [...POLICE, 'bea'], 'c3_arrest', afterTask('c3_arrest'), ['motive', 'cash', 'pledges', 'short', 'audit'],
    'Bea had kept some of the cash pledges. With last year\'s smaller total on record, nobody would chase the gap.', true),
];

const option = (id, text, correct, why) => ({ id, text, correct, why });
const challenge = (id, taskId, skillTag, level, prompt, options, sourceIds, explanation) => ({
  id, caseId: 'case03', taskId, skillTag, level, prompt, options, sourceIds, requiresFacts: sourceIds, explanation,
});
const BELL = 'c3_deduction_bell';
const ACCESS = 'c3_deduction_access';

const CHALLENGES = [
  challenge('case03_bell_observation', BELL, 'observation_vs_inference', 1, 'Which of these is something you actually observed in the recordings?', [
    option('a', 'The same three-ring bell sounds twice in the replay and twice in the original.', true, 'Yes: that is on the recordings. Everything else is a conclusion built on it.'),
    option('b', 'The replay was made by copying the bell from the original.', false, 'That is an inference. Nothing shows who copied what.'),
    option('c', 'Someone replayed the old appeal on purpose.', false, 'That is a guess about intent. The recordings alone cannot show it.'),
  ], ['f3_bell_twice', 'f3_original_total'], 'Observations come first. Intent and method must be supported by other evidence.'),
  challenge('case03_bell_reuse', BELL, 'correlation', 2, 'The replay has the same bell sound twice, identical each time. Does a repeated sound prove the recording was reused?', [
    option('a', 'Yes: two identical sounds can only be a copy of an older recording.', false, 'The bell is a stored jingle. It would repeat identically in any live show.'),
    option('b', 'No: the bell is a pad jingle, so an identical repeat is expected and proves nothing alone.', true, 'Right. A repeated sound is a correlation, not proof of reuse.'),
    option('c', 'Yes, but only if the bell rings more than twice.', false, 'Frequency does not change what a stored jingle is.'),
  ], ['f3_bell_twice', 'f3_bell_not_proof', 'f3_bell_pad'], 'Ask whether the pattern would appear anyway. The bell is a standard cue, so it cannot separate a swap from a normal show.'),
  challenge('case03_swap_evidence', BELL, 'chain_of_evidence', 3, 'Which evidence best shows the 22:00 replay was last year\'s appeal, rather than tonight\'s?', [
    option('a', 'The bell sounding twice.', false, 'The bell sounds twice in the real appeal too.'),
    option('b', 'The original total of 31,400 pounds against last year\'s total, plus the archive reel signed out that day.', true, 'Yes: different content and a traceable source for the old recording.'),
    option('c', 'The studio being quiet after the appeal.', false, 'A quiet studio shows nothing about the recording.'),
  ], ['f3_original_total', 'f3_replay_wrong', 'f3_reel_signout'], 'Content that differs, plus a source for the replacement, is stronger than any single repeated sound.'),
  challenge('case03_time_photo', ACCESS, 'timeline', 1, 'The log shows the swap at 21:07:41. The studio photo is stamped 21:07:30. What does the photograph show about that moment?', [
    option('a', 'Who was at the console and who was on the stage eleven seconds before the swap.', true, 'Yes. It places people at the time, which a login cannot.'),
    option('b', 'Exactly who pressed the key at 21:07:41.', false, 'It is eleven seconds earlier, so it shows positions, not the keypress.'),
    option('c', 'Nothing, because the clocks may differ.', false, 'The camera stamps from the console clock, so the two are comparable.'),
  ], ['f3_photo', 'f3_photo_gap', 'f3_log_swap'], 'A time-stamped photograph and a time-stamped log can be compared when they share a clock.'),
  challenge('case03_access_arun', ACCESS, 'access_vs_action', 2, 'Arun built the console, maintains it and shares the desk login. Does that prove he swapped the recording?', [
    option('a', 'Yes: the person who knows the equipment best must be responsible.', false, 'Knowing the equipment is access, not action.'),
    option('b', 'No: access shows who could do it. You still need evidence of who did.', true, 'Right. The log shows DESK-2, shared by more than one person.'),
    option('c', 'Yes, because the login was used.', false, 'The login is shared, so its use does not name one person.'),
  ], ['f3_arun_login', 'f3_log_login', 'f3_arun_stage'], 'Separate who could have acted from who did, then look for evidence of the second.'),
  challenge('case03_contradiction_bea', ACCESS, 'contradiction', 2, 'Bea says she was in the green room at 21:07. The studio photo shows someone at the console at 21:07:30. What is the best reading?', [
    option('a', 'Her statement is contradicted by a time-stamped photograph.', true, 'Yes: a record contradicts the claim. That makes her statement unreliable, not yet guilty.'),
    option('b', 'The photograph must be wrong, because she said she was elsewhere.', false, 'A statement does not outrank a record that is stamped from the console clock.'),
    option('c', 'Both are true if she moved quickly.', false, 'The photograph shows her at the console at the stamped time, not walking between rooms.'),
  ], ['f3_bea_account', 'f3_photo'], 'When a statement clashes with a reliable record, test the statement first.'),
  challenge('case03_chain_bea', ACCESS, 'chain_of_evidence', 3, 'Which combination best identifies who made the swap?', [
    option('a', 'The shared login alone.', false, 'It names a group, not a person.'),
    option('b', 'The log time, the photograph of who sat at the console, and the statements placing the others on the stage.', true, 'Yes: when, where each person was, and who could not have been at the desk.'),
    option('c', 'The sign-out sheet alone.', false, 'It shows who held the tape, not who used the console.'),
  ], ['f3_log_swap', 'f3_photo', 'f3_statements'], 'Each piece alone has a gap. Together they close it: the time, the person at the console and the others being elsewhere.'),
];

const preset = (id, q, answer, unlock) => ({ id, q, answer, ...(unlock ? { unlock } : {}) });

const INTERROGATION = {
  inez: {
    presets: [
      preset('inez_total', 'What did you announce on air?', 'Thirty-one thousand four hundred pounds, darling. A record. I said it live, to the coast.'),
      preset('inez_stage', 'Where were you after the appeal?', 'On the stage with the Quay Singers until their last chorus, about a quarter past nine.', { task: 'c3_talk_inez' }),
      preset('inez_tape', 'Why did you borrow last year\'s tape?', 'A nostalgic clip, ten past five. Back on the shelf before six. Check the sheet.', { task: 'c3_talk_inez' }),
    ],
    evidenceReactions: {
      recording_reel: 'My initials are on it, yes. I returned it. If it came out again, I did not do it.',
      brass_bell: 'The bell! That is our jingle. It opens every segment.',
      studio_photo: 'There I am, with the Singers, mouth open, mid-chorus. Not near the desk.',
    },
    withheld: [],
  },
  arun: {
    presets: [
      preset('arun_login', 'Who uses DESK-2?', 'Me and the producer. Nobody else. Inez has only the host pad.'),
      preset('arun_backup', 'Why the cassette backup?', 'Files vanish, tape tangles but survives. I tape every live appeal.', { task: 'c3_talk_arun' }),
      preset('arun_stage', 'Where were you at 21:07?', 'On the stage from 21:04, miking the Singers. Inez was beside me.', { task: 'c3_talk_arun' }),
    ],
    evidenceReactions: {
      violet_cassette: 'My backup. It is a bird\'s nest but the waveform is on the console overview.',
      console_log: 'DESK-2 is shared. The log cannot tell you which of us. It was not me.',
      studio_photo: 'I am in the stage window beside Inez. You can see my headphones.',
    },
    withheld: [],
  },
  bea: {
    presets: [
      preset('bea_role', 'What is your job tonight?', 'Producer. I keep the show on the rails and I count the cash pledges at the donation desk.'),
      preset('bea_room', 'Where were you at 21:07?', 'The green room, on the phone to the charity treasurer, confirming pledge cards.', { task: 'c3_talk_bea' }),
      preset('bea_tape', 'Did you take the archive tape?', 'I looked at it for scheduling. If I left it out, that is untidy, not criminal.', { task: 'c3_talk_bea' }),
    ],
    evidenceReactions: {
      console_log: 'DESK-2 again. It is the station\'s login, not mine. Half the building has used it.',
      recording_reel: 'B.C. could be anyone with those initials. I am not the only one with a C.',
      original_recording: 'A lovely total. I am glad it survived. That is all I will say.',
    },
    contradictions: {
      studio_photo: {
        line: 'You said you were in the green room at 21:07, Ms. Calloway. This photograph, stamped 21:07:30, shows you at the console.',
        reply: 'I... stepped out for a moment to check the levels. That is hardly a crime. I was only there a minute.',
        factIds: ['f3_bea_account', 'f3_photo'],
        requires: ['c3_talk_bea', 'c3_lab_photo'],
      },
    },
    withheld: ['f3_photo_gap'],
  },
};

export const CASE_03 = {
  id: 'case03',
  number: 3,
  title: 'The Silent Broadcast',
  district: 'Gull Point Radio',
  difficulty: 'Advanced',
  setting: 'Coast Radio on Gull Point, during and after the evening lifeboat charity appeal.',
  tagline: 'The record appeal was replaced with last year\'s. A sound is not a fingerprint.',
  culpritLabel: 'culprit',
  solutionSummary: 'Bea Calloway used the shared desk login at 21:07:41 to overwrite the live appeal with last year\'s tape, which she had signed out and not returned, while Inez and Arun were on the stage.',
  reward: { unlock: 'compare', label: 'Evidence comparison' },
  arrestEvidence: ['console_log', 'studio_photo', 'original_recording', 'recording_reel', 'witness_statements', 'violet_cassette'],
  spoilerTerms: ['cash pledges', 'audit'],
  victim: { name: 'The Lifeboat Appeal Recording', job: 'Live charity broadcast master', image: photo('recording_victim'), color: '#6b4f9a' },
  killerId: 'bea',
  weaponId: 'console_log',
  killerTraits: ['desk_login', 'archive_signout'],
  traits: {
    desk_login: { icon: 'lock', label: 'Has the shared studio desk login' },
    archive_signout: { icon: 'notes', label: "Signed out last year's appeal tape" },
  },
  chapters: [
    {
      n: 1, title: 'Dead Air', image: 'assets/scenes/radio_studio_scene.jpg',
      opening: [line('reyes', 'Chapter one, {player}: rebuild the recording, hear the stage, and work out what that bell really tells us.', { emote: 'go' })],
      ending: [
        line('brooks', "Good work. The old appeal came off the archive shelf, and a repeated bell proves nothing by itself.", { mood: 'alt', cards: [['evidence', 'bell_pattern'], ['trait', 'archive_signout']] }),
        line('reyes', 'Now the console. Somebody typed in a login. Time to find out whose hands.', { emote: 'go' }),
      ],
    },
    {
      n: 2, title: 'The Desk Login', image: 'assets/scenes/radio_studio_scene.jpg',
      opening: [
        line('rival', 'A login is a door, {player}, not a face. Who walked through it?', { cards: [['evidence', 'console_log']] }),
        line('reyes', 'Rowan again. Fine. Let us find a face.', { emote: 'think' }),
      ],
      ending: [
        line('reyes', 'Case closed, {player}. A login and a tape pointed the way, and a photograph named her.', { emote: 'good' }),
        line('brooks', 'Bea Calloway will answer for it. Well done.', { mood: 'alt' }),
      ],
    },
  ],
  characters: CHARACTERS,
  suspects: SUSPECTS,
  evidence: EVIDENCE,
  story: STORY,
  tasks: [...CHAPTER_1_TASKS, ...CHAPTER_2_TASKS],
  wrongArrestLine: "That doesn't match the profile, Detective. Check who has the shared desk login and who signed out last year's tape. (-1 star)",
  arrestQuestion: 'Do you think {suspect} replaced the recording?',
  kb: KB,
  challenges: CHALLENGES,
  interrogation: INTERROGATION,
  confession: [
    line('reyes', 'Bea Calloway, you are under arrest for replacing the lifeboat appeal recording.', { emote: 'alert' }),
    line('bea', 'Four thousand pounds of cash pledges never reached the lifeboat account. The count did not add up.', { mood: 'alt' }),
    line('bea', "If the recording said 9,800 pounds instead of 31,400, nobody would ever chase the gap. I took last year's tape, waited for the choir, and used the desk login.", { mood: 'alt' }),
    line('bea', 'I never thought of the camera. Or of Arun\'s cassette. I stopped listening to the room.', { mood: 'alt' }),
    line('judge', 'Bea Calloway, this court sentences you to *three years* and full repayment. Case closed.'),
    line('reyes', 'Good work, {player}. The coast will hear the real total after all.', { emote: 'good' }),
  ],
};
