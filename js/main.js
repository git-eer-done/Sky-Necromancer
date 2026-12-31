// Screens, buttons, touch controls and saving.
import { initWorld, frame, watchSpeed, toScreen, toGround, buildLevel, Cutout, Glow, Spirit, burst, bolt, boom, stats, loadPictures, dropPictures } from './world.js';
import { Game } from './game.js';
import { VILLAGES, UNDEAD, UPGRADES, MAX_UP, upCost, MODS, BOLT_COLORS, LEVEL_NAMES, STORY, STORY2, GAME_NAME, LAST, picturesFor } from './data.js';
import { unlockAudio, play, sfx, setSound, sleepAudio } from './audio.js';
const $ = id => document.getElementById(id), KEY = 'sky-necromancer-v1';
const fresh = () => ({ candy: 0, beaten: 0, stars: VILLAGES.map(() => 0), best: VILLAGES.map(() => 0), diff: 1, up: Object.fromEntries(UPGRADES.map(u => [u.id, 0])), mods: {}, color: 0, met: [], story: false, story2: false, tips: 0, music: true, sfx: true, dpad: false, lefty: false, open: false });
let save = fresh(); try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) { const f = fresh(); save = { ...f, ...s, up: { ...f.up, ...s.up } }; for (const k of ['stars', 'best']) save[k] = VILLAGES.map((_, i) => save[k][i] || 0); /* older saves only knew five villages */ } } catch {}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };
const stars = () => save.stars.reduce((a, b) => a + b, 0), starTxt = n => '★'.repeat(n) + '☆'.repeat(3 - n);
let game = null, paused = true, now = 'load', trail = [], titleSet = null, lastVillage = 0;
document.title = GAME_NAME;

