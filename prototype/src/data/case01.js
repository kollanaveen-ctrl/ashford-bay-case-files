// Case 1 of District 1 (Harbour Docks). All characters, places and story are original.
// Dialogue: text in *asterisks* is highlighted; {player} becomes the player's name.
// cards = clue pictures shown beside a line: [kind, id] with kind evidence | suspect | trait | scene | victim.
// emote = speech burst over the speaker: go ("Let's go!"), good ("Good job!"), alert ("!"), think ("?").
// mood: 'alt' = show the speaker's second expression (alert, proud, annoyed, guilty, worried...).
//
// The logic of the mystery (every clue is found in play, and only one suspect fits all of them):
//   weapon  iron bar (workshop scene, confirmed by the autopsy)
//   trait 1 black coffee on Tom's coat (autopsy)      -> Nora and Eli drink it, Sally drinks tea
//   trait 2 ink from a FRESH tattoo on the life ring  -> Eli (anchor re-inked last week) and Sally (new compass)
//   so only Eli has both. The body was moved (autopsy) from Boat Shed 7 (blood, drag marks) to the workshop.
import { TEAM } from './team.js';

const line = (speaker, text, extra = {}) => ({ speaker, text, ...extra });
const art = (file) => `assets/characters/${file}.jpg`;
const proof = (file) => `assets/evidence/${file}.jpg`;

const CHARACTERS = {
  ...TEAM,
  player: { name: 'You', color: '#16a085', side: 'left', role: 'Rookie detective' },
  judge: { name: 'Judge Okafor', color: '#4a4f57', side: 'right', role: 'Judge', image: art('judge') },
};

const SUSPECTS = {
  nora: {
    name: 'Nora Vance', job: 'Harbour workshop owner', age: 54, height: '1.66 m', weight: '68 kg', eyes: 'Green', blood: 'A+',
    color: '#b5532a', side: 'right', traits: ['coffee'], image: art('nora'), imageAlt: art('nora_annoyed'),
    bio: 'Runs the harbour workshop where Tom rented a bench. Sharp-tongued, calls everyone "sailor", never without a mug of black coffee.',
    ageRange: '50-55', occupation: 'Harbour workshop owner',
    background: 'Has run the same workshop on the North Quay docks for thirty years and rents benches to fishermen.',
    personality: 'Blunt, proud and impatient; hides worry behind sarcasm.',
    relation: 'Tom rented a bench in her workshop and kept his nets and cash box there.',
    motive: 'Tom was often late with his bench rent.',
    alibi: 'Says she was at home alone with a crossword and a black coffee at midnight.',
    speech: 'Short, salty sentences. Calls everyone "sailor". Dry humour.',
  },
  eli: {
    name: 'Eli Brandt', job: 'Dockworker', age: 38, height: '1.88 m', weight: '92 kg', eyes: 'Brown', blood: 'O+',
    color: '#9a6b2f', side: 'right', traits: ['coffee', 'tattoo'], image: art('eli'), imageAlt: art('eli_guilty'),
    bio: 'Ex-navy crane operator. Tom owed him two thousand. Had his old anchor tattoo re-inked last week.',
    ageRange: '35-40', occupation: 'Dockworker and crane operator',
    background: 'Left the navy six years ago and has worked the North Quay cranes ever since. Signs his shift logs with an E.',
    personality: 'Guarded and short-tempered; gets defensive when pushed.',
    relation: 'Lent Tom two thousand and wanted it back.',
    motive: 'Tom owed him two thousand and kept avoiding him.',
    alibi: 'Says he waited an hour at Boat Shed 7, Tom never showed, and he went home to bed.',
    speech: 'Gruff, clipped, a little sarcastic. Navy slang now and then.',
  },
  sally: {
    name: 'Sally Quinn', job: 'Sailing instructor', age: 31, height: '1.72 m', weight: '64 kg', eyes: 'Blue', blood: 'B-',
    color: '#c99a1e', side: 'right', traits: ['tattoo'], image: art('sally'), imageAlt: art('sally_worried'),
    bio: 'Restores her old boat, the Janet, in Boat Shed 7 most evenings. Got her first tattoo, a compass, on Saturday.',
    ageRange: '30-35', occupation: 'Sailing instructor',
    background: 'Teaches sailing at the North Quay marina and spends her evenings restoring her old boat in Boat Shed 7.',
    personality: 'Careful, polite and nervous around the police; avoids trouble.',
    relation: 'Barely knew Tom; her boat sits in the shed where he died.',
    motive: 'None known.',
    alibi: 'Says she worked on the Janet until about midnight, heard two men shouting, and left.',
    speech: 'Precise, formal sentences. No slang.',
  },
};

