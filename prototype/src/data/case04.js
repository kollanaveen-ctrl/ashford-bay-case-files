// Case 4 "The Glasshouse Alibi" (North Quay Glasshouse + packing room). All characters, places and story are original.
// Dialogue: text in *asterisks* is highlighted; {player} becomes the player's name. Rowan Vale speaks as 'rival'.
//
// The logic of the mystery (every clue is found in play and only one suspect fits both traits):
//   key evidence  instant_photograph: all-white orchid in the same pot at 10:46, with Leon reflected in the side glass
//   trait 1  holds a seal-press key                  -> Ada (botanist) and Leon (curator)
//   trait 2  alone with the orchid in an unwitnessed gap -> Tess (the road, 07:50 to 08:40) and Leon (09:50 to 10:40)
//   The chain of custody proves the orchid was genuine at 08:40 (Tess's gap is cleared) and when Leon signed for it at 09:50.
//   Leon says the judges were at the gate from ten; the gate log says 10:55. Only Leon fits everything.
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
  ada: {
    name: 'Ada Fenwick', job: 'Botanist', age: 52, height: '1.67 m', weight: '63 kg', eyes: 'Hazel', blood: 'A+',
    color: '#6b7d3a', side: 'right', traits: ['press_access'], image: art('ada'), imageAlt: art('ada_concerned'),
    bio: 'The glasshouse\'s head botanist. Inspects every arriving plant under her brass loupe before it goes on show.',
    ageRange: '50-59', occupation: 'Botanist',
    background: 'Thirty years with orchids. Trained under the glasshouse\'s founder and still writes her notes by hand.',
    personality: 'Patient, exact, gently stubborn. Trusts what she can see under magnification.',
    relation: 'Holds a seal-press key for plant passports. Works beside the packer in the packing room.',
    motive: 'Professional pride: a substituted orchid would damage her reputation more than anyone\'s.',
    alibi: 'In the packing room with the packer from 09:50 to 10:50, then met the judges at the gate at 10:55.',
    speech: 'Calm and measured. Says "to be precise" before correcting anyone.',
  },
  leon: {
    name: 'Leon Marsh', job: 'Curator', age: 46, height: '1.80 m', weight: '76 kg', eyes: 'Grey', blood: 'AB+',
    color: '#a0522d', side: 'right', traits: ['press_access', 'unwitnessed_gap'], image: art('leon'), imageAlt: art('leon_uneasy'),
    bio: 'Runs the Glasshouse Show and the conservatory\'s budget. Meticulous, polite and always a step ahead of the schedule.',
    ageRange: '45-54', occupation: 'Curator',
    background: 'Came from a city museum eight years ago. The conservatory\'s finances are tighter than the public knows.',
    personality: 'Courteous, organised and quietly proud. Uses precise times to sound reliable.',
    relation: 'Keeps the seal press and signs for every exhibit. Sets the show timetable.',
    motive: 'A collector offered a large sum for the Moonveil Orchid, and the conservatory is in debt.',
    alibi: 'Says he took the case to the plinth at ten and stood at the front gate with the judges from ten until they came in.',
    speech: 'Smooth and exact. Quotes times to the minute and rarely raises his voice.',
  },
  tess: {
    name: 'Tess Brannigan', job: 'Courier', age: 29, height: '1.72 m', weight: '66 kg', eyes: 'Dark brown', blood: 'B-',
    color: '#d7a31a', side: 'right', traits: ['unwitnessed_gap'], image: art('tess'), imageAlt: art('tess_concerned'),
    bio: 'Drives the specialist plant van along the coast road. Fast, careful and proud of never losing a delivery.',
    ageRange: '25-34', occupation: 'Courier',
    background: 'Left a haulage firm to drive plants. Her insurance depends on a clean delivery record.',
    personality: 'Alert, practical, blunt. Dislikes being treated as a suspect for being the last person to touch something.',
    relation: 'Delivered the orchid. Has no key to anything in the glasshouse.',
    motive: 'None known. A lost delivery would cost her licence.',
    alibi: 'Collected the case at 07:50, photographed it at 08:40, handed it over at 08:45 and left by 08:55.',
    speech: 'Brisk and plain. Short answers, then a pointed question back.',
  },
};

const EVIDENCE = {
  handover_book: { name: 'Handover book', image: photo('handover_book'), about: 'Open book. "08:45 Tess B. to Ada F., red seal intact." "09:50 Ada F. to Leon M., petal present, red seal intact, L.M." Nothing is written after 09:50.' },
  turquoise_seal_press: { name: 'Turquoise seal press', image: photo('turquoise_seal_press'), about: 'The conservatory seal press. Its register lists two key holders, A. Fenwick and L. Marsh, and a last use of 10:40.' },
  blue_delivery_envelope: { name: 'Blue delivery envelope', image: photo('blue_delivery_envelope'), about: 'The grower\'s handling instructions, with a slot for the intake photograph taken on arrival.' },
  intake_photo: { name: 'Intake photograph', image: photo('intake_photo'), about: 'Hand-stamped 08:40: white orchid with one violet petal, red wax seal intact, blue-banded pot. This is the genuine Moonveil.' },
  white_orchid: { name: 'Plinth orchid', image: photo('white_orchid'), about: 'The orchid on the plinth. All white, no violet petal, in the same blue-banded pot, under a turquoise display seal.' },
  red_wax_seal: { name: 'Red wax seal', image: photo('red_wax_seal'), about: 'The grower\'s red seal, broken and left in a dish. Its imprint is the grower\'s ring.' },
  inspection_loupe: { name: 'Ada\'s loupe note', image: photo('inspection_loupe'), about: 'Her 09:30 note tucked in the loupe case: "Violet petal present, red seal intact. A.F. Witness: packer."' },
  instant_photograph: { name: 'Instant photograph', image: photo('instant_photograph'), about: 'Written stamp 10:46 on the border: an all-white orchid in the same pot, turquoise display seal intact. A man is reflected in the side glass.' },
  gate_log: { name: 'Gate sheet', image: proof('gate_log'), about: 'Front gate sign-in. The judges signed in at 10:55. Only staff passed the gate between 09:00 and 10:55.' },
  custody_chain: { name: 'Chain of custody', image: proof('custody_chain'), about: 'Seven records in order from the donor seal (07:50) to the judging photograph (10:46). Two links have no second signature.' },
};