// ---------- screens ----------
function show(id) {
  if (id === 'back') id = trail.pop() || 'title'; else if (['shop', 'mods', 'help', 'opts'].includes(id)) trail.push(now); else trail = [];
  now = id; document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); $('hud').hidden = !(id === 'play'); paused = id !== 'play'; clearInput();
  if (id === 'map') { if (game) leave(); drawMap(); play('title'); } if (id === 'title') { if (game) leave(); play('title'); } if (id === 'shop') drawShop(); if (id === 'mods') drawMods(); if (id === 'opts') drawOpts(); if (id === 'help') drawHelp();
}
document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; unlockAudio(); if (!b.closest('#hud')) sfx('tap'); if (b.dataset.go) { if (b.dataset.go === 'map' && !save.story) return tell(STORY, () => { save.story = true; show('map'); }); if (b.dataset.go === 'map' && save.beaten >= 5 && !save.story2) return tellMore(() => show('map')); show(b.dataset.go); } });
let page = 0, tale = STORY, after = null; function tell(lines, then) { page = 0; tale = lines; after = then; if (game) leave(); show('story'); play('title'); $('storyText').textContent = tale[0]; $('storyNext').textContent = 'Next'; }
const tellMore = then => tell(STORY2, () => { save.story2 = true; then(); });
$('storyNext').onclick = () => { if (++page < tale.length) { $('storyText').textContent = tale[page]; if (page === tale.length - 1) { $('storyNext').textContent = 'Rise up!'; sfx(tale === STORY2 ? 'roar' : 'thunder'); boom(1, .8); } } else { after(); store(); } };
const locked = i => !save.open && i > save.beaten;
function drawMap() {
  $('starCount').textContent = `${stars()} ★`;
  $('cards').innerHTML = VILLAGES.map((v, i) => `<button class="card ${locked(i) ? 'locked' : ''}" data-v="${i}" style="--c:${v.card}"><div class="pic" style="background-image:url(assets/${v.sky || 'sky'}.webp)"><img class="a" src="assets/${v.homes[0][0]}.webp" alt="" loading="lazy"><img class="b" src="assets/${v.boss}.webp" alt="" loading="lazy"></div><div class="txt"><h3>${v.name}</h3><p>${locked(i) ? 'Beat the village before this one to open it.' : v.blurb}</p><span class="st" aria-label="${save.stars[i]} of 3 stars">${locked(i) ? 'Locked' : starTxt(save.stars[i])}</span></div></button>`).join('');
  $('cards').querySelectorAll('.card').forEach(c => c.onclick = () => { const i = +c.dataset.v; if (locked(i)) return sfx('empty'); start(i); });
  drawDiff(); $('cards').children[Math.min(LAST, save.beaten)].scrollIntoView({ block: 'nearest', inline: 'center' });
}
function drawDiff() {
  $('diffName').textContent = `${save.diff}: ${LEVEL_NAMES[save.diff - 1]}`; $('diffs').innerHTML = LEVEL_NAMES.map((n, i) => `<button role="radio" aria-checked="${i + 1 === save.diff}" aria-label="${i + 1}, ${n}" class="${i + 1 === save.diff ? 'sel' : i + 1 < save.diff ? 'lit' : ''}">${i + 1}</button>`).join('');
  [...$('diffs').children].forEach((b, i) => b.onclick = () => { save.diff = i + 1; store(); drawDiff(); });
}
const candyImg = '<img src="assets/corn.webp" alt="candy">';
function drawShop() {
  document.querySelector('.bank').textContent = save.candy;
  $('ups').innerHTML = UPGRADES.map(u => { const l = save.up[u.id], c = upCost(l), max = l >= MAX_UP; return `<button class="item ${!max && save.candy < c ? 'off' : ''}" data-u="${u.id}"><b>${u.name}</b><small>${u.text}<br><span class="pips" aria-label="Level ${l} of ${MAX_UP}">${'●'.repeat(l)}${'○'.repeat(MAX_UP - l)}</span></small><span class="side">${max ? 'Max!' : c + candyImg}</span></button>`; }).join('');
  $('ups').querySelectorAll('.item').forEach(b => b.onclick = () => { const l = save.up[b.dataset.u], c = upCost(l); if (l >= MAX_UP || save.candy < c) return sfx('empty'); save.candy -= c; save.up[b.dataset.u]++; store(); sfx('buy'); drawShop(); });
}
const swItem = (id, name, text, on, need) => `<button class="item ${on ? 'onn' : ''} ${need ? 'off' : ''}" data-id="${id}" role="switch" aria-checked="${!!on}"><b>${name}</b><small>${text}</small><span class="side">${need ? `${need} ★` : '<i class="sw"></i>'}</span></button>`;
function drawMods() {
  document.querySelector('.starCount2').textContent = `${stars()} ★`;
  $('colors').innerHTML = BOLT_COLORS.map(([n, c], i) => `<button aria-label="${n}" class="${i === save.color ? 'sel' : ''}" style="--c:#${c.toString(16).padStart(6, '0')}"></button>`).join(''); [...$('colors').children].forEach((b, i) => b.onclick = () => { save.color = i; store(); sfx('zap'); drawMods(); });
  const free = m => save.open || stars() >= m.need; $('modList').innerHTML = MODS.map(m => swItem(m.id, m.name, m.text, save.mods[m.id], free(m) ? 0 : m.need)).join('');
  $('modList').querySelectorAll('.item').forEach(b => b.onclick = () => { const m = MODS.find(x => x.id === b.dataset.id); if (!free(m)) return sfx('empty'); save.mods[m.id] = !save.mods[m.id]; store(); drawMods(); });
}
const OPTS = [['music', 'Music', 'Spooky tunes'], ['sfx', 'Sounds', 'Zaps, bonks and thunder'], ['dpad', 'Arrow pad', 'Use arrows that stay put, not the floating stick'], ['lefty', 'Swap sides', 'Move on the right, zap on the left'], ['open', 'Open everything', 'For grown-ups: unlock every village and mod']];
function drawOpts() {
  $('optList').innerHTML = OPTS.map(([id, n, t]) => swItem(id, n, t, save[id])).join('') + `<button class="item" id="wipe"><b>Erase my game</b><small>Go back to the very beginning</small></button>`;
  $('optList').querySelectorAll('[data-id]').forEach(b => b.onclick = () => { save[b.dataset.id] = !save[b.dataset.id]; store(); applyOpts(); drawOpts(); });
  let sure = false; $('wipe').onclick = () => { if (!sure) { sure = true; $('wipe').querySelector('small').textContent = 'Are you sure? Tap again to erase it all.'; return; } save = fresh(); store(); applyOpts(); show('title'); };
}
function applyOpts() { setSound('music', save.music); setSound('sfx', save.sfx); document.body.classList.toggle('left-hand', save.lefty); $('stick').classList.toggle('dpad', save.dpad); homeStick(); }
const HELP = [['Walk', 'Put your thumb on the empty side and slide.', 'hero'], ['Raise', 'Stand by a glowing grave and tap the skull.', 'grave'], ['Zap', 'Hold the bolt. Or tap right on a villager or home!', 'hero_cast'], ['Storm', 'Zap things to fill it up. Then let it rip!', 'tower'], ['Bone Dragon', 'Bonk villagers to catch their souls. A full jar wakes the dragon!', 'dragon'], ['Jump', 'Hop over red circles when a boss stomps.', 'barnaby'], ['Win', 'Knock down every home, beat the boss, then topple the bell tower.', 'cottage'], ['Stars', 'Win for 1. Get bonked out no more than once for 2. Find 3 golden pumpkins for 3.', 'jacks'], ['Your army', 'Tap Attack or Follow me to boss them around.', 'skeleton']];
function drawHelp() { $('helpList').innerHTML = HELP.map(([a, b, c]) => `<div class="item"><b>${a}</b><small>${b}</small><img class="who" src="assets/${c}.webp" alt=""></div>`).join(''); }