const EVIDENCE = {
  torn_note: {
    name: 'Threatening note', image: proof('torn_note'),
    about: '"Same tide, same lies. But someone always pays." Pinned to the workshop wall. The back is torn up and covered in writing.',
  },
  iron_bar: { name: 'Iron bar', image: proof('iron_bar'), about: 'Bloody at one end. A strange wave symbol is scratched into the metal.' },
  victim_body: { name: "Tom's body", image: proof('victim_body'), about: 'Tom Harlow, fishmonger. Found on the workshop floor at dawn. His cash box is missing.' },
  note_restored: {
    name: 'Restored note', image: proof('torn_note'), restored: true,
    about: '"Tom, pay what you owe. Boat Shed 7, midnight. Come alone. - E."',
  },
  life_ring: { name: 'Bloody life ring', image: proof('life_ring'), about: "Tom's blood, and smudged ink from a fresh tattoo where it was gripped." },
  janet: { name: "Sally's boat, the Janet", image: proof('janet'), about: 'On its stand a few steps from where Tom was killed.' },
};

const CHAPTER_1_TASKS = [
  {
    id: 'c1_scene_market', chapter: 1, type: 'scene', sceneId: 'harbour_workshop',
    label: 'Investigate the Harbour Workshop', requires: [], cost: {},
    effects: { evidence: ['torn_note', 'iron_bar', 'victim_body'] },
    journal: 'Searched the Harbour Workshop: Tom\'s body, a bloody iron bar, and a threatening note with a torn-up back.',
    afterScene: [
      line('reyes', 'Good eye, {player}! A bloody *iron bar*, and a note on the wall: *"Same tide, same lies. But someone always pays."*', { emote: 'good', cards: [['evidence', 'torn_note'], ['evidence', 'iron_bar']] }),
      line('reyes', "Someone tore the back of it to shreds. Let's piece it together, send Tom to *Dr. Lind*, and talk to whoever found him."),
    ],
  },
  {
    id: 'c1_talk_nora', chapter: 1, type: 'talk', label: 'Talk to Nora Vance, who found the body',
    requires: ['c1_scene_market'], cost: {}, effects: { suspects: ['nora'] },
    journal: 'Nora Vance found the body at six. Tom rented a bench in her workshop. She drinks black coffee.',
    dialogue: [
      line('reyes', 'Ms. Vance? Detective Reyes, and this is Officer {player}. You found *Tom Harlow* this morning?', { cards: [['suspect', 'nora']] }),
      line('nora', 'Aye, sailor. Rolled up my shutter at six, and there he was by the workbench. Cold as the catch.'),
      line('player', 'What was Tom doing in your workshop?'),
      line('nora', 'Rented a bench off me. Kept his nets and his *cash box* here. Owed money to half the docks, mind. Gambling.'),
      line('reyes', 'And where were you last night around midnight?'),
      line('nora', 'Home, with a crossword and my *black coffee*. No sugar. Like my mood today. Try the *boat sheds*, detective, not my door.', { mood: 'alt' }),
      line('reyes', "Thank you, Ms. Vance. Don't leave town.", { emote: 'think' }),
    ],
  },
  {
    id: 'c1_puzzle_note', chapter: 1, type: 'puzzle', label: 'Piece together the back of the note',
    requires: ['c1_scene_market'], cost: { stars: 1 },
    effects: { evidence: ['note_restored'], suspects: ['eli'] },
    journal: 'Restored the back of the note: "Boat Shed 7, midnight. Pay what you owe. - E." Eli Brandt signs with an E: a lead, not proof.',
    puzzle: { cols: 3, rows: 2, lines: ['Tom,', 'Pay what you owe.', 'Boat Shed 7, midnight.', 'Come alone.', '              - E.'] },
    dialogue: [
      line('reyes', "There. The back of the note reads: *'Tom, pay what you owe. Boat Shed 7, midnight. Come alone.'* Signed *E*.", { cards: [['evidence', 'note_restored']] }),
      line('player', 'Who signs their name with an E around here?'),
      line('reyes', 'Dockworker *Eli Brandt* signs every shift log that way. That makes him a *suspect*, not a culprit.', { emote: 'alert', cards: [['suspect', 'eli']] }),
      line('rival', "Rowan Vale, independent investigator. I heard North Quay had a new officer. An initial is a *lead*, Officer {player}. Let's see if you know the difference.", { emote: 'think' }),
      line('byte', "Hi, I'm *Byte*, tech expert! I'll run that handwriting against the shift logs. You can pick me as a partner now.", { mood: 'alt' }),
    ],
  },
  {
    id: 'c1_deduction_note', chapter: 1, type: 'deduction', label: "Answer Rowan Vale's challenge",
    requires: ['c1_puzzle_note'], cost: {}, effects: {}, required: 1,
    journal: 'Rowan Vale tested my reasoning about the note: an initial makes Eli a suspect, but suspicion is not proof.',
  },
  {
    id: 'c1_lab_body', chapter: 1, type: 'lab', expert: 'lind', evidenceId: 'victim_body', label: "Send Tom's body for autopsy",
    requires: ['c1_scene_market'], cost: { stars: 1 }, effects: { weapon: 'iron_bar', traits: ['coffee'] },
    journal: 'Autopsy: one blow from the iron bar, and Tom was moved after he died. The killer spilled black coffee on him.',
    dialogue: [
      line('lind', 'Poor Tom. One blow to the back of the head, from something long, straight and metal. It matches the *iron bar*.', { cards: [['evidence', 'iron_bar']] }),
      line('lind', "Two more things. Fresh *black coffee* across his coat: not his, his stomach was empty. And the bruising says he died somewhere else, then was *moved*.", { mood: 'alt' }),
      line('reyes', 'So the killer spilled their coffee in the struggle, then dragged Tom to the workshop. Our killer drinks *black coffee*!', { emote: 'alert', cards: [['trait', 'coffee']] }),
    ],
  },
];