const CONSERVATORY = {
  id: 'conservatory', name: 'Glasshouse Conservatory', image: 'assets/scenes/conservatory_scene.jpg', width: 1280, height: 720,
  energyCost: 20, findCount: 8, starThresholds: STARS,
  objects: [
    o('white_orchid', 'White orchid', [529, 107, 221, 317]),
    o('inspection_loupe', 'Brass inspection loupe', [155, 398, 100, 63]),
    o('jade_watering_can', 'Jade watering can', [967, 508, 217, 183]),
    o('red_wax_seal', 'Red wax seal', [871, 302, 115, 63]),
    o('instant_photograph', 'Instant photograph', [93, 587, 97, 67]),
    // distractors
    o('fern_pot', 'Fern pot', [0, 60, 233, 319]),
    o('hanging_basket', 'Hanging basket', [950, 60, 129, 63]),
    o('thermometer', 'Wall thermometer', [1190, 60, 44, 123]),
    o('mist_sprayer', 'Mist sprayer', [377, 223, 71, 122]),
    o('seed_trays', 'Seed trays', [988, 233, 161, 87]),
    o('hand_trowel', 'Hand trowel', [1027, 322, 133, 45]),
    o('plant_labels', 'Plant labels', [1163, 235, 79, 125]),
    o('glass_bell_jar', 'Glass bell jar', [238, 167, 113, 183]),
    o('pruning_shears', 'Pruning shears', [915, 423, 146, 46]),
    o('moss_log', 'Mossy log', [282, 419, 215, 132]),
  ],
};

const PACKING_ROOM = {
  id: 'packing_room', name: 'Packing Room', image: 'assets/scenes/packing_room_scene.jpg', width: 1280, height: 720,
  energyCost: 20, findCount: 8, starThresholds: STARS,
  objects: [
    o('turquoise_seal_press', 'Turquoise seal press', [305, 298, 158, 175]),
    o('handover_book', 'Handover book', [488, 408, 304, 80]),
    o('orange_fabric_strap', 'Orange fabric strap', [1118, 63, 58, 215]),
    o('blue_delivery_envelope', 'Blue delivery envelope', [1067, 568, 173, 58]),
    o('white_cotton_glove', 'White cotton glove', [75, 568, 119, 68]),
    // distractors
    o('transport_box', 'Unmarked transport box', [811, 273, 285, 117]),
    o('tape_roll', 'Tape roll', [205, 419, 75, 52]),
    o('bubble_wrap', 'Bubble wrap roll', [54, 346, 148, 125]),
    o('kraft_paper_roll', 'Kraft paper roll', [1140, 280, 107, 188]),
    o('string_ball', 'Ball of string', [833, 427, 68, 52]),
    o('label_gun', 'Label gun', [990, 393, 135, 83]),
    o('platform_scale', 'Platform scale', [542, 240, 177, 167]),
    o('wall_clock', 'Wall clock', [575, 75, 138, 138]),
    o('storage_cubbies', 'Storage cubbies', [175, 80, 310, 215]),
    o('straw_basket', 'Straw basket', [328, 550, 205, 127]),
  ],
};
export const SCENES_04 = { [CONSERVATORY.id]: CONSERVATORY, [PACKING_ROOM.id]: PACKING_ROOM };

// Custody puzzle: put the records in order (rank), then tap the links that have no second signature.
const CUSTODY_PUZZLE = {
  kind: 'custody',
  title: 'Rebuild the chain of custody',
  intro: 'Put the seven records in the order the orchid passed through. Two of them have no written time: use their notes.',
  items: [
    { id: 'donor_seal', rank: 1, kind: 'seal', label: 'Grower presses the red wax seal on the case', time: '07:50', note: 'Grower\'s ring; seal whole', holder: 'Then Tess drives it alone' },
    { id: 'intake_photo', rank: 2, kind: 'photo', label: 'Intake photograph: violet petal, red seal intact', time: '08:40', note: 'Hand-stamped at the packing room door', holder: 'Then Tess hands it over at the door' },
    { id: 'handover_ada', rank: 3, kind: 'record', label: 'Handover entry: Tess to Ada, both sign', time: null, note: 'Written on the line just under the intake photo note', holder: 'Then Ada, with the packer beside her' },
    { id: 'loupe_note', rank: 4, kind: 'record', label: 'Loupe note: petal present, packer witnesses', time: '09:30', note: 'Countersigned by the packer', holder: 'Then Ada, with the packer witnessing' },
    { id: 'handover_leon', rank: 5, kind: 'record', label: 'Handover entry: Ada to Leon, "petal present"', time: '09:50', note: 'Signed by Leon', holder: 'Then Leon carries it, alone' },
    { id: 'display_seal', rank: 6, kind: 'seal', label: 'Turquoise display seal pressed on the plinth', time: null, note: 'After the last handover, before the programme photograph', holder: 'Then volunteers stand around the plinth' },
    { id: 'judging_photo', rank: 7, kind: 'photo', label: 'Instant photograph: all-white orchid, a man reflected', time: '10:46', note: 'Hand-stamped on the border', holder: 'Then the judges arrive' },
  ],
  gapsIntro: 'Each link between two records should have a second signature. Tap the links that have none.',
  gaps: [['donor_seal', 'intake_photo'], ['handover_leon', 'display_seal']],
  gapNotes: {
    'donor_seal>intake_photo': 'The road: Tess alone with the case for fifty minutes.',
    'handover_leon>display_seal': 'Leon alone with the case, from his signature to the display seal.',
  },
  summary: ['Genuine at 08:40', 'Genuine at 09:50 (Leon signs)', 'Substitute by 10:46', 'Two unwitnessed links'],
};