// ---------- starting and ending a village ----------
let walking = false;
async function start(i) {
  if (walking) return; const v = VILLAGES[i], need = picturesFor(v), wait = loadPictures(need, p => { $('goBar').style.width = p * 100 + '%'; });
  if (wait) { walking = true; $('goName').textContent = v.name; $('goBar').style.width = 0; show('travel'); try { await wait; } catch { walking = false; $('goName').textContent = 'The path is blocked! Check the internet and try again.'; setTimeout(() => show('map'), 2600); return; } walking = false; }
  lastVillage = i; titleSet = null; document.body.classList.remove('haunt'); game = new Game(i, save.diff, save, ui); dropPictures(need); window.__game = game; $('goal').innerHTML = game.homes.map(h => `<img src="assets/${h.spr.name}.webp" alt="">`).join(''); $('boss').hidden = true; tip = save.tips ? 99 : 0; tipT = .6; if (save.tips) ui.say(game.v.name + '!', 2); show('play');
}
function leave() { game = null; window.__game = null; setTitle(); }
$('pause').onclick = () => show('paused'); $('resume').onclick = () => show('play'); $('restart').onclick = $('again').onclick = () => start(lastVillage); $('quit').onclick = () => { bank(); leave(); show('map'); };
$('easier').onclick = () => { save.diff = Math.max(1, save.diff - 1); store(); start(lastVillage); };
function bank() { if (game && !game.banked) { game.banked = true; save.candy += game.got; store(); } }
const CHEERS = ['Ka-BOOM!', 'Thunderful!', 'Bone-tastic!', 'Spook-tacular!'];
const ui = {
  hud(g) {
    $('hp').style.width = Math.max(0, g.me.hp / g.me.max * 100) + '%'; $('en').style.width = (g.mods.endless ? 100 : g.energy / g.energyMax * 100) + '%'; $('candy').textContent = g.got; $('army').textContent = `${g.units.length}/${g.cap}`;
    g.homes.forEach((h, i) => $('goal').children[i]?.classList.toggle('done', h.dead)); $('goal').hidden = !!g.boss; $('boss').hidden = !g.boss; if (g.boss) $('bossHp').style.width = Math.max(0, g.boss.hp / g.boss.max * 100) + '%';
    $('bStorm').style.setProperty('--p', g.storm + '%'); $('bStorm').classList.toggle('ready', g.storm >= 100); $('bDragon').style.setProperty('--p', g.souls + '%'); $('bDragon').classList.toggle('ready', g.souls >= 100); $('bRaise').classList.toggle('glow', g.units.length < g.cap && g.graves.some(q => q.ready && Math.hypot(q.x - g.me.x, q.z - g.me.z) < 7));
    $('bArmy').classList.toggle('follow', g.follow); $('armyWord').textContent = g.follow ? 'Follow me!' : 'Attack!';
  },
  say(t, s = 1.8) { $('say').textContent = t; $('say').classList.add('on'); sayT = s; },
  float(t, x, y, z) { const p = toScreen(x, y, z); if (!p) return; const e = floats[fi = (fi + 1) % floats.length]; e.textContent = t; e.animate([{ transform: `translate(${p[0]}px,${p[1]}px) translate(-50%,0) scale(.4)`, opacity: 1 }, { transform: `translate(${p[0]}px,${p[1] - 34}px) translate(-50%,0) scale(1.1)`, opacity: 1, offset: .3 }, { transform: `translate(${p[0]}px,${p[1] - 80}px) translate(-50%,0) scale(1)`, opacity: 0 }], { duration: 900, easing: 'ease-out' }); },
  bossIntro(d) { $('bossName').textContent = `${d.name}, ${d.title}`; ui.say(`${d.name} is here!`, 2.6); },
  win(g) {
    const i = g.i, before = save.beaten, s0 = stars(); bank(); save.stars[i] = Math.max(save.stars[i], g.stars); save.best[i] = Math.max(save.best[i], g.d); save.beaten = Math.max(save.beaten, i + 1); store();
    $('wonTitle').textContent = i === LAST ? 'The night is yours!' : i === 4 ? 'The storm is yours!' : CHEERS[i % 4]; $('wonStars').innerHTML = [0, 1, 2].map(k => k < g.stars ? `<i style="animation-delay:${.2 + k * .3}s">★</i>` : '☆').join('');
    $('wonText').textContent = `${i === LAST ? 'All ten storm jewels! Lord Voltmoor rules the night!' : i > 4 ? `You got a storm jewel! ${Math.max(1, save.beaten - 5)} of 10.` : i === 4 ? 'All five pieces! The Thunder Crown is whole again.' : `You got a piece of the Thunder Crown! ${Math.min(5, save.beaten)} of 5.`} Candy: ${g.got}. Villagers poofed: ${g.poofs}.`;
    const news = [...Object.values(UNDEAD).filter(u => u.need > before && u.need <= save.beaten).map(u => `New friend: ${u.name}!`), ...MODS.filter(m => m.need > s0 && m.need <= stars()).map(m => `New mod: ${m.name}!`)]; $('wonNew').textContent = news.join(' ');
    $('nextBtn').textContent = i < LAST ? 'Next village' : 'Play harder'; $('nextBtn').onclick = () => { if (i === 4 && !save.story2) tellMore(() => start(5)); else if (i < LAST) start(i + 1); else { save.diff = Math.min(10, save.diff + 1); store(); show('map'); } }; show('won');
  },
  lose(g) { bank(); $('lostText').textContent = `You kept your ${g.got} candy. Buy a new power and try again!`; $('easier').hidden = save.diff <= 1; show('lost'); },
};
const floats = Array.from({ length: 16 }, () => $('floats').appendChild(document.createElement('b'))); let fi = 0, sayT = 0;