const CHAPTER_2_TASKS = [
  {
    id: 'c2_scene_warehouse', chapter: 2, type: 'scene', sceneId: 'boat_shed',
    label: 'Investigate Boat Shed 7', requires: ['c1_puzzle_note'], cost: {},
    effects: { evidence: ['life_ring', 'janet'] },
    journal: "Searched Boat Shed 7: blood, drag marks and a bloody life ring. This is where Tom died. Sally Quinn's boat, the Janet, is here.",
    afterScene: [
      line('reyes', 'Blood on the boards, drag marks to the door, and a *bloody life ring*. This is where Tom died.', { emote: 'alert', cards: [['evidence', 'life_ring']] }),
      line('reyes', 'And this boat, the *Janet*, belongs to *Sally Quinn*. Ring to *Dr. Anand*, then we talk to Eli and Sally.', { cards: [['evidence', 'janet']] }),
    ],
  },
  {
    id: 'c2_talk_eli', chapter: 2, type: 'talk', label: 'Question Eli Brandt about the note',
    requires: ['c1_puzzle_note'], cost: { stars: 1 }, effects: {},
    journal: 'Eli admits writing the note but says Tom never showed. He drinks black coffee, and his anchor tattoo was re-inked last week.',
    dialogue: [
      line('reyes', "Eli Brandt. You wrote this note to *Tom Harlow*, didn't you?", { cards: [['suspect', 'eli'], ['evidence', 'note_restored']] }),
      line('eli', "...Yeah, I wrote it. Tom owed me two grand. I wanted my money, that's all."),
      line('player', 'Did you meet him at Boat Shed 7?'),
      line('eli', 'Waited an hour. He never showed. Went home, had a *black coffee*, went to bed.'),
      line('reyes', 'That anchor on your arm looks red and raw, Mr. Brandt. *New ink?*', { emote: 'think' }),
      line('eli', "Had my old navy anchor *touched up last week*. Half this harbour has ink, detective. Doesn't make me a killer."),
    ],
  },
  {
    id: 'c2_lab_glove', chapter: 2, type: 'lab', expert: 'anand', evidenceId: 'life_ring', label: 'Analyse the bloody life ring',
    requires: ['c2_scene_warehouse'], cost: { stars: 1 }, effects: { traits: ['tattoo'] },
    journal: 'Lab: the life ring has Tom\'s blood and ink from a fresh tattoo. The killer has a fresh tattoo.',
    dialogue: [
      line('anand', "The blood on this *life ring* is Tom's. Someone gripped it to drag him across the floor.", { cards: [['evidence', 'life_ring']] }),
      line('anand', 'Where they gripped it: smudged *tattoo ink* and healing balm. Ink only rubs off like that from a tattoo done in the last week or two.', { mood: 'alt' }),
      line('reyes', 'So our killer has a *fresh tattoo*. That narrows it down nicely.', { emote: 'alert', cards: [['trait', 'tattoo']] }),
    ],
  },
  {
    id: 'c2_talk_sally', chapter: 2, type: 'talk', label: "Ask Sally Quinn about her boat, the 'Janet'",
    requires: ['c2_scene_warehouse'], cost: { stars: 1 }, effects: { suspects: ['sally'] },
    journal: 'Sally heard two men shouting at midnight, one like Eli. She only drinks tea, but has a fresh compass tattoo.',
    dialogue: [
      line('reyes', 'Ms. Quinn, your boat the *Janet* sits right where Tom was killed. Care to explain?', { cards: [['suspect', 'sally'], ['evidence', 'janet']] }),
      line('sally', 'I restore her in Boat Shed 7 most evenings. That is no crime.'),
      line('player', 'Were you there last night?'),
      line('sally', 'Until about midnight. I heard *two men shouting* by the slipway. One sounded like Eli Brandt. I left. I did not want trouble.', { mood: 'alt' }),
      line('reyes', 'Coffee, to calm the nerves?'),
      line('sally', "Never touch it. Herbal *tea* only. And yes, that's a new *compass tattoo*. My first. Got it on Saturday."),
    ],
  },
  {
    id: 'c2_arrest', chapter: 2, type: 'arrest', label: 'Arrest the killer',
    requires: ['c1_talk_nora', 'c1_lab_body', 'c1_deduction_note', 'c2_talk_eli', 'c2_lab_glove', 'c2_talk_sally'],
    cost: {}, effects: {},
    journal: 'Arrested Eli Brandt for the murder of Tom Harlow.',
    dialogue: [
      line('reyes', 'Black coffee and a fresh tattoo. Nora has the coffee. Sally has the tattoo. Only one of them has *both*.', { emote: 'think' }),
      line('brooks', 'Then bring them in, {player}. Pick the killer from the lineup.'),
    ],
  },
];