const CHAPTER_1_TASKS = [
  {
    id: 'c4_scene_packing', chapter: 1, type: 'scene', sceneId: 'packing_room',
    label: 'Search the glasshouse packing room', requires: [], cost: {},
    effects: { evidence: ['handover_book', 'turquoise_seal_press', 'blue_delivery_envelope'] },
    journal: 'Searched the packing room: the handover book, the turquoise seal press and the grower\'s blue envelope.',
    afterScene: [
      line('reyes', 'The *handover book*, open on the bench. Every hand that held the orchid signed here. Two names, two times.', { emote: 'alert', cards: [['evidence', 'handover_book']] }),
      line('reyes', 'A *turquoise seal press* for the display seals, and the grower\'s *blue envelope* with the handling rules.', { cards: [['evidence', 'turquoise_seal_press'], ['evidence', 'blue_delivery_envelope']] }),
      line('reyes', 'The orchid came through this room. Start with the courier, then open that envelope.', { emote: 'go' }),
    ],
  },
  {
    id: 'c4_talk_tess', chapter: 1, type: 'talk', label: 'Question Tess Brannigan, the courier',
    requires: ['c4_scene_packing'], cost: {}, effects: { suspects: ['tess'] },
    journal: 'Tess collected the case at 07:50, was alone on the road, photographed it at 08:40 and handed it to Ada at 08:45. She has no key to anything here.',
    dialogue: [
      line('reyes', 'Ms. Brannigan, you brought the Moonveil Orchid in.', { cards: [['suspect', 'tess']] }),
      line('tess', 'Collected at ten to eight from the grower, red wax seal on the case. Photographed it at 08:40 at the packing room door, grower\'s rule. Handed it to Dr. Fenwick at quarter to nine.'),
      line('player', 'Anyone with you in the van?'),
      line('tess', 'Nobody. *Fifty minutes* on the coast road with a very expensive flower. Not one stop.'),
      line('reyes', 'And after the handover?'),
      line('tess', 'I signed the book, I left by five to nine. I do not have a key to anything in this building, Detective. I deliver. Then I go.', { mood: 'alt' }),
    ],
  },
  {
    id: 'c4_lab_envelope', chapter: 1, type: 'lab', expert: 'anand', evidenceId: 'blue_delivery_envelope', label: 'Open the grower\'s envelope',
    requires: ['c4_scene_packing'], cost: { stars: 1 }, effects: { evidence: ['intake_photo'] },
    journal: 'The envelope held the intake photograph, stamped 08:40: the genuine orchid with one violet petal and an intact red seal.',
    dialogue: [
      line('anand', 'Inside the envelope: the grower\'s rules and the *intake photograph*. Hand-stamped *08:40*.', { cards: [['evidence', 'intake_photo']] }),
      line('anand', 'White orchid, *one violet petal*, red wax seal whole, pot with a blue band. That is the genuine Moonveil, at the packing room door.', { mood: 'alt' }),
      line('reyes', 'So at 08:40 it was real. Anything wrong happened after that.', { emote: 'think' }),
    ],
  },
  {
    id: 'c4_lab_press', chapter: 1, type: 'lab', expert: 'anand', evidenceId: 'turquoise_seal_press', label: 'Check the seal press register',
    requires: ['c4_scene_packing'], cost: { stars: 1 }, effects: { traits: ['press_access'] },
    journal: 'The press register lists two key holders, A. Fenwick and L. Marsh. Last use today: 10:40.',
    dialogue: [
      line('anand', 'Drawer register: two keys. *A. Fenwick* for plant passports and *L. Marsh* for display seals. The last use today was *10:40*.', { cards: [['evidence', 'turquoise_seal_press']] }),
      line('anand', 'It does not say which key was used. It only tells us who could.', { mood: 'alt' }),
      line('reyes', 'So whoever sealed that plinth *held a press key*.', { emote: 'alert', cards: [['trait', 'press_access']] }),
    ],
  },
];

