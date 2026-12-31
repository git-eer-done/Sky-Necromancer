// All the game's content lives here: change numbers and words in this file to tune the game.
export const GAME_NAME = 'Bolt & Bones';

export const STORY = [
  'Long ago, five villages took the Thunder Crown and hid its pieces in their bell towers.',
  'The sky went quiet. No thunder. No lightning. Not one spooky night.',
  'Now Lord Voltmoor is awake, and he has a whole graveyard of friends. He wants his storm back!',
];

// Told once, after the first five villages are beaten.
export const STORY2 = [
  'The Thunder Crown is whole again! But look closer. Its ten storm jewels are missing!',
  'Ten faraway lands stole them long ago. The Sun Empress wants to end the night forever.',
  'Your friends are ready. And deep under the graveyard, a BONE DRAGON is waking up!',
];

// The Army of the Dead. need = how many villages must be beaten before it can rise.
export const UNDEAD = {
  skeleton: { name: 'Skeleton', spr: 'skeleton', h: 2.5, hp: 32, dmg: 6, speed: 5.2, range: 1.5, cd: .9, need: 0, odds: 5 },
  zombie:   { name: 'Zombie', spr: 'zombie', h: 2.6, hp: 62, dmg: 9, speed: 3.3, range: 1.5, cd: 1.2, need: 0, odds: 4 },
  ghost:    { name: 'Lantern Ghost', spr: 'ghost', h: 2.4, hp: 24, dmg: 7, speed: 4.6, range: 7, cd: 1.3, need: 1, odds: 3, shot: 'wisp', float: .6 },
  hound:    { name: 'Bone Hound', spr: 'hound', h: 1.8, hp: 26, dmg: 6, speed: 8.4, range: 1.6, cd: .6, need: 2, odds: 3 },
  bonzo:    { name: 'Skeleton Clown', spr: 'bonzo', h: 2.8, hp: 50, dmg: 13, speed: 4.8, range: 1.8, cd: 1.2, need: 3, odds: 3, knock: 3 },
  giant:    { name: 'Bone Giant', spr: 'giant', h: 4.3, hp: 160, dmg: 22, speed: 2.7, range: 2.4, cd: 1.7, need: 4, odds: 1.4, knock: 2.5, splash: 2.4, r: 1 },
};

export const FOES = {
  farmer: { name: 'Farmer', spr: 'farmer', h: 2.5, hp: 26, dmg: 5, speed: 3.8, range: 1.6, cd: 1.3 },
  pan:    { name: 'Pan Fighter', spr: 'pan', h: 2.5, hp: 34, dmg: 6, speed: 3.6, range: 1.5, cd: 1.3 },
  baker:  { name: 'Pie Baker', spr: 'baker', h: 2.4, hp: 26, dmg: 5, speed: 3.2, range: 8, cd: 2.3, shot: 'pie' },
  guard:  { name: 'Town Guard', spr: 'guard', h: 2.6, hp: 56, dmg: 7, speed: 3.6, range: 1.6, cd: 1.3 },
  clown:  { name: 'Pie Clown', spr: 'clown', h: 2.8, hp: 36, dmg: 6, speed: 4.8, range: 7, cd: 1.9, shot: 'pie', bouncy: true },
  knight: { name: 'Knight', spr: 'knight', h: 2.5, hp: 86, dmg: 10, speed: 3.2, range: 1.7, cd: 1.4 },
  fisher:      { name: 'Bog Fisher', spr: 'fisher', h: 2.7, hp: 60, dmg: 8, speed: 3.6, range: 1.9, cd: 1.3 },
  deckhand:    { name: 'Deckhand', spr: 'deckhand', h: 2.5, hp: 66, dmg: 8, speed: 4, range: 1.7, cd: 1.2 },
  tombguard:   { name: 'Tomb Guard', spr: 'tombguard', h: 2.7, hp: 78, dmg: 9, speed: 3.6, range: 2.1, cd: 1.3 },
  gingerman:   { name: 'Gingerbread Soldier', spr: 'gingerman', h: 2.5, hp: 58, dmg: 8, speed: 4.8, range: 1.9, cd: 1.1, bouncy: true },
  miner:       { name: 'Miner', spr: 'miner', h: 2.4, hp: 88, dmg: 10, speed: 3.2, range: 1.6, cd: 1.3 },
  gnome:       { name: 'Grumpy Gnome', spr: 'gnome', h: 2.1, hp: 46, dmg: 7, speed: 5.4, range: 1.6, cd: .9, bouncy: true },
  student:     { name: 'Wizard Student', spr: 'student', h: 2.4, hp: 48, dmg: 8, speed: 3.6, range: 8, cd: 2, shot: 'magic' },
  tinsoldier:  { name: 'Tin Soldier', spr: 'tinsoldier', h: 2.5, hp: 96, dmg: 10, speed: 3.5, range: 1.7, cd: 1.3 },
  firecook:    { name: 'Fire Cook', spr: 'firecook', h: 2.5, hp: 64, dmg: 9, speed: 3.6, range: 7, cd: 2.1, shot: 'ember' },
  cloudknight: { name: 'Cloud Knight', spr: 'cloudknight', h: 2.7, hp: 110, dmg: 11, speed: 3.6, range: 1.8, cd: 1.3 },
  beekeeper:   { name: 'Beekeeper', spr: 'beekeeper', h: 2.6, hp: 60, dmg: 8, speed: 3.4, range: 6, cd: 1.9, shot: 'spore' },
  sunpriest:   { name: 'Sun Priest', spr: 'sunpriest', h: 2.7, hp: 62, dmg: 10, speed: 3.4, range: 8, cd: 2, shot: 'sun' },
};