const STORY = {
  intro: [
    line('brooks', "Welcome aboard, Officer {player}. I'm Captain *Helen Brooks*. You picked a bad night to start."),
    line('brooks', 'Fishmonger *Tom Harlow* was found dead at dawn on the floor of a *harbour workshop*. One blow to the head. His cash box is gone.', { cards: [['scene', 'harbour_workshop'], ['victim', 'victim']] }),
    line('brooks', 'The docks are keeping their mouths shut. Detective *Marco Reyes* will be your partner. Learn fast.'),
    line('reyes', "Don't worry, rookie, I don't bite. Only my puns do. Let's search that workshop for *clues*!", { emote: 'go' }),
  ],
  epilogue: [
    line('reyes', 'Rookie... look at this. Someone scratched a symbol into the *iron bar*: a wave inside a circle.', { emote: 'alert', cards: [['evidence', 'iron_bar']] }),
    line('brooks', 'That mark again. It has turned up at three crimes on these docks this year.'),
    line('reyes', 'Eli grabbed that bar off the shed floor. Somebody else put that mark on it. Tom owed money to someone far worse than Eli.'),
    line('reyes', 'Someone the docks only whisper about. *The Tidecaller*.', { mood: 'alt' }),
    line('brooks', "Get some rest, {player}. Something tells me North Quay isn't done with you."),
  ],
};

// ---- AI layer: knowledge base (RAG facts), Rowan's deduction challenges and suspect interrogation profiles. ----
// The model only ever sees facts the player has unlocked; spoiler facts are never sent before the case is solved.
const ALL = ['rival', 'reyes', 'nora', 'eli', 'sally'];
const POLICE = ['rival', 'reyes'];
const fact = (id, characterIds, source, unlock, tags, observation, spoiler = false) => ({
  id, caseId: 'case01', characterIds, source, unlock, tags, observation, spoiler,
});
const afterTask = (task) => ({ task });