const CHAPTER_2_TASKS = [
  {
    id: 'c4_scene_conservatory', chapter: 2, type: 'scene', sceneId: 'conservatory',
    label: 'Search the glasshouse conservatory', requires: ['c4_lab_envelope'], cost: {},
    effects: { evidence: ['white_orchid', 'red_wax_seal', 'instant_photograph', 'inspection_loupe'] },
    journal: 'Searched the conservatory: an all-white orchid on the plinth, the broken red seal, Ada\'s loupe note and an instant photograph.',
    afterScene: [
      line('reyes', 'On the plinth: an *all-white orchid*, same blue-banded pot. No violet petal anywhere.', { emote: 'alert', cards: [['evidence', 'white_orchid']] }),
      line('reyes', 'Ada\'s *loupe note*, the broken *red seal* in a dish, and an *instant photograph* the programme photographer left behind.', { cards: [['evidence', 'inspection_loupe'], ['evidence', 'instant_photograph']] }),
      line('player', 'Same pot, different orchid. Somebody did a very neat switch.'),
    ],
  },
  {
    id: 'c4_talk_ada', chapter: 2, type: 'talk', label: 'Question Ada Fenwick, the botanist',
    requires: ['c4_scene_conservatory'], cost: {}, effects: { suspects: ['ada'], evidence: ['gate_log'] },
    journal: 'Ada inspected the orchid at 09:30 with the packer watching, handed it to Leon at 09:50, and let the judges in at 10:55. She holds a press key.',
    dialogue: [
      line('reyes', 'Dr. Fenwick, you inspected the orchid on arrival.', { cards: [['suspect', 'ada']] }),
      line('ada', 'To be precise, at half past nine under my loupe, with the packer beside me. *Violet petal present, seal intact.* We both signed.'),
      line('player', 'And then?'),
      line('ada', 'I handed it to *Leon* at ten to ten. He signed that the petal was present. I was in the packing room with the packer until ten to eleven.'),
      line('reyes', 'You hold a seal press key.'),
      line('ada', 'For plant passports, yes. I did not touch the display seal.', { mood: 'alt' }),
      line('player', 'When did the judges arrive?'),
      line('ada', 'Five to eleven. I let them in myself. The gate sheet says *10:55*. Leon came in from the glasshouse side door a minute earlier, rather flustered.', { emote: 'think', cards: [['evidence', 'gate_log']] }),
    ],
  },
  {
    id: 'c4_talk_leon', chapter: 2, type: 'talk', label: 'Question Leon Marsh, the curator',
    requires: ['c4_talk_ada'], cost: {}, effects: { suspects: ['leon'] },
    journal: 'Leon signed for the orchid at 09:50, says he took it to the plinth at ten and then stood at the gate with the judges from ten until they came in.',
    dialogue: [
      line('reyes', 'Mr. Marsh, the curator. You received the orchid from Dr. Fenwick.', { cards: [['suspect', 'leon']] }),
      line('leon', 'At ten to ten, signed and sealed in the book. I checked the petal myself. It was there. I took it to the plinth by ten.'),
      line('player', 'And after that?'),
      line('leon', 'I left it with the volunteers and went to the front gate. The judges were due at ten, so I stood there with them *from ten until they came in*.'),
      line('reyes', 'Who sealed the display case?'),
      line('leon', 'The press is mine to use. Sealed before I left the plinth. The volunteers can tell you the seal was whole.', { mood: 'alt' }),
      line('player', 'You were at the gate the whole time?'),
      line('leon', 'Every minute. I am a punctual man, Detective.'),
    ],
  },
  {
    id: 'c4_lab_photo', chapter: 2, type: 'lab', expert: 'byte', evidenceId: 'instant_photograph', label: 'Enhance the instant photograph',
    requires: ['c4_scene_conservatory'], cost: { stars: 1 }, effects: { weapon: 'instant_photograph' },
    journal: 'The instant photograph, stamped 10:46, shows an all-white orchid and a man reflected in the side glass: the curator.',
    dialogue: [
      line('byte', 'Programme photograph. Handwritten stamp on the border: *10:46*. The orchid is *all white*, same blue-banded pot, turquoise seal whole.', { cards: [['evidence', 'instant_photograph']] }),
      line('byte', 'Now the side glass. There is a reflection. A man, rust waistcoat, a *curator\'s* lanyard. He is standing inside the glasshouse.', { mood: 'alt', emote: 'alert' }),
      line('reyes', 'At 10:46, inside the glasshouse. Not at any gate.', { emote: 'think' }),
    ],
  },
  {
    id: 'c4_puzzle_custody', chapter: 2, type: 'puzzle', label: 'Rebuild the chain of custody',
    requires: ['c4_lab_photo', 'c4_talk_tess', 'c4_talk_leon'], cost: { stars: 1 },
    effects: { evidence: ['custody_chain'], traits: ['unwitnessed_gap'] },
    journal: 'Rebuilt the chain of custody: genuine at 08:40, and at 09:50 when Leon signed. Two links have no second signature: the road, and Leon from 09:50 to the display seal.',
    puzzle: CUSTODY_PUZZLE,
    dialogue: [
      line('reyes', 'The chain, start to finish. Genuine at *08:40*. Still genuine at *09:50*, and Leon signed to say so.', { cards: [['evidence', 'custody_chain']] }),
      line('player', 'Two links have no second signature. The road with Tess, and the stretch after Leon signed.'),
      line('reyes', 'The photo clears the road. Tess was alone, but the orchid was still real at 08:40. That leaves Leon\'s stretch.', { emote: 'alert', cards: [['trait', 'unwitnessed_gap']] }),
    ],
  },
  {
    id: 'c4_deduction_sequence', chapter: 2, type: 'deduction', label: "Answer Rowan Vale's challenge about the sequence",
    requires: ['c4_puzzle_custody'], cost: {}, effects: {}, required: 1,
    journal: 'Rowan Vale tested my reasoning about the order of the records and which gaps still matter.',
  },
  {
    id: 'c4_deduction_alibi', chapter: 2, type: 'deduction', label: "Answer Rowan Vale's challenge about the alibi",
    requires: ['c4_deduction_sequence', 'c4_talk_leon', 'c4_lab_photo', 'c4_lab_press'], cost: {}, effects: {}, required: 1,
    journal: 'Rowan Vale tested my reasoning about statements, access and which evidence together supports a conclusion.',
  },
  {
    id: 'c4_arrest', chapter: 2, type: 'arrest', label: 'Arrest the culprit',
    requires: ['c4_talk_tess', 'c4_lab_envelope', 'c4_lab_press', 'c4_talk_ada', 'c4_talk_leon', 'c4_lab_photo', 'c4_puzzle_custody', 'c4_deduction_sequence', 'c4_deduction_alibi'],
    cost: {}, effects: {},
    journal: 'Arrested Leon Marsh for substituting the Moonveil Orchid.',
    dialogue: [
      line('reyes', 'A press key and an unwitnessed gap. Ada has the key but her custody was witnessed. Tess had a gap but no key. Only one suspect has *both*.', { emote: 'think' }),
      line('brooks', 'Then name the culprit, {player}, and lay out every piece of evidence that supports it.'),
    ],
  },
];