export const BOSSES = {
  barnaby: { name: 'Big Barnaby', title: 'the Pumpkin Farmer', spr: 'barnaby', h: 5.2, hp: 430, dmg: 11, speed: 3, range: 2.8, cd: 1.7, moves: ['slam'] },
  wick:    { name: 'Madam Wick', title: 'the Candle Maker', spr: 'wick', h: 5.4, hp: 520, dmg: 10, speed: 3, range: 2.8, cd: 1.7, moves: ['volley', 'slam'], shot: 'ember' },
  ringo:   { name: 'Mister Grinwell', title: 'the Ringmaster', spr: 'ringo', h: 5.6, hp: 620, dmg: 11, speed: 3.6, range: 2.8, cd: 1.5, moves: ['summon', 'volley'], shot: 'pie', helper: 'clown' },
  frosta:  { name: 'Frosta Furr', title: 'the Snow Hunter', spr: 'frosta', h: 5.2, hp: 740, dmg: 13, speed: 3.2, range: 2.8, cd: 1.6, moves: ['volley', 'slam'], shot: 'snowball' },
  mayor:   { name: 'Mayor Bellamy', title: 'the Golden Knight', spr: 'mayor', h: 5.8, hp: 980, dmg: 15, speed: 2.9, range: 3, cd: 1.5, moves: ['slam', 'summon', 'volley'], shot: 'ember', helper: 'knight' },
  gumboot:   { name: 'Granny Gumboot', title: 'the Swamp Witch', spr: 'gumboot', h: 5.4, hp: 960, dmg: 13, speed: 3, range: 2.9, cd: 1.6, moves: ['volley', 'slam', 'rain'], shot: 'bubble' },
  crabbeard: { name: 'Captain Crabbeard', title: 'the Ghost Pirate', spr: 'crabbeard', h: 5.6, hp: 1000, dmg: 14, speed: 3.1, range: 3, cd: 1.6, moves: ['dash', 'volley', 'summon'], shot: 'cannon', helper: 'deckhand' },
  fuss:      { name: 'Pharaoh Fuss', title: 'the Grumpy Mummy', spr: 'fuss', h: 5.8, hp: 1020, dmg: 14, speed: 3, range: 3, cd: 1.6, moves: ['rain', 'summon', 'volley'], shot: 'sun', helper: 'tombguard' },
  toffee:    { name: 'Queen Toffee', title: 'the Candy Queen', spr: 'toffee', h: 5.7, hp: 1050, dmg: 14, speed: 3.4, range: 3, cd: 1.5, moves: ['volley', 'dash', 'slam'], shot: 'gumdrop' },
  grumbolt:  { name: 'Foreman Grumbolt', title: 'the Crystal King', spr: 'grumbolt', h: 5.6, hp: 1150, dmg: 15, speed: 2.9, range: 3, cd: 1.6, moves: ['slam', 'rain', 'slam'], shot: 'rock' },
  todwick:   { name: 'King Todwick', title: 'the Gnome King', spr: 'todwick', h: 5.4, hp: 1100, dmg: 14, speed: 3.6, range: 2.9, cd: 1.4, moves: ['summon', 'slam', 'dash'], shot: 'spore', helper: 'gnome' },
  quill:     { name: 'Professor Quill', title: 'the Head Owl', spr: 'quill', h: 6, hp: 1120, dmg: 15, speed: 3.2, range: 3, cd: 1.5, moves: ['volley', 'rain', 'volley'], shot: 'magic' },
  sprocket:  { name: 'Baroness Sprocket', title: 'the Clock Lady', spr: 'sprocket', h: 6, hp: 1200, dmg: 15, speed: 3.2, range: 3, cd: 1.4, moves: ['dash', 'summon', 'rain'], shot: 'cog', helper: 'tinsoldier' },
  scorch:    { name: 'Chef Scorch', title: 'the Lava Cook', spr: 'scorch', h: 5.9, hp: 1260, dmg: 16, speed: 3, range: 3.1, cd: 1.5, moves: ['rain', 'volley', 'slam'], shot: 'ember' },
  solara:    { name: 'Empress Solara', title: 'the Sun Empress', spr: 'solara', h: 6.6, hp: 1500, dmg: 17, speed: 3.3, range: 3.2, cd: 1.4, moves: ['volley', 'rain', 'summon', 'dash', 'slam'], shot: 'sun', helper: 'cloudknight' },
};