const KB = [
  fact('c1_body_workshop', ALL, 'victim_body', afterTask('c1_scene_market'), ['body', 'workshop', 'dawn', 'cash', 'box', 'robbery'],
    'Tom Harlow was found dead on the harbour workshop floor at dawn, and his cash box is missing.'),
  fact('c1_iron_bar_found', POLICE, 'iron_bar', afterTask('c1_scene_market'), ['iron', 'bar', 'weapon', 'blood', 'symbol', 'wave'],
    'A bloody iron bar lay in the workshop, with a wave symbol scratched into the metal.'),
  fact('c1_note_front', ALL, 'torn_note', afterTask('c1_scene_market'), ['note', 'threat', 'wall', 'tide', 'lies'],
    'A note pinned to the workshop wall reads "Same tide, same lies. But someone always pays."'),
  fact('c1_note_signed_e', [...POLICE, 'eli'], 'note_restored', afterTask('c1_puzzle_note'), ['note', 'initial', 'signature', 'signed', 'handwriting', 'e', 'letter'],
    'The restored back of the note is signed only with the initial E.'),
  fact('c1_note_meeting', [...POLICE, 'eli'], 'note_restored', afterTask('c1_puzzle_note'), ['note', 'meeting', 'boat', 'shed', 'midnight', 'owe', 'money', 'letter'],
    'The note tells Tom to pay what he owes and come alone to Boat Shed 7 at midnight.'),
  fact('c1_eli_signs_e', [...POLICE, 'eli'], 'c1_puzzle_note', afterTask('c1_puzzle_note'), ['eli', 'initial', 'signature', 'shift', 'logs', 'handwriting', 'e'],
    'Dockworker Eli Brandt signs his shift logs with an E. Other people could also sign with an E.'),
  fact('c1_nora_found_body', [...POLICE, 'nora'], 'c1_talk_nora', afterTask('c1_talk_nora'), ['nora', 'found', 'body', 'six', 'shutter', 'morning'],
    'Nora Vance found the body at six in the morning when she rolled up her workshop shutter.'),
  fact('c1_nora_alibi', [...POLICE, 'nora'], 'c1_talk_nora', afterTask('c1_talk_nora'), ['nora', 'alibi', 'home', 'midnight', 'crossword', 'coffee'],
    'Nora says she was at home alone at midnight with a crossword and a black coffee. Nobody confirms it.'),
  fact('c1_tom_debts', ALL, 'c1_talk_nora', afterTask('c1_talk_nora'), ['tom', 'debt', 'owed', 'money', 'gambling', 'bench', 'rent'],
    'Tom rented a bench in the workshop and owed money to many people on the docks because of gambling.'),
  fact('c1_autopsy_weapon', POLICE, 'victim_body', afterTask('c1_lab_body'), ['autopsy', 'blow', 'head', 'weapon', 'iron', 'bar'],
    'The autopsy found one blow to the back of the head that matches the iron bar.'),
  fact('c1_autopsy_coffee', POLICE, 'victim_body', afterTask('c1_lab_body'), ['coffee', 'black', 'coat', 'spill', 'killer', 'trait'],
    'Fresh black coffee was spilled on Tom\'s coat, and it was not his: his stomach was empty.'),
  fact('c1_body_moved', POLICE, 'victim_body', afterTask('c1_lab_body'), ['moved', 'body', 'bruising', 'died', 'elsewhere', 'scene'],
    'Bruising shows Tom died somewhere else and was moved to the workshop afterwards.'),
  fact('c2_shed_blood', POLICE, 'life_ring', afterTask('c2_scene_warehouse'), ['boat', 'shed', 'blood', 'drag', 'marks', 'scene', 'died'],
    'Boat Shed 7 has blood on the boards and drag marks to the door: this is where Tom died.'),
  fact('c2_janet_in_shed', [...POLICE, 'sally'], 'janet', afterTask('c2_scene_warehouse'), ['janet', 'boat', 'sally', 'shed'],
    'Sally Quinn\'s boat, the Janet, sits on its stand a few steps from where Tom died.'),
  fact('c2_eli_wrote_note', [...POLICE, 'eli'], 'c2_talk_eli', afterTask('c2_talk_eli'), ['eli', 'wrote', 'note', 'waited', 'never', 'showed', 'alibi'],
    'Eli admits he wrote the note, but says he waited an hour at Boat Shed 7 and Tom never showed.'),
  fact('c2_eli_coffee_tattoo', [...POLICE, 'eli'], 'c2_talk_eli', afterTask('c2_talk_eli'), ['eli', 'coffee', 'tattoo', 'anchor', 'ink', 'fresh'],
    'Eli drinks black coffee, and his anchor tattoo was re-inked last week.'),
  fact('c2_ring_ink', POLICE, 'life_ring', afterTask('c2_lab_glove'), ['life', 'ring', 'ink', 'tattoo', 'fresh', 'blood', 'grip'],
    'The life ring carries Tom\'s blood and smudged ink from a tattoo done in the last week or two.'),
  fact('c2_sally_shouting', [...POLICE, 'sally'], 'c2_talk_sally', afterTask('c2_talk_sally'), ['sally', 'shouting', 'midnight', 'men', 'slipway', 'eli'],
    'Sally says she heard two men shouting by the slipway around midnight, one sounding like Eli.'),
  fact('c2_sally_tea_tattoo', [...POLICE, 'sally'], 'c2_talk_sally', afterTask('c2_talk_sally'), ['sally', 'tea', 'coffee', 'tattoo', 'compass', 'saturday'],
    'Sally only drinks herbal tea, and she got her first tattoo, a compass, on Saturday.'),
  fact('c1_solution', [...POLICE, 'eli'], 'c2_arrest', afterTask('c2_arrest'), ['solution', 'killer', 'eli', 'confession'],
    'Eli Brandt struck Tom with the iron bar at Boat Shed 7 when Tom laughed at his debt.', true),
  fact('c1_confession_move', [...POLICE, 'eli'], 'c2_arrest', afterTask('c2_arrest'), ['moved', 'cash', 'box', 'robbery', 'confession'],
    'Eli dragged Tom to the workshop and took the cash box so it would look like a robbery.', true),
  fact('c1_tidecaller', POLICE, 'iron_bar', afterTask('c2_arrest'), ['symbol', 'wave', 'tidecaller'],
    'The wave symbol on the bar has appeared at three crimes this year and is linked to the Tidecaller.', true),
];