const STORY = {
  intro: [
    line('brooks', "Detective {player}, North Quay Glasshouse. The prize *Moonveil Orchid*, a white bloom with one violet petal, was due to be judged at eleven.", { cards: [['scene', 'conservatory']] }),
    line('brooks', 'The judges found a look-alike in its place: all white, same pot. The real orchid is gone.', { cards: [['victim', 'victim']] }),
    line('brooks', 'Every hand it passed through signed a book, and every stage has a seal. Three people held it.'),
    line('reyes', 'Rain on glass, a locked case and a clean swap. Chain of custody, rookie. Let us follow it link by link.', { emote: 'go' }),
  ],
  epilogue: [
    line('reyes', "The real Moonveil was in Leon's potting shed, wrapped in damp moss, waiting for a collector's car.", { emote: 'good', cards: [['evidence', 'intake_photo']] }),
    line('rival', 'A photograph, a signature and a gate sheet, {player}. No single one of them was enough. Together, they were.', { mood: 'alt' }),
    line('brooks', "Four cases, four reasoning habits, and you used every one. North Quay's Harbour Division would be proud to call you a detective, {player}."),
    line('reyes', 'And that is the whole campaign. Not bad for a rookie.', { emote: 'good' }),
  ],
};

// ---- AI layer ----
const ALL = ['rival', 'reyes', 'ada', 'leon', 'tess'];
const POLICE = ['rival', 'reyes'];
const fact = (id, characterIds, source, unlock, tags, observation, spoiler = false) => ({
  id, caseId: 'case04', characterIds, source, unlock, tags, observation, spoiler,
});
const afterTask = (task) => ({ task });
const withEvidence = (evidence) => ({ evidence });