// homes: [picture, x, z, height, toughness]
export const VILLAGES = [
  { id: 'hollow', name: 'Pumpkin Hollow', blurb: 'Farmers with pitchforks guard the pumpkin patch.', ground: 'ground_grass', song: 'hollow',
    amb: 0xc9bfe8, fog: 0x2c2147, weather: 'firefly', card: '#5c3a1e', trees: ['tree', 'tree', 'jacks'], foes: ['farmer', 'farmer', 'pan'], boss: 'barnaby',
    homes: [['cottage', -11, -4, 6.2, 1], ['barn', 10, -6, 6.4, 1.2], ['cottage', -14, -17, 6.2, 1], ['windmill', 13, -18, 8, 1], ['cottage', 1, -15, 6, 1],
      ['barn', -9, -30, 6.4, 1.2], ['windmill', 10, -32, 8, 1], ['cottage', -2, -38, 6.2, 1]] },
  { id: 'candle', name: 'Candlewick', blurb: 'Haunted houses, dripping wax, and flying pies.', ground: 'ground_grass', song: 'candle',
    amb: 0xb7a6e6, fog: 0x241a3d, weather: 'ember', card: '#46285e', trees: ['tree', 'tree', 'crypt'], foes: ['pan', 'baker', 'farmer', 'guard'], boss: 'wick',
    homes: [['haunted', -12, -5, 8, 1.2], ['candleshop', 11, -4, 6.8, 1], ['cottage', 0, -11, 6, 1], ['haunted', 14, -17, 8, 1.2], ['candleshop', -14, -19, 6.8, 1], ['cottage', 4, -22, 6, 1],
      ['haunted', -9, -31, 8, 1.2], ['candleshop', 13, -32, 6.8, 1], ['haunted', 2, -38, 8, 1.2]] },
  { id: 'carnival', name: 'Giggle Carnival', blurb: 'The clowns are awake. They throw pies. Lots of pies.', ground: 'ground_carnival', song: 'carnival',
    amb: 0xe0b9d8, fog: 0x3a1a3f, weather: 'confetti', card: '#8b2233', trees: ['tree', 'jacks', 'tree'], foes: ['clown', 'clown', 'baker', 'guard'], boss: 'ringo',
    homes: [['tent', -11, -5, 7.6, 1.2], ['popcorn', 9, -3, 5, .8], ['funhouse', 13, -13, 7.6, 1.3], ['popcorn', -3, -12, 5, .8], ['tent', -14, -20, 7.6, 1.2], ['tent', 7, -23, 7.6, 1.2],
      ['funhouse', -6, -31, 7.6, 1.3], ['popcorn', 14, -32, 5, .8], ['tent', 5, -38, 7.6, 1.2]] },
  { id: 'snow', name: 'Shiverpine', blurb: 'Snow, howling wind, and a very cross snow hunter.', ground: 'ground_snow', song: 'snow',
    amb: 0xc6d3ff, fog: 0x4a5488, weather: 'snow', card: '#33508c', trees: ['pine', 'pine', 'pine'], foes: ['guard', 'pan', 'baker', 'guard'], boss: 'frosta',
    homes: [['cabin', -11, -4, 6, 1.2], ['igloo', 8, -3, 4.2, 1], ['watch', 14, -11, 8.2, 1], ['cabin', 1, -12, 6, 1.2], ['igloo', -13, -14, 4.2, 1], ['cabin', 12, -22, 6, 1.2], ['watch', -9, -23, 8.2, 1],
      ['cabin', 3, -32, 6, 1.2], ['igloo', -13, -33, 4.2, 1], ['watch', 13, -36, 8.2, 1]] },
  { id: 'castle', name: 'Castle Clangor', blurb: 'The last piece of the crown. The Mayor will not give it up!', ground: 'ground_cobble', song: 'castle',
    amb: 0xc4b4d6, fog: 0x2b2036, weather: 'rain', card: '#4d4a63', trees: ['tree', 'crypt', 'tree'], foes: ['guard', 'knight', 'knight', 'baker'], boss: 'mayor',
    homes: [['smithy', -11, -3, 6.2, 1.1], ['keep', 11, -4, 8.4, 1.4], ['gate', -1, -11, 7, 1.5], ['smithy', 15, -14, 6.2, 1.1], ['keep', -15, -13, 8.4, 1.4], ['gate', -10, -23, 7, 1.5], ['smithy', 4, -21, 6.2, 1.1], ['keep', 14, -24, 8.4, 1.4],
      ['gate', -13, -34, 7, 1.5], ['smithy', 3, -34, 6.2, 1.1]] },
  { id: 'swamp', name: 'Murkwater Swamp', blurb: 'Mud, mist, and a granny with very big boots.', ground: 'ground_swamp', sky: 'sky_swamp', song: 'swamp', bossSong: 'boss2',
    amb: 0xb4b6dc, fog: 0x26304a, weather: 'bubbles', card: '#2f4a5c', path: '96,120,130', trees: ['willow', 'willow', 'cattail'], deco: 'frog', foes: ['fisher', 'fisher', 'pan', 'baker'], boss: 'gumboot',
    homes: [['stilthut', -11, -4, 7.6, 1], ['reedhut', 10, -6, 5.8, 1.2], ['boathouse', 0, -13, 5.2, 1.1], ['boathouse', -14, -17, 5.2, 1], ['stilthut', 13, -19, 7.6, 1.2], ['reedhut', -3, -25, 5.8, 1.1], ['reedhut', 12, -31, 5.8, 1], ['boathouse', -12, -33, 5.2, 1.2], ['stilthut', 2, -38, 7.6, 1.1]] },
  { id: 'pirate', name: 'Barnacle Bay', blurb: 'Yo ho BOO! Ghost pirates guard their gold.', ground: 'ground_pirate', sky: 'sky_pirate', song: 'pirate', bossSong: 'boss2',
    amb: 0xb8c2ea, fog: 0x223552, weather: 'rain', card: '#234f6e', path: '226,196,140', trees: ['palm', 'palm', 'mast'], deco: 'cannonballs', foes: ['deckhand', 'deckhand', 'fisher', 'guard'], boss: 'crabbeard',
    homes: [['wreck', 11, -4, 7.4, 1], ['tavern', -10, -7, 6, 1.2], ['lighthouse', 3, -14, 9.4, 1.1], ['lighthouse', 15, -17, 9.4, 1], ['wreck', -13, -19, 7.4, 1.2], ['tavern', -1, -24, 6, 1.1], ['tavern', 11, -28, 6, 1], ['lighthouse', -12, -31, 9.4, 1.2], ['wreck', 5, -37, 7.4, 1.1], ['wreck', -6, -39, 7.4, 1]] },
  { id: 'tomb', name: 'Sandy Tombs', blurb: 'Shh! You will wake the mummy. Oh no, too late.', ground: 'ground_tomb', sky: 'sky_tomb', song: 'tomb', bossSong: 'boss2',
    amb: 0xe2c3b4, fog: 0x4a2f42, weather: 'sand', card: '#8a5a2c', path: '250,214,150', trees: ['thorntree', 'thorntree', 'obelisk'], deco: 'urns', foes: ['tombguard', 'tombguard', 'deckhand', 'baker'], boss: 'fuss',
    homes: [['pyramid', -12, -5, 7, 1], ['bazaar', 1, -8, 5.6, 1.2], ['temple', 13, -9, 6.8, 1.1], ['temple', -7, -18, 6.8, 1], ['pyramid', 8, -20, 7, 1.2], ['bazaar', -15, -27, 5.6, 1.1], ['bazaar', 15, -29, 5.6, 1], ['temple', 0, -30, 6.8, 1.2], ['pyramid', -8, -38, 7, 1.1], ['pyramid', 9, -38, 7, 1]] },
  { id: 'sugar', name: 'Sugarplum Lane', blurb: 'So sweet. So sticky. So very, very spooky.', ground: 'ground_sugar', sky: 'sky_sugar', song: 'sugar', bossSong: 'boss2',
    amb: 0xecc4e0, fog: 0x4b2650, weather: 'sprinkles', card: '#a33d78', path: '255,214,226', trees: ['lollipop', 'lollipop', 'canearch'], deco: 'gumdrops', foes: ['gingerman', 'gingerman', 'baker', 'clown'], boss: 'toffee',
    homes: [['ginger', 11, -4, 6.4, 1], ['wafer', -10, -6, 8, 1.2], ['cupcake', 0, -13, 6.8, 1.1], ['cupcake', 14, -17, 6.8, 1], ['ginger', -13, -19, 6.4, 1.2], ['wafer', 3, -25, 8, 1.1], ['wafer', -12, -31, 8, 1], ['cupcake', 12, -33, 6.8, 1.2], ['ginger', -2, -38, 6.4, 1.1]] },
  { id: 'mine', name: 'Rumblerock Mine', blurb: 'Glowing crystals and grumpy miners. Watch your head!', ground: 'ground_mine', sky: 'sky_mine', song: 'mine', bossSong: 'boss2',
    amb: 0xa9aee6, fog: 0x181a38, weather: 'gems', card: '#35407e', path: '140,130,170', trees: ['spire', 'spire', 'crystals'], deco: 'gemcart', foes: ['miner', 'miner', 'knight', 'guard'], boss: 'grumbolt',
    homes: [['minehead', -11, -4, 6.2, 1], ['winder', 10, -7, 8.6, 1.2], ['crystalcabin', -3, -14, 6.4, 1.1], ['crystalcabin', -15, -17, 6.4, 1], ['minehead', 13, -19, 6.2, 1.2], ['winder', 1, -24, 8.6, 1.1], ['winder', -11, -28, 8.6, 1], ['crystalcabin', 12, -31, 6.4, 1.2], ['minehead', -5, -37, 6.2, 1.1], ['minehead', 6, -39, 6.2, 1]] },
  { id: 'shroom', name: 'Toadstool Wood', blurb: 'Tiny gnomes. Giant mushrooms. Big trouble.', ground: 'ground_shroom', sky: 'sky_shroom', song: 'shroom', bossSong: 'boss2',
    amb: 0xb9b2f2, fog: 0x22204c, weather: 'spores', card: '#5a3591', path: '170,140,200', trees: ['bluecap', 'bluecap', 'vinearch'], deco: 'glowcaps', foes: ['gnome', 'gnome', 'beekeeper', 'farmer'], boss: 'todwick',
    homes: [['redcap', 12, -5, 6.4, 1], ['stump', -1, -8, 6, 1.2], ['twincap', -13, -9, 8, 1.1], ['twincap', 7, -18, 8, 1], ['redcap', -8, -20, 6.4, 1.2], ['stump', 15, -27, 6, 1.1], ['stump', -15, -29, 6, 1], ['twincap', 0, -30, 8, 1.2], ['redcap', 8, -38, 6.4, 1.1], ['redcap', -9, -38, 6.4, 1]] },
  { id: 'books', name: 'Dusty Academy', blurb: 'Wizard school is out. Forever! Mwah ha ha!', ground: 'ground_books', sky: 'sky_books', song: 'books', bossSong: 'boss2',
    amb: 0xb6b8e4, fog: 0x1f2546, weather: 'pages', card: '#2d4480', path: '150,150,190', trees: ['booktree', 'booktree', 'ghostlamp'], deco: 'bookpile', foes: ['student', 'student', 'guard', 'gnome'], boss: 'quill',
    homes: [['bookhouse', -11, -4, 6.6, 1], ['potionshop', 10, -6, 7.8, 1.2], ['observatory', 0, -13, 7, 1.1], ['observatory', -14, -17, 7, 1], ['bookhouse', 13, -19, 6.6, 1.2], ['potionshop', -3, -25, 7.8, 1.1], ['potionshop', 12, -31, 7.8, 1], ['observatory', -12, -33, 7, 1.2], ['bookhouse', 2, -38, 6.6, 1.1]] },
  { id: 'clock', name: 'Tick-Tock Town', blurb: 'Everything here is wound up. Especially the Baroness.', ground: 'ground_clock', sky: 'sky_clock', song: 'clock', bossSong: 'boss2',
    amb: 0xe0bfa6, fog: 0x3b2a30, weather: 'steam', card: '#85552b', path: '200,150,100', trees: ['geartree', 'geartree', 'bentclock'], deco: 'cogs', foes: ['tinsoldier', 'tinsoldier', 'miner', 'student'], boss: 'sprocket',
    homes: [['clockhouse', -11, -4, 9, 1], ['toyworks', 10, -7, 6.6, 1.2], ['boiler', -3, -14, 6.4, 1.1], ['boiler', -15, -17, 6.4, 1], ['clockhouse', 13, -19, 9, 1.2], ['toyworks', 1, -24, 6.6, 1.1], ['toyworks', -11, -28, 6.6, 1], ['boiler', 12, -31, 6.4, 1.2], ['clockhouse', -5, -37, 9, 1.1], ['clockhouse', 6, -39, 9, 1]] },
  { id: 'cinder', name: 'Cinder Peak', blurb: 'A volcano kitchen. Tonight they are serving... YOU!', ground: 'ground_cinder', sky: 'sky_cinder', song: 'cinder', bossSong: 'boss2',
    amb: 0xe6a79a, fog: 0x401a24, weather: 'ember', card: '#a3331f', path: '250,130,70', trees: ['embertree', 'embertree', 'obsidian'], deco: 'vent', foes: ['firecook', 'firecook', 'miner', 'knight'], boss: 'scorch',
    homes: [['forge', -12, -5, 6.6, 1], ['skullhouse', 1, -8, 6.4, 1.2], ['oven', 13, -9, 6, 1.1], ['oven', -7, -18, 6, 1], ['forge', 8, -20, 6.6, 1.2], ['skullhouse', -15, -27, 6.4, 1.1], ['skullhouse', 15, -29, 6.4, 1], ['oven', 0, -30, 6, 1.2], ['forge', -8, -38, 6.6, 1.1], ['forge', 9, -38, 6.6, 1]] },
  { id: 'cloud', name: 'Cloudtop Kingdom', blurb: 'The Sun Empress wants to end the night. Stop her!', ground: 'ground_cloud', sky: 'sky_cloud', song: 'cloud', bossSong: 'boss2',
    amb: 0xd6c8f4, fog: 0x54407e, weather: 'stars', card: '#7d62c4', path: '255,236,190', trees: ['cloudpillar', 'cloudpillar', 'marble'], deco: 'harp', foes: ['cloudknight', 'cloudknight', 'sunpriest', 'tinsoldier'], boss: 'solara',
    homes: [['turret', 11, -4, 8.8, 1], ['suntemple', -10, -6, 7.4, 1.2], ['cloudcottage', 0, -13, 6.2, 1.1], ['cloudcottage', 14, -17, 6.2, 1], ['turret', -13, -19, 8.8, 1.2], ['suntemple', 3, -25, 7.4, 1.1], ['suntemple', -12, -31, 7.4, 1], ['cloudcottage', 12, -33, 6.2, 1.2], ['turret', -2, -38, 8.8, 1.1], ['turret', -8, -39, 8.8, 1]] },
];
export const LAST = VILLAGES.length - 1;
// How tall the trees and decorations stand.
export const SIZE = { tree: 7, pine: 7.5, jacks: 2, crypt: 4.4, willow: 7.4, cattail: 3.4, frog: 2, palm: 8, mast: 6.6, cannonballs: 1.9, thorntree: 7.4, obelisk: 7, urns: 1.9, lollipop: 7.6, canearch: 4.2, gumdrops: 1.9,
  spire: 8, crystals: 5.4, gemcart: 2, bluecap: 7.8, vinearch: 5, glowcaps: 1.7, booktree: 7.4, ghostlamp: 5, bookpile: 2, geartree: 7.6, bentclock: 5.4, cogs: 1.8, embertree: 7.4, obsidian: 5.8, vent: 1.8, cloudpillar: 8, marble: 5.4, harp: 2.4 };