const option = (id, text, correct, why) => ({ id, text, correct, why });
const challenge = (id, skillTag, level, prompt, options, sourceIds, explanation) => ({
  id, caseId: 'case01', taskId: 'c1_deduction_note', skillTag, level, prompt, options, sourceIds, requiresFacts: sourceIds, explanation,
});

const CHALLENGES = [
  challenge('case01_note_inference', 'observation_vs_inference', 2, 'The letter is signed E. Does that prove who wrote it?', [
    option('a', 'The initial proves that Eli wrote the letter.', false, 'An initial is shared by many names. It matches Eli, but a match is not proof.'),
    option('b', 'The initial suggests a lead, but further evidence is required.', true, 'Right: the E makes Eli worth questioning, and only more evidence can confirm or clear him.'),
    option('c', 'The letter proves that Tom attended the meeting.', false, 'The letter only asks for a meeting. It cannot show that the meeting happened.'),
  ], ['c1_note_signed_e', 'c1_eli_signs_e'], 'The signature is an observation. "Eli wrote it" is an inference that still needs support, such as a confession or matching handwriting.'),
  challenge('case01_note_observation_l1', 'observation_vs_inference', 1, 'Which of these is something you actually observed on the note?', [
    option('a', 'The note is signed with the initial E.', true, 'Yes: you can see the E on the paper. Everything else is a guess built on top of it.'),
    option('b', 'Eli Brandt wrote the note.', false, 'That is an inference. The paper shows an E, not a name.'),
    option('c', 'Tom went to Boat Shed 7 at midnight.', false, 'The note asks him to go. Nothing on it shows that he went.'),
  ], ['c1_note_signed_e', 'c1_note_meeting'], 'Start from what is on the paper. Observations are the solid ground; inferences must be tested against more evidence.'),
  challenge('case01_note_correlation', 'correlation', 2, 'Eli signs his shift logs with an E, and the note is signed E. What does that match show?', [
    option('a', 'Eli is a reasonable suspect to question.', true, 'Yes: the match is a reason to question Eli, not a reason to charge him.'),
    option('b', 'The match proves Eli met Tom that night.', false, 'A matching letter says nothing about where anyone was at midnight.'),
    option('c', 'No one else on the docks could sign with an E.', false, 'Plenty of names start with E. The match narrows the field; it does not close it.'),
  ], ['c1_eli_signs_e', 'c1_note_signed_e'], 'Two things matching is a correlation. It points you to a suspect, and then you need independent evidence.'),
  challenge('case01_note_chain_l3', 'chain_of_evidence', 3, 'The note sets a midnight meeting at Boat Shed 7. What must you establish before it counts against anyone?', [
    option('a', 'Whether something happened at Boat Shed 7 that night, and who was there.', true, 'Exactly: the note only matters if the shed links to the crime and to a person.'),
    option('b', 'Nothing more: an invitation to meet proves the meeting happened.', false, 'An invitation can be ignored. You need evidence that the meeting took place.'),
    option('c', 'Only the handwriting: if it matches, the case is closed.', false, 'Handwriting could show who wrote the note, not who harmed Tom.'),
  ], ['c1_note_meeting', 'c1_note_signed_e'], 'A chain of evidence needs every link: who wrote the note, whether the meeting happened, and what happened there.'),
];