const KB = [
  fact('f4_substitution', ALL, 'handover_book', afterTask('c4_scene_packing'), ['orchid', 'moonveil', 'substitute', 'judging', 'white', 'violet', 'petal'],
    'The Moonveil Orchid has a single violet petal. It was found replaced by an all-white look-alike before the 11:00 judging.'),
  fact('f4_book_entries', POLICE, 'handover_book', withEvidence('handover_book'), ['handover', 'book', '08:45', '09:50', 'signed', 'seal', 'intact'],
    'The handover book records Tess to Ada at 08:45, and Ada to Leon at 09:50 with "petal present, red seal intact" signed by Leon. Nothing is written after 09:50.'),
  fact('f4_press_register', POLICE, 'turquoise_seal_press', afterTask('c4_lab_press'), ['press', 'register', 'keys', 'fenwick', 'marsh', '10:40', 'seal'],
    'The seal press register lists two key holders, A. Fenwick and L. Marsh, and a last use of 10:40, without saying which key.'),
  fact('f4_tess_account', [...POLICE, 'tess'], 'c4_talk_tess', afterTask('c4_talk_tess'), ['tess', 'collected', '07:50', 'road', 'alone', 'fifty', 'minutes', 'van'],
    'Tess collected the case at 07:50 and was alone with it for fifty minutes on the coast road.'),
  fact('f4_tess_nokey', [...POLICE, 'tess'], 'c4_talk_tess', afterTask('c4_talk_tess'), ['tess', 'key', 'none', 'deliver', 'leave', 'five', 'nine'],
    'Tess handed over at 08:45, left by 08:55, and has no key to anything in the glasshouse.'),
  fact('f4_intake_photo', ALL, 'intake_photo', afterTask('c4_lab_envelope'), ['intake', 'photo', '08:40', 'genuine', 'violet', 'petal', 'seal'],
    'The intake photograph, stamped 08:40, shows the genuine orchid with one violet petal, an intact red seal and a blue-banded pot.'),
  fact('f4_plinth_white', ALL, 'white_orchid', afterTask('c4_scene_conservatory'), ['plinth', 'white', 'orchid', 'pot', 'blue', 'band', 'display', 'seal'],
    'The plinth orchid is all white with no violet petal, in the same blue-banded pot, under an intact turquoise display seal.'),
  fact('f4_loupe_note', [...POLICE, 'ada'], 'inspection_loupe', withEvidence('inspection_loupe'), ['loupe', 'note', '09:30', 'inspection', 'petal', 'present', 'packer'],
    'Ada\'s loupe note says the violet petal was present and the red seal intact at 09:30, with the packer as witness.'),
  fact('f4_instant_photo', POLICE, 'instant_photograph', withEvidence('instant_photograph'), ['instant', 'photograph', '10:46', 'white', 'orchid', 'programme'],
    'An instant programme photograph, hand-stamped 10:46, shows an all-white orchid in the same pot under the turquoise seal.'),
  fact('f4_ada_account', [...POLICE, 'ada'], 'c4_talk_ada', afterTask('c4_talk_ada'), ['ada', 'inspected', 'handed', 'leon', 'packing', 'room', 'packer'],
    'Ada says she inspected the orchid at 09:30, handed it to Leon at 09:50, then stayed in the packing room with the packer until 10:50.'),
  fact('f4_ada_key', [...POLICE, 'ada'], 'c4_talk_ada', afterTask('c4_talk_ada'), ['ada', 'press', 'key', 'passports'],
    'Ada holds a press key for plant passports and says she did not touch the display seal.'),
  fact('f4_gate_log', POLICE, 'gate_log', afterTask('c4_talk_ada'), ['gate', 'sheet', '10:55', 'judges', 'signed', 'arrived'],
    'The gate sheet shows the judges signed in at 10:55, and only staff passed the gate between 09:00 and 10:55.'),
  fact('f4_ada_leon_side_door', [...POLICE, 'ada'], 'c4_talk_ada', afterTask('c4_talk_ada'), ['leon', 'side', 'door', 'flustered', 'minute', 'earlier'],
    'Ada says Leon came in through the glasshouse side door a minute before the judges, rather flustered.'),
  fact('f4_leon_account', [...POLICE, 'leon'], 'c4_talk_leon', afterTask('c4_talk_leon'), ['leon', 'plinth', 'gate', 'judges', 'ten', 'alibi', 'volunteers'],
    'Leon says he took the case to the plinth by ten and stood at the front gate with the judges from ten until they came in.'),
  fact('f4_leon_sealed', [...POLICE, 'leon'], 'c4_talk_leon', afterTask('c4_talk_leon'), ['leon', 'sealed', 'press', 'plinth', 'display', 'seal'],
    'Leon says he used the press to seal the display case before leaving the plinth.'),
  fact('f4_photo_reflection', POLICE, 'instant_photograph', afterTask('c4_lab_photo'), ['reflection', 'side', 'glass', 'man', 'curator', 'lanyard', 'rust'],
    'In the side glass of the 10:46 photograph a man in a rust waistcoat with a curator\'s lanyard is reflected, standing inside the glasshouse.'),
  fact('f4_chain_order', POLICE, 'custody_chain', afterTask('c4_puzzle_custody'), ['chain', 'custody', 'order', 'sequence', 'seal', 'photograph', 'record'],
    'In order: donor seal 07:50, intake photo 08:40, Tess to Ada, loupe note 09:30, Ada to Leon 09:50, display seal, programme photograph 10:46.'),
  fact('f4_gap_road', POLICE, 'custody_chain', afterTask('c4_puzzle_custody'), ['gap', 'road', 'tess', 'unwitnessed', 'cleared', '08:40'],
    'The road (07:50 to 08:40) has no second signature, but the 08:40 photograph shows the orchid still genuine afterwards.'),
  fact('f4_gap_leon', POLICE, 'custody_chain', afterTask('c4_puzzle_custody'), ['gap', 'leon', 'unwitnessed', '09:50', 'display', 'seal'],
    'From Leon\'s 09:50 signature until the display seal there is no second signature, and the orchid was genuine when he signed.'),
  fact('f4_solution', [...POLICE, 'leon'], 'c4_arrest', afterTask('c4_arrest'), ['solution', 'leon', 'substituted', 'confession'],
    'Leon Marsh swapped the Moonveil Orchid for a look-alike in the gap after he signed for it at 09:50.', true),
  fact('f4_confession_motive', [...POLICE, 'leon'], 'c4_arrest', afterTask('c4_arrest'), ['motive', 'collector', 'debt', 'shed', 'moss', 'seedling'],
    'Leon grew a look-alike seedling, hid the real orchid in his potting shed, and planned to sell it to a collector to ease the conservatory\'s debt.', true),
];

const option = (id, text, correct, why) => ({ id, text, correct, why });
const challenge = (id, taskId, skillTag, level, prompt, options, sourceIds, explanation) => ({
  id, caseId: 'case04', taskId, skillTag, level, prompt, options, sourceIds, requiresFacts: sourceIds, explanation,
});
const SEQ = 'c4_deduction_sequence';
const ALIBI = 'c4_deduction_alibi';