// Pictures every village needs. The rest load when you walk into a village, so phones and tablets don't run out of memory.
const POSES = n => [n, n + '_a', n + '_b', n + '_x'];
export const CORE = [...POSES('hero'), 'hero_cast', ...Object.keys(UNDEAD).flatMap(k => POSES(UNDEAD[k].spr)), ...POSES('dragon'), 'tower', 'grave', 'jacks', 'rubble', 'chest', 'corn', 'fence', 'haunted', 'candleshop', 'tent', 'tree', 'crypt', 'ground_grass', 'sky'];
export function picturesFor(v) {
  const b = BOSSES[v.boss], foes = [...v.foes, ...(b.helper ? [b.helper] : [])];
  return [...new Set([...v.homes.map(h => h[0]), ...v.trees, v.deco || 'jacks', ...foes.map(f => FOES[f].spr), ...POSES(b.spr), v.ground, v.sky || 'sky'])];
}

export const LEVEL_NAMES = ['Sleepy', 'Easy-peasy', 'Spooky', 'Creepy', 'Scary', 'Super Scary', 'Nightmare', 'Monster', 'Thunder Lord', 'Impossible!'];

// Everything difficulty 1..10 changes, in one place.
// village 0..14 makes later places tougher, to keep up with your new powers. It climbs slowly after the fifth, when powers are nearly full.
export function difficulty(d, village = 0) {
  const t = (d - 1) / 9, far = Math.min(village, 4) + Math.max(0, village - 4) * .3, v = 1 + far * .42;
  return { foeHp: (.6 + 2 * t) * v, bossHp: (3.4 + 4.2 * t) * v, foeDmg: (.35 + 2.5 * t) * (1 + far * .13), homeHp: (6.6 + 3.6 * t) * v * (village > 4 ? 1.35 : 1), spawnEvery: 11 - 7 * t, maxFoes: Math.round(5 + 13 * t),
    startFoes: Math.round(3 + 7 * t), regen: 5 - 4.4 * t, candy: 1 + .2 * (d - 1), lives: d <= 3 ? Infinity : d <= 6 ? 5 : d <= 8 ? 4 : 3, bossRest: 5 - 2.6 * t };
}