// First-time hints, one at a time, moving on when the player has done it.
const TIPS = [['Slide your thumb over here to walk!', g => Math.hypot(g.me.x, g.me.z - 14) > 2.5], ['Go to a glowing grave. Tap the SKULL!', g => g.raised > 0], ['Raise more! Wake up the whole graveyard!', g => g.raised > 4], ['Now walk up to the village and hold ZAP!', g => g.poofs > 0 || g.homes.some(h => h.hp < h.max)], ['Knock down every home!', g => g.homes.some(h => h.dead)]];
let tip = 99, tipT = 0;
function tips(dt) { if (tip >= TIPS.length) return; if (TIPS[tip][1](game)) { tip++; tipT = .5; if (tip === TIPS.length) { save.tips = 1; store(); } return; } if ((tipT -= dt) <= 0) { ui.say(TIPS[tip][0], 5); tipT = 6; } }

// ---------- touch: slide one side to walk, tap the world to zap it ----------
const canvas = $('world'), stick = $('stick'), knob = stick.firstElementChild; let walk = null; const taps = new Map(), keys = new Set();
const rad = () => stick.offsetWidth / 2; let base = null;
function homeStick() { stick.classList.add('ghost'); if (!stick.offsetWidth && !base) { knob.style.transform = ''; } stick.style.left = save.lefty ? 'calc(100% - var(--r) - var(--u)*1.1)' : ''; stick.style.top = ''; knob.style.transform = ''; }
function clearInput() { walk = null; taps.clear(); keys.clear(); if (game) { game.moveX = game.moveZ = 0; game.firing = false; } document.querySelectorAll('.act.down').forEach(b => b.classList.remove('down')); homeStick(); }
function steer(e) {
  let dx = (e.clientX - walk.x) / rad(), dy = (e.clientY - walk.y) / rad(); const n = Math.hypot(dx, dy); if (n > 1) { if (!save.dpad) { walk.x += (dx - dx / n) * rad(); walk.y += (dy - dy / n) * rad(); place(); } dx /= n; dy /= n; }
  if (save.dpad && n > .2) { const a = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4; dx = Math.cos(a); dy = Math.sin(a); } knob.style.transform = `translate(${dx * rad() * .62}px,${dy * rad() * .62}px)`; game.moveX = dx; game.moveZ = dy;
}
const place = () => { stick.style.left = walk.x + 'px'; stick.style.top = walk.y + 'px'; };
canvas.addEventListener('pointerdown', e => {
  unlockAudio(); if (now !== 'play' || !game) return; e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch {} taps.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now() });
  const mine = save.lefty ? e.clientX > innerWidth * .5 : e.clientX < innerWidth * .5;
  if (mine && !walk) { const r = stick.getBoundingClientRect(); walk = { id: e.pointerId, x: save.dpad ? r.left + r.width / 2 : e.clientX, y: save.dpad ? r.top + r.height / 2 : e.clientY }; stick.classList.remove('ghost'); if (!save.dpad) place(); else if (Math.hypot(e.clientX - walk.x, e.clientY - walk.y) < rad() * 1.5) steer(e); else walk = null; }
});
canvas.addEventListener('pointermove', e => { if (walk?.id === e.pointerId && game) steer(e); });
const lift = e => {
  const t = taps.get(e.pointerId); taps.delete(e.pointerId); if (walk?.id === e.pointerId) { walk = null; if (game) game.moveX = game.moveZ = 0; homeStick(); }
  if (!t || !game || now !== 'play' || e.type === 'pointercancel' || performance.now() - t.t > 260 || Math.hypot(e.clientX - t.x, e.clientY - t.y) > 14) return;
  // Zap whatever was tapped: check the painted figures first, then the ground.
  let hit = null, bd = 1e9; const all = [...game.enemies(), ...game.homes.filter(h => !h.dead), ...(game.tower.open && !game.tower.dead ? [game.tower] : [])];
  for (const o of all) { const a = toScreen(o.x, o.y || 0, o.z), b = toScreen(o.x, (o.y || 0) + (o.home ? o.h : o.def.h) * .85, o.z); if (!a || !b) continue; const h = a[1] - b[1], w = Math.max(24, h * .42); if (e.clientY > b[1] - 12 && e.clientY < a[1] + 14 && Math.abs(e.clientX - a[0]) < w) { const d = Math.abs(e.clientX - a[0]) + (o.home ? 60 : 0); if (d < bd) { bd = d; hit = o; } } }
  if (hit) return game.zap(hit); const p = toGround(e.clientX, e.clientY); if (p && Math.hypot(p[0] - game.me.x, p[1] - game.me.z) < 26) { if (!game.tryRaise(p[0], p[1], 1.8)) game.zap(null, p); }
};
canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift);
const press = (id, down, up) => { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); unlockAudio(); try { b.setPointerCapture(e.pointerId); } catch {} b.classList.add('down'); if (game) down(); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => { b.classList.remove('down'); if (game && up) up(); }); b.addEventListener('keydown', e => { if (e.key === 'Enter' && game && !e.repeat) { down(); up?.(); } }); };
press('bZap', () => { game.firing = true; game.fireT = 0; }, () => { game.firing = false; }); press('bRaise', () => game.raise()); press('bStorm', () => game.bigStorm()); press('bDragon', () => game.callDragon()); press('bJump', () => game.jump());
const orders = () => { game.follow = !game.follow; ui.say(game.follow ? 'Come back, bone buddies!' : 'CHAAARGE!', 1.2); game.hud(); }; press('bArmy', orders);
const DIR = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
addEventListener('keydown', e => { unlockAudio(); if (e.code === 'Escape' && ['play', 'paused'].includes(now)) return show(now === 'play' ? 'paused' : 'play'); if (now !== 'play' || !game) return; if (DIR[e.code]) { keys.add(e.code); e.preventDefault(); } if (e.repeat) return; if (e.code === 'Space') { e.preventDefault(); game.jump(); } if (e.code === 'KeyJ') { game.firing = true; game.fireT = 0; } if (e.code === 'KeyK') game.raise(); if (e.code === 'KeyL') game.bigStorm(); if (e.code === 'KeyI') game.callDragon(); if (e.code === 'KeyF') orders(); });
addEventListener('keyup', e => { keys.delete(e.code); if (e.code === 'KeyJ' && game) game.firing = false; });
function keyMove() { if (walk || !game) return; let x = 0, z = 0; for (const k of keys) { x += DIR[k][0]; z += DIR[k][1]; } const n = Math.hypot(x, z) || 1; game.moveX = x / n; game.moveZ = z / n; }
for (const t of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(t, e => e.preventDefault());
document.addEventListener('touchend', unlockAudio, { passive: true });
document.addEventListener('visibilitychange', () => { sleepAudio(document.hidden); if (document.hidden && now === 'play') show('paused'); });

// ---------- title scene ----------
const GRAVES = [[5.8, 11.2], [-4, 6.5], [1, 5], [10, 7.5]], calm = matchMedia('(prefers-reduced-motion:reduce)');
function setTitle() {
  buildLevel(VILLAGES[1], { heads: false }); const put = (n, h, x, z, face = 1, dir = 1) => { const s = new Cutout(n, h, { face, person: !['haunted', 'candleshop', 'tower', 'tent', 'grave'].includes(n) }); s.dir = dir; s.set(x, 0, z); return { s, n, x, z, p: Math.random() * 6 }; };
  put('haunted', 9, -9, -8); put('candleshop', 7, 13, -9); put('tower', 11, 3, -13); put('tent', 7.500, -1, -11); for (const [x, z] of GRAVES) put('grave', 1.8, x, z);
  document.body.classList.add('haunt'); // menus turn slightly see-through while the graveyard is behind them
  const hero = put('hero_cast', 6.2, 5.6, 5.6); const g = new Glow(0xb07bff, 7, { opacity: .8 }); g.set(7.400, 6.4, 5.8); new Glow(0xb07bff, 20, { ground: true, opacity: .5 }).set(5.6, 0, 6);
  titleSet = { t: 0, fly: null, flyT: 9, next: .5, strike: 0, claps: [], wake: .9, turn: 0, hero, g, spirits: GRAVES.map(([x, z], i) => ({ s: new Spirit(2.9 + i * .3), x, z, t: -1 })), gang: [put('skeleton', 2.7, 1.6, 7.4), put('zombie', 2.8, 9.6, 6.2, 1, -1), put('ghost', 2.7, -1.6, 4.6), put('bonzo', 3, 12, 4.2, 1, -1), put('hound', 1.9, 3.2, 9)] };
}
function titleTick(dt) {
  const T = titleSet; T.t += dt; for (const q of T.gang) { q.s.show(q.n + ['_a', '', '_b', ''][Math.floor(T.t * 4 + q.p) % 4]); q.s.pose(T.t * 6 + q.p, .8, 0, T.t + q.p); q.s.lean = Math.sin(T.t * 4 + q.p) * .03; q.s.set(q.x, Math.abs(Math.sin(T.t * 4 + q.p)) * .25, q.z); } T.hero.s.squash = 1 + Math.sin(T.t * 2) * .012; T.hero.s.pose(0, 0, Math.sin(T.t * 1.3) * .05, T.t); T.hero.s.set(5.6, 0, 5.6); T.g.size(6 + Math.sin(T.t * 11));
  T.g.set(7.4, 6 + T.g.s * .1, 5.8); const loud = !['load', 'won', 'lost', 'paused'].includes(now);
  // Lightning: every other strike hits the staff, the rest land out in the village and rumble in late. Never more than two flashes a strike.
  if ((T.next -= dt) <= 0) {
    const near = T.strike++ % 2 === 0, c = BOLT_COLORS[save.color][1], x = -14 + Math.random() * 30, glare = calm.matches ? .2 : near ? 1 : .55; T.next = 4 + Math.random() * 3.5;
    const hit = k => { if (near) bolt([7 + Math.random() * 8 - 4, 17, 1], [7.4, 5.9, 5.8], c, .17, .5); else bolt([x + 3, 26, -16], [x, 0, -16], c, .2, .45); boom(glare * k, near && !calm.matches ? .45 * k : 0); };
    hit(1); T.claps.push([.4, () => hit(.6)], [near ? .06 : .9, () => { if (loud) sfx(near ? 'crack' : 'rumble', 2); }]);
  }
  for (const c of T.claps) c[0] -= dt; for (const c of T.claps.filter(q => q[0] <= 0)) c[1](); T.claps = T.claps.filter(q => q[0] > 0);
  // Now and then the Bone Dragon flies over the rooftops.
  if (!T.fly && (T.flyT -= dt) <= 0) { T.fly = { s: new Cutout('dragon', 6.5, { person: true, shadow: 0 }), t: 0, d: Math.random() > .5 ? 1 : -1 }; if (loud) sfx('roar'); }
  if (T.fly) { const f = T.fly; f.t += dt; const u = f.t / 5.5; f.s.dir = f.d; f.s.show(['dragon', 'dragon_a', 'dragon_b', 'dragon_a'][Math.floor(f.t * 6) % 4]); f.s.pose(f.t * 5, .5, 0, f.t); f.s.set(4 + f.d * (u - .5) * 62, 5.4 + Math.sin(u * 6) * .6, -15); if (u >= 1) { f.s.kill(); T.fly = null; T.flyT = 14 + Math.random() * 8; } }
  // Ghosts take turns climbing out of the graves, drifting up and fading away.
  if ((T.wake -= dt) <= 0) { const q = T.spirits[T.turn++ % T.spirits.length]; T.wake = 2.6 + Math.random() * 1.6; if (q.t < 0) { q.t = 0; q.face = Math.random() > .5 ? 1 : -1; burst(q.x, .2, q.z + .3, 0x8dffcf, 22, 2.4, .4, 1.5, -1.2); if (loud) sfx('ghost', 1); } }
  for (const q of T.spirits) if (q.t >= 0) { q.t += dt; const u = q.t / 7.5; if (u >= 1) { q.t = -1; q.s.set(q.x, -9, q.z, 0); continue; } const up = Math.min(1, q.t / 2.2), y = -q.s.h * (1 - up * (2 - up)) + Math.max(0, q.t - 1.6) ** 1.5 * .55; q.s.set(q.x + Math.sin(q.t * 1.5) * .5 * up, y, q.z + .25, .85 * Math.min(1, q.t * 2, (1 - u) * 2.6), Math.sin(q.t * 1.9) * .12, q.face); }
}

// ---------- go! ----------
let last = 0; function loop(t) {
  requestAnimationFrame(loop); const raw = (t - last) / 1000, dt = Math.min(.05, raw || .016); last = t; const playing = now === 'play' && game; if (playing) { watchSpeed(raw); keyMove(); tips(dt); game.update(dt); }
  if (sayT > 0 && (sayT -= dt) <= 0) $('say').classList.remove('on'); if (titleSet) titleTick(dt);
  const still = !playing && !titleSet; frame(still ? 0 : dt, game ? game.me.x : innerWidth > innerHeight ? Math.min(4, (innerWidth / innerHeight - 1.1) * 3.6) : 4, game ? game.me.z : 6.5, playing);
}
applyOpts(); window.__sky = { stats, save, show, start };
initWorld(canvas, p => { $('loadBar').style.width = p * 100 + '%'; }).then(() => { // Phones only allow sound after a tap, so this button is what lets the music start with the title.
  $('loadBar').parentNode.hidden = $('loadText').hidden = true; $('wake').hidden = false; $('wake').onclick = () => { setTitle(); show('title'); requestAnimationFrame(loop); }; }).catch(e => { console.error(e); $('load').querySelector('p').textContent = 'Oh no, the game could not start. Close it and open it again.'; });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
