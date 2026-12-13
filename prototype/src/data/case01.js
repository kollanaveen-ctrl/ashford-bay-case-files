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
  },
  eli: {
    name: 'Eli Brandt', job: 'Dockworker', age: 38, height: '1.88 m', weight: '92 kg', eyes: 'Brown', blood: 'O+',
    color: '#9a6b2f', side: 'right', traits: ['coffee', 'tattoo'], image: art('eli'), imageAlt: art('eli_guilty'),
    bio: 'Ex-navy crane operator. Tom owed him two thousand. Had his old anchor tattoo re-inked last week.',
  },
  sally: {
    name: 'Sally Quinn', job: 'Sailing instructor', age: 31, height: '1.72 m', weight: '64 kg', eyes: 'Blue', blood: 'B-',
    color: '#c99a1e', side: 'right', traits: ['tattoo'], image: art('sally'), imageAlt: art('sally_worried'),
    bio: 'Restores her old boat, the Janet, in Boat Shed 7 most evenings. Got her first tattoo, a compass, on Saturday.',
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
    journal: 'Restored the back of the note: "Boat Shed 7, midnight. Pay what you owe. - E." It points to Eli Brandt.',
    puzzle: { cols: 3, rows: 2, lines: ['Tom,', 'Pay what you owe.', 'Boat Shed 7, midnight.', 'Come alone.', '              - E.'] },
    dialogue: [
      line('reyes', "There. The back of the note reads: *'Tom, pay what you owe. Boat Shed 7, midnight. Come alone.'* Signed *E*.", { cards: [['evidence', 'note_restored']] }),
      line('player', 'Who signs their name with an E around here?'),
      line('reyes', 'Dockworker *Eli Brandt* signs every shift log that way. He just became a suspect.', { emote: 'alert', cards: [['suspect', 'eli']] }),
      line('byte', "Hi, I'm *Byte*, tech expert! I'll run that handwriting against the shift logs. You can pick me as a partner now.", { mood: 'alt' }),
    ],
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
    requires: ['c1_talk_nora', 'c1_lab_body', 'c2_talk_eli', 'c2_lab_glove', 'c2_talk_sally'],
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
    line('brooks', "Get some rest, {player}. Something tells me Ashford Bay isn't done with you."),
  ],
};

export const CASE_01 = {
  id: 'case01',
  number: 1,
  title: 'Hook, Line and Sinker',
  district: 'Harbour Docks',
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
        line('byte', "Byte here! The handwriting on that note matches *Eli Brandt*'s shift logs. No doubt about it.", { mood: 'alt', cards: [['suspect', 'eli']] }),
        line('reyes', "Then let's see what Boat Shed 7 is hiding.", { emote: 'go' }),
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
  confession: [
    line('reyes', 'Eli Brandt, you are under arrest for the murder of Tom Harlow!', { emote: 'alert' }),
    line('eli', 'He did show up... laughing. Said I would never see a cent.', { mood: 'alt' }),
    line('eli', "The *iron bar* was lying right there. I swung it. I didn't mean... Then I panicked and dragged him to Nora's workshop, took his cash box so it'd look like a robbery.", { mood: 'alt' }),
    line('judge', 'Eli Brandt, this court sentences you to *20 years* in prison. Case closed.'),
    line('reyes', 'Good work, {player}. Ashford Bay just got a little safer.', { emote: 'good' }),
  ],
};