export const UPGRADES = [
  { id: 'bolt', name: 'Bigger Bolts', text: 'Lightning hits harder.' },
  { id: 'chain', name: 'Jumping Lightning', text: 'Bolts jump to more villagers.' },
  { id: 'army', name: 'More Friends', text: 'Raise 3 more undead.' },
  { id: 'bones', name: 'Strong Bones', text: 'Your army is tougher.' },
  { id: 'heart', name: 'Brave Heart', text: 'You can take more bonks.' },
  { id: 'storm', name: 'Mega Storm', text: 'More bolts in every storm.' },
  { id: 'dragon', name: 'Bone Dragon', text: 'Hotter fire. He flies more times at levels 3 and 5.' },
];
export const MAX_UP = 5;
export const upCost = lvl => 25 + lvl * 30;

// need = total stars to unlock
export const MODS = [
  { id: 'heads', name: 'Big Heads', text: 'Everyone gets a giant noggin.', need: 0 },
  { id: 'rainbow', name: 'Rainbow Bolts', text: 'Every zap is a new color.', need: 0 },
  { id: 'moon', name: 'Moon Jump', text: 'Boing! Jump super high.', need: 0 },
  { id: 'giant', name: 'Giant Voltmoor', text: 'Be as big as a house.', need: 2 },
  { id: 'tiny', name: 'Tiny Villagers', text: 'Teeny people, teeny voices.', need: 4 },
  { id: 'disco', name: 'Graveyard Disco', text: 'Everybody dance!', need: 6 },
  { id: 'candy', name: 'Candy Rain', text: 'Three times the candy.', need: 8 },
  { id: 'endless', name: 'Endless Lightning', text: 'Zap, zap, zap, never stop.', need: 10 },
  { id: 'horde', name: 'Mega Army', text: 'Twice as many undead.', need: 12 },
];

export const BOLT_COLORS = [['Storm', 0xb07bff], ['Sunny', 0xffd23b], ['Slime', 0x7dff5a], ['Ice', 0x63d6ff], ['Pumpkin', 0xff8a2e], ['Bubblegum', 0xff6fc4]];