const CHALLENGES = [
  challenge('case04_seq_order', SEQ, 'timeline', 1, 'Which is the correct order of the custody records?', [
    option('a', 'Intake photo, loupe note, handover to Leon, display seal, programme photograph.', true, 'Yes. Each record follows the one before it, ending with the 10:46 photograph.'),
    option('b', 'Intake photo, handover to Leon, display seal, loupe note, programme photograph.', false, 'The loupe note is stamped 09:30, before the 09:50 handover.'),
    option('c', 'Loupe note, intake photo, programme photograph, handover to Leon, display seal.', false, 'The intake photograph is 08:40, before the loupe note.'),
  ], ['f4_chain_order', 'f4_book_entries', 'f4_loupe_note'], 'A chain of custody is a sequence: every link must come after the one it depends on.'),
  challenge('case04_seq_gap', SEQ, 'timeline', 2, 'Tess was alone with the case for fifty minutes on the road. Does that gap still point at her?', [
    option('a', 'Yes: anyone alone with the orchid is a suspect for the swap.', false, 'The orchid was checked after that gap. A later check can clear an earlier gap.'),
    option('b', 'No: the 08:40 photograph shows the genuine orchid after the road, so the swap came later.', true, 'Right. The swap has to happen after the last confirmation of the real orchid.'),
    option('c', 'Yes, because she has no witness for the road.', false, 'No witness is a gap, not a swap. The photograph shows the orchid unchanged afterwards.'),
  ], ['f4_gap_road', 'f4_intake_photo', 'f4_tess_account'], 'An unwitnessed gap only matters if the item could change during it. Later records can show it did not.'),
  challenge('case04_seq_last_genuine', SEQ, 'chain_of_evidence', 3, 'When was the orchid last confirmed genuine, and by whom?', [
    option('a', 'At 08:40, by Tess, in the intake photograph.', false, 'That is the earliest confirmation, not the last.'),
    option('b', 'At 09:50, when Leon signed "petal present" in the handover book.', true, 'Yes. Leon\'s own signature is the last confirmation, so the swap came after it.'),
    option('c', 'At 10:40, when the display seal was pressed.', false, 'A seal shows the case was closed, not that the orchid inside was genuine.'),
  ], ['f4_book_entries', 'f4_gap_leon', 'f4_loupe_note'], 'Find the last confirmation of the genuine item. The swap must come after it.'),
  challenge('case04_obs_reflection', ALIBI, 'observation_vs_inference', 1, 'Which is something you actually observed in the instant photograph?', [
    option('a', 'An all-white orchid in the same pot, and a man reflected in the side glass.', true, 'Yes: both are visible in the picture. Who the man is and what he did are inferences.'),
    option('b', 'The curator swapped the orchid at 10:46.', false, 'The photograph shows the result of a swap, not the swap itself.'),
    option('c', 'The orchid was stolen by someone in the room.', false, 'That is an inference. The picture shows an orchid and a reflection.'),
  ], ['f4_instant_photo', 'f4_photo_reflection'], 'Separate what the picture shows from what you conclude from it.'),
  challenge('case04_contradiction_gate', ALIBI, 'contradiction', 2, 'Leon says the judges waited at the gate from ten and he stood with them. Ada says the judges arrived at five to eleven. What settles it?', [
    option('a', 'The gate sheet: the judges signed in at 10:55, so Leon could not have been waiting with them from ten.', true, 'Yes. A signed record settles which statement is wrong.'),
    option('b', 'Neither can be tested, so it is one word against another.', false, 'It can be tested: the gate sheet is a written record of the arrival.'),
    option('c', 'Leon, because he is the curator and sets the timetable.', false, 'Seniority is not evidence. The signed sheet is.'),
  ], ['f4_leon_account', 'f4_ada_account', 'f4_gate_log'], 'When two statements clash, find a record both must answer to.'),
  challenge('case04_access_press', ALIBI, 'access_vs_action', 2, 'Both Ada and Leon hold a seal-press key. Does that show who swapped the orchid?', [
    option('a', 'No. A key shows who could seal the case. Custody and presence show who did.', true, 'Right. Ada\'s custody was witnessed and ended at 09:50; Leon\'s is the one with the gap.'),
    option('b', 'Yes: the key holder who is most senior must have done it.', false, 'Seniority and access are not action.'),
    option('c', 'Yes, because the press was used at 10:40.', false, 'The register does not say which key was used, so it cannot name a person.'),
  ], ['f4_press_register', 'f4_ada_key', 'f4_gap_leon'], 'Access narrows the list. It never closes the case.'),
  challenge('case04_multi_leon', ALIBI, 'chain_of_evidence', 3, 'Which set of evidence fully supports naming Leon?', [
    option('a', 'The handover book signature, the 10:46 photograph with his reflection, and the gate sheet against his alibi.', true, 'Yes: he signed the orchid genuine, a photograph puts him with the substitute, and his alibi fails.'),
    option('b', 'The instant photograph alone.', false, 'One photograph has gaps: it needs the custody records and the alibi test.'),
    option('c', 'The seal press register alone.', false, 'It shows who could seal the case, not who swapped it.'),
  ], ['f4_book_entries', 'f4_photo_reflection', 'f4_gate_log'], 'A conclusion is strongest when several independent pieces point the same way and each closes another\'s gap.'),
];

const preset = (id, q, answer, unlock) => ({ id, q, answer, ...(unlock ? { unlock } : {}) });

const INTERROGATION = {
  ada: {
    presets: [
      preset('ada_inspect', 'What did you check on arrival?', 'The violet petal and the red seal, under my loupe, with the packer watching. Both were fine.'),
      preset('ada_handover', 'Who did you give it to?', 'Leon, at ten to ten. He signed that the petal was present.', { task: 'c4_talk_ada' }),
      preset('ada_where', 'Where were you from ten until eleven?', 'In the packing room with the packer until ten to eleven. Then I met the judges at the gate.', { task: 'c4_talk_ada' }),
    ],
    evidenceReactions: {
      handover_book: 'That is my hand and Leon\'s. Both entries are true.',
      inspection_loupe: 'My note, my loupe, 09:30. I stand by every word of it.',
      gate_log: 'Five to eleven. I wrote the time myself.',
    },
    withheld: ['f4_ada_leon_side_door'],
  },
  leon: {
    presets: [
      preset('leon_receipt', 'When did you take the orchid?', 'Ten to ten, from Dr. Fenwick. I checked the petal myself and signed the book.'),
      preset('leon_gate', 'Where were you from ten?', 'At the front gate with the judges, until they came in. I am a punctual man.', { task: 'c4_talk_leon' }),
      preset('leon_seal', 'Who sealed the plinth?', 'I did, with the press, before leaving the plinth. The volunteers saw the seal whole.', { task: 'c4_talk_leon' }),
    ],
    evidenceReactions: {
      handover_book: 'My signature, yes. I said so. The orchid was in order when I signed.',
      instant_photograph: 'A reflection is a reflection. Half the staff wear waistcoats.',
      turquoise_seal_press: 'Two keys, mine and Ada\'s. It proves nothing about who used it.',
    },
    contradictions: {
      gate_log: {
        line: 'You said you stood at the gate with the judges from ten, Mr. Marsh. The gate sheet shows they did not sign in until 10:55.',
        reply: 'They were due at ten. I may have waited somewhere nearer. The details of a busy morning blur.',
        factIds: ['f4_leon_account', 'f4_gate_log'],
        requires: ['c4_talk_leon', 'c4_talk_ada'],
      },
    },
    withheld: ['f4_photo_reflection'],
  },
  tess: {
    presets: [
      preset('tess_road', 'What happened on the road?', 'Nothing. Fifty minutes, no stops, just me and the flower. I take the coast road.'),
      preset('tess_photo', 'Why the photograph at 08:40?', 'Grower\'s rule. A photo of the sealed case at the door, before the handover.', { task: 'c4_talk_tess' }),
      preset('tess_key', 'Do you have any keys here?', 'None. I deliver, I sign, I go.', { task: 'c4_talk_tess' }),
    ],
    evidenceReactions: {
      intake_photo: 'That is my photograph. Real orchid, real seal, 08:40. I would stake my licence on it.',
      handover_book: 'My name on the first line. Quarter to nine, signed by Dr. Fenwick too.',
    },
    withheld: [],
  },
};

