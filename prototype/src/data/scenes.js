// Crime scenes are painted pictures made for this game (1280x720). Each findable object is a clickable area
// inside the picture: areas = one or more [x, y, width, height] rectangles in image pixels (e.g. two life rings).
// Clicking anywhere else in the picture is a wrong tap.
// To add a scene: put a 1280x720 picture in assets/scenes/, open the game with ?hotspots in the URL,
// click objects to read their coordinates, and list them below. If you swap the picture, re-map every area.
// A scene made from someone else's photo or art needs a `credit` (see assets/CREDITS.md); the game's own art has none.

const o = (id, name, ...areas) => ({ id, name, areas });

const HARBOUR_WORKSHOP = {
  id: 'harbour_workshop',
  name: 'Harbour Workshop',
  image: 'assets/scenes/workshop_scene.jpg',
  width: 1280,
  height: 720,
  energyCost: 20,
  findCount: 8,
  starThresholds: [4000, 9000, 15000, 22000, 30000],
  objects: [
    o('torn_note', 'Paper note', [10, 56, 88, 126]),
    o('iron_bar', 'Iron bar', [552, 514, 100, 50], [640, 550, 112, 58]), // lies diagonally: two boxes hug it
    o('tire', 'Spare tire', [652, 50, 104, 142]),
    o('board', 'White board', [374, 48, 126, 164]),
    o('pink_tub', 'Pink tub', [28, 258, 188, 72]),
    o('mirror', 'Round mirror', [96, 140, 98, 108]),
    o('exhaust', 'Exhaust pipe', [120, 490, 218, 92]),
    o('brake_disc', 'Brake disc', [250, 550, 112, 76]),
    o('tail_light', 'Tail light', [334, 512, 80, 50]),
    o('blue_basket', 'Blue basket', [541, 160, 77, 48]),
    o('camera', 'Security camera', [716, 8, 58, 42]),
    o('plate', 'Number plate', [218, 268, 94, 46]),
    o('orange_rag', 'Orange rag', [300, 163, 52, 107]),
    o('red_bag', 'Red bag', [735, 120, 82, 144]),
    o('picture', 'Framed picture', [126, 18, 104, 118]),
    o('calendar', 'Calendar', [273, 42, 90, 122]),
    o('chair', 'Wooden chair', [8, 314, 234, 376]),
    o('green_bucket', 'Green bucket', [1053, 402, 111, 112]),
    o('sack', 'Printed sack', [1158, 306, 122, 196]),
    o('water_bottle', 'Water bottle', [551, 223, 29, 72]),
    o('newspaper', 'Newspaper', [314, 563, 240, 140]),
    o('yellow_bucket', 'Yellow bucket', [541, 310, 77, 78]),
    o('red_crate', 'Red crate', [844, 370, 152, 88]),
    o('hanger', 'Clothes hanger', [204, 118, 92, 66]),
    o('striped_mat', 'Striped mat', [596, 600, 570, 120]),
    o('pink_basket', 'Pink basket', [578, 252, 92, 42]),
    o('oil_bottle', 'Oil bottle', [635, 138, 38, 70]),
    o('toolbox', 'Teal toolbox', [354, 236, 134, 72]),
    o('mug', 'Coffee mug', [452, 278, 34, 30]),
    o('buoys', 'Orange buoys', [690, 290, 60, 120]),
    o('drain', 'Drain grate', [1073, 623, 102, 58]),
    o('lamp', 'Green lamp', [472, 0, 128, 64]),
    o('rusty_chest', 'Rusty chest', [258, 395, 172, 94]),
  ],
};

const BOAT_SHED = {
  id: 'boat_shed',
  name: 'Boat Shed 7',
  image: 'assets/scenes/boatshed_scene.jpg',
  width: 1280,
  height: 720,
  energyCost: 20,
  findCount: 8,
  starThresholds: [4000, 9000, 15000, 22000, 30000],
  objects: [
    o('life_ring', 'Life ring', [43, 168, 131, 152], [643, 596, 272, 124]), // one on the wall, one bloody on the floor
    o('janet', "Boat named 'Janet'", [284, 150, 492, 270]),
    o('crest', 'Painted crest', [183, 183, 87, 131]),
    o('red_ladder', 'Red ladder', [606, 230, 82, 234], [912, 160, 96, 272]), // ladder on the boat + red stairs
    o('warning_sign', 'Warning sign', [80, 400, 76, 120]),
    o('green_tarp', 'Green tarp', [70, 334, 216, 172]),
    o('coiled_rope', 'Coiled rope', [0, 284, 86, 188], [1210, 430, 70, 64]), // left wall + right edge
    o('restaurant_sign', 'Restaurant sign', [55, 10, 187, 162]),
    o('radar', 'Radar dome', [503, 36, 64, 58]),
    o('searchlight', 'Searchlight', [576, 52, 42, 40]),
    o('rowboat', 'Wooden rowboat', [884, 444, 396, 276]),
    o('boiler', 'Steam boiler', [1138, 112, 142, 240]),
    o('bowl', 'Metal bowl', [254, 494, 88, 42]),
    o('drawers', 'White drawers', [998, 338, 100, 100]),
    o('tool_tray', 'Tool tray', [0, 540, 236, 104]),
    o('winch', 'Winch wheel', [1148, 338, 62, 130]),
    o('crane_hook', 'Crane hook', [724, 0, 42, 144]),
    o('extinguishers', 'Fire extinguishers', [1082, 366, 66, 106]),
    o('steering_wheel', 'Steering wheel', [501, 143, 68, 64]),
    o('lantern', 'Hanging lantern', [1006, 18, 38, 80]),
    o('poster', 'Sea poster', [1130, 38, 108, 74]),
    o('crate', 'Wooden crate', [268, 416, 58, 64]),
    o('chain', 'Hanging chain', [4, 94, 28, 182]),
  ],
};

export const SCENES = {
  [HARBOUR_WORKSHOP.id]: HARBOUR_WORKSHOP,
  [BOAT_SHED.id]: BOAT_SHED,
};