const preset = (id, q, answer, unlock) => ({ id, q, answer, ...(unlock ? { unlock } : {}) });

const INTERROGATION = {
  nora: {
    presets: [
      preset('nora_found', 'How did you find Tom?', 'Rolled up my shutter at six, sailor, and there he was by the workbench. Cold as the catch.'),
      preset('nora_alibi', 'Where were you at midnight?', 'Home. Crossword, black coffee, no company. Try the boat sheds, not my door.', { task: 'c1_talk_nora' }),
      preset('nora_tom', 'What was Tom like?', 'Paid his bench rent late and his gambling debts later. Half the docks wanted a word with him.', { task: 'c1_talk_nora' }),
      preset('nora_note', 'Did you see the note on your wall?', 'Never noticed it till your lot pointed. Anyone can walk in when my shutter is up.'),
    ],
    evidenceReactions: {
      torn_note: 'Not my handwriting, sailor. I write my invoices in capitals.',
      iron_bar: 'Could be off any bench in the harbour. I keep my tools on the wall where they belong.',
      note_restored: 'Signed E? Then go and bother whoever signs with an E.',
      life_ring: 'Boat Shed 7 kit. Not mine. I have not set foot in that shed in years.',
    },
    withheld: [],
  },
  eli: {
    presets: [
      preset('eli_debt', 'Did Tom owe you money?', 'Two grand. He kept dodging me. Wanting your money back is not a crime.'),
      preset('eli_note', 'Did you write the note?', 'Yeah, I wrote it. I wanted my money, that is all.', { task: 'c2_talk_eli' }),
      preset('eli_alibi', 'What happened at Boat Shed 7?', 'Waited an hour. He never showed. Went home, had a black coffee, went to bed.', { task: 'c2_talk_eli' }),
      preset('eli_tattoo', 'Is that tattoo new?', 'Old navy anchor, touched up last week. Half this harbour has ink.', { task: 'c2_talk_eli' }),
    ],
    evidenceReactions: {
      note_restored: 'So I sign with an E. So do plenty of people. A letter is not a crime.',
      iron_bar: 'Never seen it. Lots of scrap lying around these docks.',
      life_ring: 'What about it? There are life rings in every shed on the quay.',
      janet: 'Sally\'s boat. She is in that shed every night. Ask her.',
    },
    contradictions: {
      life_ring: {
        line: 'You say Tom never showed at Boat Shed 7, yet his blood is all over that shed and this ring. He was there, Mr. Brandt.',
        reply: 'I... I told you, I waited and left. If he came later, that is not on me.',
        factIds: ['c2_eli_wrote_note', 'c2_shed_blood'],
        requires: ['c2_talk_eli', 'c2_scene_warehouse'],
      },
    },
    withheld: [],
  },
  sally: {
    presets: [
      preset('sally_shed', 'Why is your boat in Boat Shed 7?', 'I restore the Janet there most evenings. That is no crime.'),
      preset('sally_night', 'What did you hear that night?', 'Two men shouting by the slipway around midnight. One sounded like Eli Brandt. I left.', { task: 'c2_talk_sally' }),
      preset('sally_tattoo', 'Tell me about your tattoo.', 'A compass. My first. I got it on Saturday. And I only drink herbal tea, before you ask.', { task: 'c2_talk_sally' }),
    ],
    evidenceReactions: {
      life_ring: 'That ring hangs by the door. I never touched it, I promise you.',
      janet: 'She is my boat, and she is all I care about in that shed.',
      iron_bar: 'I use proper tools on the Janet. Not scrap like that.',
      note_restored: 'I sign my name Sally. In full.',
    },
    withheld: [],
  },
};

