// All the game's content lives here: change numbers and words in this file to tune the game.
export const GAME_NAME = 'Sky-Necromancer';

export const STORY = [
  'Long ago, five villages took the Thunder Crown and hid its pieces in their bell towers.',
  'The sky went quiet. No thunder. No lightning. Not one spooky night.',
  'Now Lord Voltmoor is awake, and he has a whole graveyard of friends. He wants his storm back!',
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
};

export const BOSSES = {
  barnaby: { name: 'Big Barnaby', title: 'the Pumpkin Farmer', spr: 'barnaby', h: 5.2, hp: 430, dmg: 11, speed: 3, range: 2.8, cd: 1.7, moves: ['slam'] },
  wick:    { name: 'Madam Wick', title: 'the Candle Maker', spr: 'wick', h: 5.4, hp: 520, dmg: 10, speed: 3, range: 2.8, cd: 1.7, moves: ['volley', 'slam'], shot: 'ember' },
  ringo:   { name: 'Mister Grinwell', title: 'the Ringmaster', spr: 'ringo', h: 5.6, hp: 620, dmg: 11, speed: 3.6, range: 2.8, cd: 1.5, moves: ['summon', 'volley'], shot: 'pie', helper: 'clown' },
  frosta:  { name: 'Frosta Furr', title: 'the Snow Hunter', spr: 'frosta', h: 5.2, hp: 740, dmg: 13, speed: 3.2, range: 2.8, cd: 1.6, moves: ['volley', 'slam'], shot: 'snowball' },
  mayor:   { name: 'Mayor Bellamy', title: 'the Golden Knight', spr: 'mayor', h: 5.8, hp: 980, dmg: 15, speed: 2.9, range: 3, cd: 1.5, moves: ['slam', 'summon', 'volley'], shot: 'ember', helper: 'knight' },
};

// homes: [picture, x, z, height, toughness]
export const VILLAGES = [
  { id: 'hollow', name: 'Pumpkin Hollow', blurb: 'Farmers with pitchforks guard the pumpkin patch.', ground: 'ground_grass', song: 'hollow',
    amb: 0xc9bfe8, fog: 0x2c2147, weather: 'firefly', card: '#5c3a1e', trees: ['tree', 'tree', 'jacks'], foes: ['farmer', 'farmer', 'pan'], boss: 'barnaby',
    homes: [['cottage', -11, -4, 6.2, 1], ['barn', 10, -6, 6.4, 1.2], ['cottage', -14, -17, 6.2, 1], ['windmill', 13, -18, 8, 1], ['cottage', 1, -15, 6, 1]] },
  { id: 'candle', name: 'Candlewick', blurb: 'Haunted houses, dripping wax, and flying pies.', ground: 'ground_grass', song: 'candle',
    amb: 0xb7a6e6, fog: 0x241a3d, weather: 'ember', card: '#46285e', trees: ['tree', 'tree', 'crypt'], foes: ['pan', 'baker', 'farmer', 'guard'], boss: 'wick',
    homes: [['haunted', -12, -5, 8, 1.2], ['candleshop', 11, -4, 6.8, 1], ['cottage', 0, -11, 6, 1], ['haunted', 14, -17, 8, 1.2], ['candleshop', -14, -19, 6.8, 1], ['cottage', 4, -22, 6, 1]] },
  { id: 'carnival', name: 'Giggle Carnival', blurb: 'The clowns are awake. They throw pies. Lots of pies.', ground: 'ground_carnival', song: 'carnival',
    amb: 0xe0b9d8, fog: 0x3a1a3f, weather: 'confetti', card: '#8b2233', trees: ['tree', 'jacks', 'tree'], foes: ['clown', 'clown', 'baker', 'guard'], boss: 'ringo',
    homes: [['tent', -11, -5, 7.6, 1.2], ['popcorn', 9, -3, 5, .8], ['funhouse', 13, -13, 7.6, 1.3], ['popcorn', -3, -12, 5, .8], ['tent', -14, -20, 7.6, 1.2], ['tent', 7, -23, 7.6, 1.2]] },
  { id: 'snow', name: 'Shiverpine', blurb: 'Snow, howling wind, and a very cross snow hunter.', ground: 'ground_snow', song: 'snow',
    amb: 0xc6d3ff, fog: 0x4a5488, weather: 'snow', card: '#33508c', trees: ['pine', 'pine', 'pine'], foes: ['guard', 'pan', 'baker', 'guard'], boss: 'frosta',
    homes: [['cabin', -11, -4, 6, 1.2], ['igloo', 8, -3, 4.2, 1], ['watch', 14, -11, 8.2, 1], ['cabin', 1, -12, 6, 1.2], ['igloo', -13, -14, 4.2, 1], ['cabin', 12, -22, 6, 1.2], ['watch', -9, -23, 8.2, 1]] },
  { id: 'castle', name: 'Castle Clangor', blurb: 'The last piece of the crown. The Mayor will not give it up!', ground: 'ground_cobble', song: 'castle',
    amb: 0xc4b4d6, fog: 0x2b2036, weather: 'rain', card: '#4d4a63', trees: ['tree', 'crypt', 'tree'], foes: ['guard', 'knight', 'knight', 'baker'], boss: 'mayor',
    homes: [['smithy', -11, -3, 6.2, 1.1], ['keep', 11, -4, 8.4, 1.4], ['gate', -1, -11, 7, 1.5], ['smithy', 15, -14, 6.2, 1.1], ['keep', -15, -13, 8.4, 1.4], ['gate', -10, -23, 7, 1.5], ['smithy', 4, -21, 6.2, 1.1], ['keep', 14, -24, 8.4, 1.4]] },
];

export const LEVEL_NAMES = ['Sleepy', 'Easy-peasy', 'Spooky', 'Creepy', 'Scary', 'Super Scary', 'Nightmare', 'Monster', 'Thunder Lord', 'Impossible!'];

// Everything difficulty 1..10 changes, in one place.
// village 0..4 makes later places tougher, to keep up with your new powers.
export function difficulty(d, village = 0) {
  const t = (d - 1) / 9, v = 1 + village * .3;
  return { foeHp: (.6 + 2 * t) * v, bossHp: (2.3 + 3.6 * t) * v, foeDmg: (.35 + 2.5 * t) * (1 + village * .13), homeHp: (4.4 + 3.2 * t) * v, spawnEvery: 11 - 7 * t, maxFoes: Math.round(5 + 13 * t),
    startFoes: Math.round(3 + 7 * t), regen: 5 - 4.4 * t, candy: 1 + .2 * (d - 1), lives: d <= 3 ? Infinity : d <= 6 ? 4 : d <= 8 ? 3 : 2, bossRest: 5 - 2.6 * t };
}

export const UPGRADES = [
  { id: 'bolt', name: 'Bigger Bolts', text: 'Lightning hits harder.' },
  { id: 'chain', name: 'Jumping Lightning', text: 'Bolts jump to more villagers.' },
  { id: 'army', name: 'More Friends', text: 'Raise 3 more undead.' },
  { id: 'bones', name: 'Strong Bones', text: 'Your army is tougher.' },
  { id: 'heart', name: 'Brave Heart', text: 'You can take more bonks.' },
  { id: 'storm', name: 'Mega Storm', text: 'More bolts in every storm.' },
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