export const CASE_04 = {
  id: 'case04',
  number: 4,
  title: 'The Glasshouse Alibi',
  district: 'North Quay Glasshouse',
  difficulty: 'Advanced',
  setting: 'The North Quay Glasshouse conservatory and its packing room, on the morning of the orchid show.',
  tagline: 'A prize orchid is swapped for a look-alike. The chain of custody has one weak link.',
  culpritLabel: 'culprit',
  solutionSummary: 'Leon Marsh signed the genuine orchid at 09:50, swapped it for a look-alike in his unwitnessed stretch before the display seal, and was photographed in the glass at 10:46 while claiming to be at the gate.',
  reward: { unlock: 'achievement', label: 'Master Detective: campaign complete' },
  arrestEvidence: ['intake_photo', 'instant_photograph', 'handover_book', 'custody_chain', 'gate_log', 'inspection_loupe', 'white_orchid'],
  spoilerTerms: ['potting shed', 'seedling'],
  victim: { name: 'The Moonveil Orchid', job: 'Prize show orchid', image: photo('orchid_victim'), color: '#8e6bbf' },
  killerId: 'leon',
  weaponId: 'instant_photograph',
  killerTraits: ['press_access', 'unwitnessed_gap'],
  traits: {
    press_access: { icon: 'lock', label: 'Holds a seal-press key' },
    unwitnessed_gap: { icon: 'unknown', label: 'Alone with the orchid in an unwitnessed gap' },
  },
  chapters: [
    {
      n: 1, title: 'The Packing Room', image: 'assets/scenes/packing_room_scene.jpg',
      opening: [line('reyes', 'Chapter one, {player}: start where the orchid arrived. Courier, envelope, press, book.', { emote: 'go' })],
      ending: [
        line('brooks', 'Good start. The orchid was genuine at 08:40 and the press has two keyholders.', { mood: 'alt', cards: [['evidence', 'intake_photo'], ['trait', 'press_access']] }),
        line('reyes', 'Now the glasshouse itself, where the swap showed up.', { emote: 'go' }),
      ],
    },
    {
      n: 2, title: 'The Glasshouse', image: 'assets/scenes/conservatory_scene.jpg',
      opening: [
        line('rival', "{player}. An alibi is a promise about time. Let us see which promises hold.", { cards: [['evidence', 'gate_log']] }),
        line('reyes', 'Rowan again. Good. This one needs sharp eyes.', { emote: 'think' }),
      ],
      ending: [
        line('reyes', 'Case closed, {player}. A signature, a photograph and a gate sheet. Not one of them alone.', { emote: 'good' }),
        line('brooks', 'Leon Marsh will answer for it. Well done, Detective.', { mood: 'alt' }),
      ],
    },
  ],
  characters: CHARACTERS,
  suspects: SUSPECTS,
  evidence: EVIDENCE,
  story: STORY,
  tasks: [...CHAPTER_1_TASKS, ...CHAPTER_2_TASKS],
  wrongArrestLine: "That doesn't match the profile, Detective. Check who held a press key and who was alone in an unwitnessed gap. (-1 star)",
  arrestQuestion: 'Do you think {suspect} swapped the orchid?',
  kb: KB,
  challenges: CHALLENGES,
  interrogation: INTERROGATION,
  confession: [
    line('reyes', 'Leon Marsh, you are under arrest for substituting the Moonveil Orchid.', { emote: 'alert' }),
    line('leon', 'The conservatory is in debt. A collector offered more than a year of ticket sales for the real Moonveil.', { mood: 'alt' }),
    line('leon', 'I grew a look-alike seedling in my shed. After I signed for the orchid I swapped it behind the plinth, sealed the case and told everyone I was at the gate.', { mood: 'alt' }),
    line('leon', 'I forgot the glass. And I forgot that Ada writes down the time the judges walk in.', { mood: 'alt' }),
    line('judge', 'Leon Marsh, this court sentences you to *four years*. The Moonveil returns to its grower. Case closed.'),
    line('reyes', 'Good work, {player}. That is the whole campaign, and you read every clue.', { emote: 'good' }),
  ],
};