export const CASE_01 = {
  id: 'case01',
  number: 1,
  title: 'Hook, Line and Sinker',
  district: 'Harbour Docks',
  difficulty: 'Beginner',
  setting: 'The North Quay harbour docks, overnight and at dawn.',
  tagline: 'A fishmonger is dead, a note is signed E, and the docks are keeping quiet.',
  culpritLabel: 'killer',
  solutionSummary: 'Eli Brandt met Tom at Boat Shed 7, struck him with the iron bar, then dragged him to the workshop and took the cash box to fake a robbery.',
  reward: { unlock: 'achievement', label: 'Badge: Harbour Rookie' },
  arrestEvidence: ['iron_bar', 'life_ring'],
  spoilerTerms: ['Tidecaller'],
  victim: { name: 'Tom Harlow', job: 'Fishmonger', image: art('tom'), color: '#5f6a72' },
  killerId: 'eli',
  weaponId: 'iron_bar',
  killerTraits: ['coffee', 'tattoo'],
  traits: {
    coffee: { icon: 'coffee', label: 'Drinks black coffee' },
    tattoo: { icon: 'anchor', label: 'Has a fresh tattoo' },
  },
  chapters: [
    {
      n: 1, title: 'Catch of the Day', image: 'assets/scenes/workshop_scene.jpg',
      opening: [line('reyes', 'Chapter one, rookie: find out who Tom was meeting, and what killed him.', { emote: 'go' })],
      ending: [
        line('brooks', 'Good start, {player}. A note signed *E*, a body that was moved, and a killer who drinks *black coffee*.', { mood: 'alt', cards: [['evidence', 'iron_bar'], ['trait', 'coffee']] }),
        line('reyes', "Next stop: *Boat Shed 7*. If Tom died somewhere else, my money's on there.", { emote: 'go' }),
      ],
    },
    {
      n: 2, title: 'Low Tide', image: 'assets/scenes/boatshed_scene.jpg',
      opening: [
        line('byte', "Byte here! The handwriting on that note looks a lot like *Eli Brandt*'s shift logs. A strong lead, but handwriting alone won't hold up.", { mood: 'alt', cards: [['suspect', 'eli']] }),
        line('reyes', "Then let's find out what really happened at Boat Shed 7.", { emote: 'go' }),
      ],
      ending: [
        line('reyes', 'Case closed, {player}! Not bad for your first week on the docks.', { emote: 'good' }),
        line('brooks', 'Eli Brandt will answer for what he did. Well done, Officer. But one thing still bothers me...', { mood: 'alt' }),
      ],
    },
  ],
  characters: CHARACTERS,
  suspects: SUSPECTS,
  evidence: EVIDENCE,
  story: STORY,
  tasks: [...CHAPTER_1_TASKS, ...CHAPTER_2_TASKS],
  wrongArrestLine: "That doesn't add up, rookie. They don't match the killer profile. (-1 star)",
  arrestQuestion: 'Do you think {suspect} is the killer?',
  kb: KB,
  challenges: CHALLENGES,
  interrogation: INTERROGATION,
  confession: [
    line('reyes', 'Eli Brandt, you are under arrest for the murder of Tom Harlow!', { emote: 'alert' }),
    line('eli', 'He did show up... laughing. Said I would never see a cent.', { mood: 'alt' }),
    line('eli', "The *iron bar* was lying right there. I swung it. I didn't mean... Then I panicked and dragged him to Nora's workshop, took his cash box so it'd look like a robbery.", { mood: 'alt' }),
    line('judge', 'Eli Brandt, this court sentences you to *20 years* in prison. Case closed.'),
    line('reyes', 'Good work, {player}. North Quay just got a little safer.', { emote: 'good' }),
  ],
};
