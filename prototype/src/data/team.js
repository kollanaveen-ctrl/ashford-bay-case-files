// The North Quay Harbour Division team (original characters) and the player's look options.
// Team members double as crime-scene partners: a partner gives you hints during a search.
// unlockTask = the case step where you meet them (null = available from the start).

const art = (file) => `assets/characters/${file}.jpg`;

// image = usual face; imageAlt = second expression, shown on lines marked mood: 'alt' (or emote 'alert').
export const TEAM = {
  reyes: {
    name: 'Det. Marco Reyes', role: 'Your partner', color: '#b07a3c', side: 'left',
    image: art('reyes'), imageAlt: art('reyes_alert'),
    hints: 3, unlockTask: null,
    bio: 'Twenty years with the North Quay Harbour Division, a bad pun for every occasion, and a nose for lies. He will show you the ropes.',
  },
  lind: {
    name: 'Dr. Oskar Lind', role: 'Coroner', color: '#3f8f88', side: 'right',
    image: art('lind'), imageAlt: art('lind_explain'),
    hints: 4, unlockTask: 'c1_lab_body',
    bio: 'Calm, gloomy and precise. Reads a body like a book, then goes home to play the cello.',
  },
  byte: {
    name: '"Byte" Tanaka', role: 'Tech expert', color: '#1aa39a', side: 'right',
    image: art('byte'), imageAlt: art('byte_excited'),
    hints: 4, unlockTask: 'c1_puzzle_note',
    bio: 'Phones, cameras, handwriting, codes. If it can be traced, Byte will trace it before the energy drink goes flat.',
  },
  anand: {
    name: 'Dr. Priya Anand', role: 'Lab expert', color: '#8c3b4f', side: 'right',
    image: art('anand'), imageAlt: art('anand_alert'),
    hints: 5, unlockTask: 'c2_lab_glove',
    bio: 'Brilliant, sarcastic, and never wrong about a sample. Her lab gecko is called Exhibit A.',
  },
  brooks: {
    name: 'Captain Helen Brooks', role: 'Chief of police', color: '#2c4a6e', side: 'right',
    image: art('brooks'), imageAlt: art('brooks_proud'),
    hints: null, unlockTask: null,
    bio: 'Ex-navy, strict but fair. She runs the North Quay Harbour Division like a ship, and she expects results.',
  },
  // Recurring AI rival (they/them). Not a search partner (hints: null). Lines come from the AI layer (src/ai).
  rival: {
    name: 'Rowan Vale', role: 'Rival investigator', color: '#5b3f8c', side: 'right',
    image: art('rowan'), imageAlt: art('rowan_sceptical'),
    hints: null, unlockTask: null,
    bio: 'An independent investigator who turns up wherever North Quay has a mystery. They never accept a guess as an answer, and they will test yours.',
  },
};

/**
 * Looks the player can choose (painted portraits) and badge colours.
 * hidden: retired looks from older saves; they map onto a current portrait so no save is ever lost.
 */
export const AVATARS = [
  { id: 'detective_m', image: art('det_m'), label: 'Detective' },
  { id: 'detective_w', image: art('det_w'), label: 'Detective' },
  { id: 'officer_m', image: art('off_m'), label: 'Officer' },
  { id: 'officer_w', image: art('off_w'), label: 'Officer' },
  { id: 'agent_m', image: art('det_m'), label: 'Detective', hidden: true },
  { id: 'agent_w', image: art('det_w'), label: 'Detective', hidden: true },
  { id: 'forensic', image: art('off_w'), label: 'Officer', hidden: true },
  { id: 'sailor', image: art('off_m'), label: 'Officer', hidden: true },
];

export const BADGE_COLORS = ['#16a085', '#2980b9', '#8e44ad', '#c0392b', '#d35400', '#2c3e50'];
export const VISIBLE_AVATARS = AVATARS.filter((a) => !a.hidden);

export const DEFAULT_AVATAR = AVATARS[0].id;
