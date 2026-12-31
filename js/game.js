// The rules of the game: Voltmoor, his army, the villagers, homes, bosses and candy.
import { Cutout, Glow, MAP, bolt, boom, burst, spark, buildLevel } from './world.js';
import { UNDEAD, FOES, BOSSES, VILLAGES, difficulty, BOLT_COLORS } from './data.js';
import { sfx, play } from './audio.js';

const rand = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const SHOTS = { wisp: { color: 0xb8a0ff, size: 1.5, speed: 10 }, ember: { color: 0xff9a3d, size: 2, speed: 9 }, pie: { map: 'pie', size: .8, speed: 9 }, snowball: { map: 'snowball', size: 1.3, speed: 9 },
  bubble: { map: 'ball', color: 0x9adfff, size: 1.3, speed: 7 }, cannon: { map: 'ball', color: 0x6d6a85, size: 1.2, speed: 10 }, gumdrop: { map: 'ball', color: 0xff86c0, size: 1.2, speed: 9 }, rock: { map: 'ball', color: 0x9a8fc4, size: 1.4, speed: 9 },
  cog: { map: 'ball', color: 0xe0a04a, size: 1.2, speed: 10 }, magic: { color: 0x6fb4ff, size: 1.7, speed: 9 }, spore: { color: 0xd98bff, size: 1.6, speed: 8 }, sun: { color: 0xffd45a, size: 1.9, speed: 10 } };
// Which painted pose to show: a full walk is one step, feet together, other step, feet together.
const WALK = ['_a', '', '_b', ''], stepOf = w => WALK[Math.round(w / (Math.PI / 2)) % 4];

export class Game {
  constructor(index, level, save, ui) {
    this.i = index; this.v = VILLAGES[index]; this.d = level; this.k = difficulty(level, index); this.save = save; this.ui = ui; this.mods = save.mods; const up = save.up;
    buildLevel(this.v, this.mods);
    this.t = 0; this.over = false; this.units = []; this.foes = []; this.shots = []; this.candy = []; this.graves = []; this.rings = []; this.later = []; this.boss = null;
    this.got = 0; this.poofs = 0; this.raised = 0; this.falls = 0; this.gold = 0; this.lives = this.k.lives; this.follow = false; this.moveX = 0; this.moveZ = 0; this.firing = false;
    this.cap = (8 + up.army * 3) * (this.mods.horde ? 2 : 1); this.boltDmg = (20 + up.bolt * 7) * (this.mods.giant ? 1.5 : 1); this.chain = up.chain; this.energyMax = 5; this.energy = 5; this.storm = 25; this.souls = 0; this.dragon = null; this.champ = false;
    const big = this.mods.giant ? 1.75 : 1;
    this.me = { me: true, x: 0, z: 14, y: 0, vy: 0, r: .6 * big, hp: 100 + up.heart * 25, max: 100 + up.heart * 25, spr: new Cutout('hero', 3.5, { person: true }), walk: 0, lag: 0, cast: 0, safe: 0, down: 0 };
    this.me.spr.scale = big; this.aura = new Glow(this.color(), 9, { ground: true, opacity: .4 }); this.tip = new Glow(this.color(), 2.6, { opacity: .8 });
    this.homes = this.v.homes.map(([spr, x, z, h, tough]) => this.addHome(spr, x, z, h, 95 * tough));
    this.tower = this.addHome('tower', 0, -45, 11, 1); this.tower.tower = true; this.beam = new Glow(0xffd83b, 12, { ground: true, opacity: .35 }); this.beam.set(0, 0, -44.6);
    for (const [x, z] of [[-6, 11], [6, 11], [-10, 14], [10, 14], [-5, 17], [5, 17], [-14, 10], [14, 10]]) this.addGrave(x, z);
    for (let [x, z] of [[-4, -1], [5, -9], [-8, -12], [8, -24], [-4, -20], [-8, -28], [6, -35], [-4, -34], [17, -40]]) { for (const h of this.homes) if (Math.abs(h.z - z) < 3.2 && Math.abs(h.x - x) < h.r + 1.6) x = h.x + (x >= h.x ? 1 : -1) * (h.r + 1.8); this.addGrave(clamp(x, -19, 19), z); }
    const spots = [[-19, 17], [19, 18], [-19, -9], [19, -8], [-19, -29], [19, -27], [-19, -46], [19, -46]].sort(() => Math.random() - .5);
    this.golds = spots.slice(0, 3).map(([x, z]) => { const s = new Cutout('jacks', 1.7, { tint: 0xffe14a }); s.set(x, 0, z); const g = new Glow(0xffe14a, 5, { ground: true, opacity: .7 }); g.set(x, 0, z); return { x, z, s, g }; });
    for (let i = 0; i < this.k.startFoes; i++) this.addFoe(pick(this.v.foes), rand(-15, 15), rand(-40, -5));
    this.spawnT = this.k.spawnEvery; play(this.v.song); this.hud();
  }
  color() { return this.mods.rainbow ? `hsl(${Math.floor(Math.random() * 360)} 100% 68%)` : BOLT_COLORS[this.save.color][1]; }
  after(t, fn) { this.later.push({ t, fn }); }
  addHome(spr, x, z, h, hp) { const s = new Cutout(spr, h, { shadow: 1.2 }); s.set(x, 0, z); hp *= this.k.homeHp; const g = new Glow(0xffb84d, h * 1.1, { ground: true, opacity: .3 }); g.set(x, 0, z + 1.4); return { home: true, x, z, h, hp, max: hp, r: Math.min(2.6, s.w * .4), spr: s, glow: g, shake: 0, dead: false }; }
  addGrave(x, z, kind, temp = 0) {
    const s = new Cutout('grave', temp ? 1.2 : 1.8, { shadow: .8 }); s.set(x, 0, z); const g = new Glow(0x8dff6a, 3.4, { ground: true, opacity: .8 }); g.set(x, 0, z + .3);
    this.graves.push({ x, z, s, g, kind: kind || this.randomUndead(), ready: true, t: 0, temp });
  }
  randomUndead() { const ok = Object.entries(UNDEAD).filter(([, u]) => u.need <= this.save.beaten); let r = Math.random() * ok.reduce((a, [, u]) => a + u.odds, 0); for (const [k, u] of ok) if ((r -= u.odds) <= 0) return k; return 'skeleton'; }
  body(def, x, z, face, scale = 1) { const s = new Cutout(def.spr, def.h, { face, person: true }); s.scale = scale; return { def, x, z, y: 0, vy: 0, kx: 0, kz: 0, r: (def.r || .55) * scale, cd: rand(.2, 1), walk: rand(0, 6), lunge: 0, strike: 0, bend: 0, spr: s, slot: Math.random() * 6.28, dir: 0 }; }
  addFoe(kind, x, z, hop = false) { const d = FOES[kind], tiny = this.mods.tiny ? .55 : 1, f = this.body(d, x, z, -1, tiny); Object.assign(f, { foe: true, kind, hp: d.hp * this.k.foeHp, dmg: d.dmg * this.k.foeDmg, hx: x, hz: z, awake: hop }); f.max = f.hp; if (hop) { f.vy = 6; f.y = .2; } this.foes.push(f); return f; }

  // ---------- Voltmoor's powers ----------
  zap(target, point) {
    const m = this.me; if (this.over || m.down) return; if (this.energy < 1 && !this.mods.endless) { sfx('empty', .25); return; }
    if (!target && !point) target = this.aim(); m.cast = .34; m.kick = 1; if (!this.mods.endless) this.energy -= 1; const c = this.color(), from = this.staff();
    if (!target && !point) { bolt(from, [from[0] + rand(-3, 3), 16, from[2] - 4], c, .08); boom(.35, .1); sfx('zap'); return; }
    const x = target ? target.x : point[0], z = target ? target.z : point[1], y = target ? (target.home ? target.h * .5 : 1.2 + (target.y || 0)) : 0; m.spr.dir = x >= m.x ? 1 : -1;
    bolt(from, [x, y, z + .2], c, .1); bolt([x + rand(-3, 3), 17, z - 3], [x, y, z + .2], c, .07); boom(.45, .25); sfx('zap'); burst(x, y, z + .3, c, 14, 7, .55, .5);
    if (!target) { for (const f of this.enemies()) if (Math.hypot(f.x - x, f.z - z) < 2.4) this.hurt(f, this.boltDmg * .7, m); this.tryRaise(x, z, 1.6); return; }
    this.hurt(target, this.boltDmg, m); let prev = target; const done = new Set([target]);
    for (let i = 0; i < this.chain; i++) { const n = this.nearest(prev, this.enemies().filter(f => !done.has(f)), 6.5); if (!n) break; done.add(n); bolt([prev.x, 1.4, prev.z + .2], [n.x, 1.3, n.z + .2], c, .06); this.hurt(n, this.boltDmg * .6, m); prev = n; }
  }
  staff() { const s = this.me.spr, k = s.scale, [x, y] = { hero_x: [.82, 3.4], hero_a: [1.34, 2.85], hero_b: [.7, 3.05] }[s.name] || [.64, 2.95]; return [this.me.x + s.dir * x * k, this.me.y + y * k, this.me.z + .25]; }
  aim() { const m = this.me; return this.nearest(m, this.enemies(), 13) || this.nearest(m, this.homes.filter(h => !h.dead), 15) || (this.tower.open && !this.tower.dead && dist(m, this.tower) < 18 ? this.tower : null); }
  enemies() { return this.boss && this.boss.hp > 0 ? [...this.foes, this.boss] : this.foes; }
  nearest(a, list, max) { let b = null, bd = max; for (const o of list) { const d = dist(a, o) - (o.home ? o.r : 0); if (d < bd) { bd = d; b = o; } } return b; }
  raise() { const m = this.me; if (this.over || m.down) return; m.cast = .5; const n = this.tryRaise(m.x, m.z, 7); if (!n) { this.ui.say(this.units.length >= this.cap ? 'Your army is full!' : 'Find a grave with a green glow!'); sfx('empty', .2); } }
  tryRaise(x, z, rad) {
    let n = 0; for (const g of this.graves) if (g.ready && Math.hypot(g.x - x, g.z - z) < rad) {
      if (this.units.length >= this.cap) break; g.ready = false; g.t = 13; g.g.mesh.visible = false; n++; const k = g.kind; this.after(n * .09, () => this.addUndead(k, g.x + rand(-.3, .3), g.z + .9)); g.kind = this.randomUndead(); if (g.temp) g.temp = .8;
    } if (n) { sfx('raise'); boom(.15, .3); this.soul(n * 1.5); } return n;
  }
  addUndead(kind, x, z) {
    const d = UNDEAD[kind], u = this.body(d, x, z, 1); Object.assign(u, { kind, hp: d.hp * (1 + this.save.up.bones * .3), dmg: d.dmg * (1 + this.save.up.bones * .12), rise: 1 }); u.max = u.hp; this.units.push(u); this.raised++;
    burst(x, .3, z + .3, 0x8dff6a, 16, 4, .5, .8); bolt([x + rand(-2, 2), 15, z - 2], [x, 0, z], this.color(), .05); if (!this.save.met.includes(kind)) { this.save.met.push(kind); this.ui.say(`New friend: ${d.name}!`, 2.6); }
  }
  bigStorm() {
    const m = this.me; if (this.over || m.down || this.storm < 100) { sfx('empty', .2); if (this.storm < 100) this.ui.say('Storm is still charging. Zap more!'); return; }
    this.storm = 0; m.cast = 2.2; m.safe = 2.5; this.ui.say('MEGA STORM!'); sfx('thunder'); const n = 10 + this.save.up.storm * 4;
    for (let i = 0; i < n; i++) this.after(.1 + i * (2.1 / n), () => {
      const near = [...this.enemies(), ...this.homes.filter(h => !h.dead)].filter(o => dist(o, m) < 17), t = near.length && Math.random() < .85 ? pick(near) : null, x = t ? t.x : m.x + rand(-11, 11), z = t ? t.z : m.z + rand(-12, 5), c = this.color();
      bolt([x + rand(-4, 4), 19, z - 4], [x, 0, z], c, .17, .34); boom(.8, .55); sfx(i % 4 ? 'zap' : 'thunder', .04); burst(x, .4, z, c, 18, 8, .6, .6); for (const o of [...near]) if (Math.hypot(o.x - x, o.z - z) < 3 + (o.home ? o.r : 0)) this.hurt(o, this.boltDmg * 1.5, m);
    });
    for (const g of this.graves) if (!g.temp) g.t = Math.min(g.t, 1);
  }
  // The second power. Souls fly to the staff from every villager you or your army bonk. A full jar wakes the Bone Dragon.
  soul(n) { if (this.dragon) return; const was = this.souls; this.souls = Math.min(100, this.souls + n); if (was < 100 && this.souls >= 100) { this.ui.say('The BONE DRAGON is awake! Tap him!', 3); sfx('roar'); } }
  callDragon() {
    const m = this.me; if (this.over || m.down || this.dragon || this.souls < 100) { sfx('empty', .2); if (this.souls < 100 && !this.dragon) this.ui.say('The dragon needs more souls. Bonk villagers!'); return; }
    const lv = this.save.up.dragon; this.souls = 0; m.cast = 1.4; m.safe = 2.5; this.ui.say('RISE, BONE DRAGON!', 1.2); sfx('roar'); boom(.7, .9);
    const spr = new Cutout('dragon', 7.4, { person: true, shadow: 1 }); spr.mat.fog = false; this.dragon = { spr, t: 0, pass: -1, passes: 3 + (lv >= 3) + (lv >= 5), dmg: this.boltDmg * (2.4 + lv * .35), glow: new Glow(0x9a6bff, 13, { ground: true, opacity: .6 }), hit: new Set(), fire: 0 };
    for (const u of this.units) { u.hp = u.max; burst(u.x, 1.4, u.z + .2, 0x9dffcf, 6, 3, .4, .8, -1); }
  }
  flyDragon(dt) {
    const d = this.dragon, m = this.me, T = 1.7; if (!d) return; d.t += dt; const p = Math.floor(d.t / T), u = d.t / T - p;
    if (p >= d.passes) { d.spr.kill(); d.glow.kill(); this.dragon = null; return; }
    if (p !== d.pass) { d.pass = p; d.hit.clear(); d.dir = p % 2 ? -1 : 1; d.x0 = m.x; const near = this.nearest(m, [...this.enemies(), ...this.homes.filter(h => !h.dead)], 24); d.z = near ? clamp(near.z + 1, m.z - 15, m.z + 3) : m.z - 5 - p; if (p) sfx('roar'); sfx('flap'); }
    const x = d.x0 + d.dir * (u - .5) * 50, y = 5.3 + Math.sin(u * Math.PI) * -.6 + Math.sin(d.t * 5) * .3, s = d.spr, fx = x + d.dir * 5.5; s.dir = d.dir; s.show(['dragon', 'dragon_a', 'dragon_b', 'dragon_x'][Math.floor(d.t * 7) % 4]); s.lean = d.dir * Math.cos(u * Math.PI) * -.1; s.pose(d.t * 6, .5, 0, d.t * 2); s.set(x, y, d.z + .6); d.glow.set(fx, 0, d.z);
    if ((d.fire -= dt) <= 0) { d.fire = .045; sfx('fire', .22); boom(.12, .3); const mx = x + d.dir * 6.1, my = y + 2.9; for (let i = 0; i < 6; i++) spark(mx, my + rand(-.2, .2), d.z + .7, d.dir * rand(33, 44), rand(-19, -8), rand(-2, 2), pick([0xb07bff, 0x7dffe0, 0xe9d6ff, 0x8a4dff]), rand(.7, 1.5), rand(.22, .42), 0);
      for (let i = 0; i < 3; i++) spark(fx + rand(-1.2, 1.2), .15, d.z + rand(-1.6, 1.8), rand(-.5, .5), rand(1.5, 4), 0, pick([0x9a5cff, 0x7dffe0, 0xc9a0ff]), rand(.6, 1.3), rand(.5, 1), -1); }
    for (const o of [...this.enemies(), ...this.homes.filter(h => !h.dead), ...(this.tower.open && !this.tower.dead ? [this.tower] : [])]) if (!d.hit.has(o) && Math.abs(o.x - fx) < 3 + (o.home ? o.r : 0) && Math.abs(o.z - d.z) < 4 + (o.home ? 1.5 : 0)) { d.hit.add(o); burst(o.x, 1.2, o.z + .4, 0x9a6bff, 12, 6, .7, .6, 2); this.hurt(o, d.dmg, { x: x, z: d.z }); }
  }
  jump() { const m = this.me; if (m.y <= .01 && !m.down) { m.vy = this.mods.moon ? 13 : 8.4; m.y = .02; sfx('jump'); } }

  // ---------- bonks ----------
  hurt(o, dmg, by) {
    if (o.dead || o.hp <= 0 || this.over) return;
    if (o.me) { if (o.safe > 0 || o.down) return; o.hp -= dmg; o.safe = .5; o.spr.hit(); sfx('hurt'); boom(0, .35); if (o.hp <= 0) this.fall(); return; }
    if (o.home) {
      if (o.tower && !o.open) return; o.hp -= dmg; o.shake = .25; o.spr.hit(); if (by?.me) this.charge(2.5); burst(o.x + rand(-1, 1), rand(1, 3), o.z + .6, 0xffb066, 4, 4, .35, .5);
      o.pops ??= 3; if (!o.tower && o.hp > 0 && o.hp < o.max * o.pops * .25) { o.pops--; this.addFoe(pick(this.v.foes), o.x + rand(-1, 1), o.z + 2.2, true); } if (o.hp <= 0) this.topple(o); return;
    }
    o.hp -= dmg; o.spr.hit(); o.awake = true; if (by?.me) this.charge(4); if (by && !o.isBoss) { const d = Math.max(.1, dist(o, by)), k = by.me ? 6 : (by.def?.knock || 1.4); o.kx = (o.x - by.x) / d * k; o.kz = (o.z - by.z) / d * k; }
    if (o.hp > 0) return;
    o.gone = true;
    if (o.foe) { this.poofs++; this.charge(3); const [sx, sy, sz] = this.staff(); for (let i = 0; i < 7; i++) spark(o.x + rand(-.4, .4), 1.6, o.z + .3, (sx - o.x) / .7 + rand(-1, 1), (sy - 1.6) / .7 + rand(0, 1.5), (sz - o.z) / .7, 0x7dffe0, .6, .7, 0); this.soul(o.champ ? 25 : 5); sfx('poof'); burst(o.x, 1.3, o.z, 0xffffff, 16, 4, .7, .6, 1); this.ui.float(pick(['EEK!', 'POOF!', 'YIKES!', 'BOO!', 'ZOINK!']), o.x, 3, o.z); this.drop(o.x, o.z, o.champ ? 10 : 2); if (this.graves.filter(g => g.temp).length < 8 && Math.random() < .6) this.addGrave(clamp(o.x, -19, 19), o.z, null, 24); }
    else if (o.isBoss) this.bossDown(o);
    else { sfx('clack'); burst(o.x, 1, o.z, 0xe9ddff, 12, 5, .5, .6); }
  }
  charge(n) { const was = this.storm; this.storm = Math.min(100, this.storm + n); if (was < 100 && this.storm >= 100) { this.ui.say('Your STORM is ready!'); sfx('gold'); } }
  drop(x, z, n) { n = Math.round(n * this.k.candy * (this.mods.candy ? 3 : 1)); while (n-- > 0 && this.candy.length < 70) { const s = new Cutout('corn', .75, { shadow: .8 }); this.candy.push({ x, z, y: 1, vx: rand(-4, 4), vz: rand(-3, 3), vy: rand(4, 8), s, t: 0 }); } }
  topple(h) {
    h.dead = true; h.fall = 1; sfx('crash'); boom(.3, .8); h.glow.kill(); this.charge(8); for (let i = 0; i < 26; i++) spark(h.x + rand(-2, 2), rand(.3, h.h * .7), h.z + 1, rand(-4, 4), rand(1, 6), rand(0, 3), pick([0x9a86b8, 0xffb066, 0x6f5f8e]), rand(.6, 1.3), rand(.6, 1.4), 5);
    if (h.tower) { this.win(); return; } this.soul(8); this.drop(h.x, h.z + 2, 7); const left = this.homes.filter(q => !q.dead).length;
    if (!this.champ && left && left <= this.homes.length / 2) {   // halfway through, a giant-sized villager turns up
      this.champ = true; const k = this.v.foes[0]; this.after(1.8, () => { if (this.over) return; const f = this.addFoe(k, clamp(h.x, -14, 14), h.z + 2, true); f.spr.scale *= 1.65; f.r *= 1.6; f.hp = f.max = f.hp * 7; f.dmg *= 1.5; f.champ = true; f.vy = 9; sfx('slam'); boom(.3, .7); this.ui.say(`Look out! A GIANT ${FOES[k].name}!`, 2.6); }); }
    if (left) this.ui.say(left === 1 ? 'One more home!' : `CRASH! ${left} to go!`); else { this.ui.say('Uh oh... somebody BIG is coming!', 2.4); sfx('bell'); this.after(2.6, () => this.bossIn()); } this.hud();
  }
  bossIn() {
    const d = BOSSES[this.v.boss], b = this.body(d, 0, clamp(this.me.z - 12, -40, -8), -1, this.mods.tiny ? .6 : 1); Object.assign(b, { isBoss: true, hp: d.hp * this.k.bossHp, dmg: d.dmg * this.k.foeDmg, awake: true, rest: 3, move: 0, vy: 9, y: 9, r: 1.3 }); b.max = b.hp; this.boss = b;
    play(this.v.bossSong || 'boss'); sfx(this.v.boss === 'ringo' ? 'laugh' : 'slam'); boom(.4, .9); this.ui.bossIntro(d);
  }
  bossDown(b) { sfx('thunder'); sfx('poof'); boom(1, 1); burst(b.x, 2.5, b.z, 0xffd83b, 50, 9, .8, 1.2, 4); this.drop(b.x, b.z, 16); for (const f of [...this.foes]) this.hurt(f, 9999); this.tower.open = true; this.tower.hp = this.tower.max = 90 * this.k.homeHp; this.ui.say('Now zap the BELL TOWER!', 3.5); play(this.v.song); this.hud(); }
  fall() {
    const m = this.me; m.hp = 0; m.down = 2.6; this.falls++; this.lives--; sfx('lose'); burst(m.x, 1.5, m.z, this.color(), 30, 6, .7, 1);
    if (this.lives <= 0) { this.over = true; this.after(1.8, () => this.ui.lose(this)); } else this.ui.say(this.lives === Infinity ? 'Bonk! The storm puts you back together!' : `Bonk! ${this.lives} ${this.lives === 1 ? 'try' : 'tries'} left!`, 2.4); this.hud();
  }
  win() {
    this.over = true; this.me.safe = 99; sfx('win'); sfx('bell'); const s = new Glow(0xffd83b, 5); this.shard = { s, y: 3 }; for (let i = 0; i < 9; i++) this.after(.2 + i * .28, () => { const x = this.me.x + rand(-9, 9), z = this.me.z - rand(1, 9); bolt([x, 19, z], [x, 0, z], this.color(), .13, .4); boom(.6, .3); if (i % 3 === 0) sfx('thunder'); });
    for (const c of this.candy) { this.got++; c.s.kill(); } this.candy = []; this.after(3.2, () => this.ui.win(this));
  }
  get stars() { return 1 + (this.falls <= 1 ? 1 : 0) + (this.gold >= 3 ? 1 : 0); }
  shoot(o, t, kind, dmg, foe, lead = 0) { const s = SHOTS[kind], g = new Glow(s.color || 0xffffff, s.size, { map: s.map || 'glow', solid: !!s.map }), d = Math.max(1, dist(o, t)), T = d / s.speed, tx = t.x + lead, y0 = 1.4 * (o.isBoss ? 1.8 : 1) + (o.y || 0); this.shots.push({ x: o.x, y: y0, z: o.z + .1, vx: (tx - o.x) / T, vz: (t.z - o.z) / T, vy: 5 * T + (1.1 - y0) / T, t: 0, T, g, kind, dmg, foe }); }
  ring(x, z, r, wait, dmg) { const g = new Glow(0xff5a3c, r * 2, { ground: true, map: 'ring', opacity: .8, solid: true }); g.set(x, 0, z); this.rings.push({ x, z, r, t: wait, max: wait, dmg, g }); }

  // ---------- one tick ----------
  update(dt) {
    this.t += dt; for (const l of [...this.later]) if ((l.t -= dt) <= 0) { this.later.splice(this.later.indexOf(l), 1); l.fn(); }
    this.updateMe(dt); for (const u of this.units) this.think(u, dt); for (const f of this.foes) this.think(f, dt); if (this.boss && this.boss.hp > 0) this.think(this.boss, dt);
    this.flyDragon(dt); this.spread(dt); this.updateBits(dt); this.seeThrough();
    for (const list of [this.units, this.foes]) for (let i = list.length - 1; i >= 0; i--) if (list[i].gone) { list[i].spr.kill(); list.splice(i, 1); } if (this.boss?.gone) { this.boss.spr.kill(); this.boss = null; }
    if (!this.over && !this.boss && !this.tower.open) { this.spawnT -= dt; const homes = this.homes.filter(h => !h.dead); if (this.spawnT <= 0 && homes.length) { this.spawnT = this.k.spawnEvery * rand(.8, 1.2); if (this.foes.length < this.k.maxFoes) { const h = pick(homes); this.addFoe(pick(this.v.foes), h.x + rand(-1, 1), h.z + 2, true); } } }
    if ((this.hudT = (this.hudT || 0) - dt) <= 0) { this.hudT = .1; this.hud(); }
  }
  // Anything big standing in front of Voltmoor turns see-through so he never gets lost.
  seeThrough() {
    const m = this.me; for (const o of [...this.homes, this.tower, ...this.units, ...this.enemies()]) { const s = o.spr, h = s.h * s.scale, dz = o.z - m.z, hide = h > 3 && !o.dead && dz > .2 && dz < h * 1.9 && Math.abs(o.x - m.x) < s.w * s.scale * .5 + 1; if (s.mat.transparent !== hide) { s.mat.transparent = hide; s.mat.alphaToCoverage = !hide; s.mat.alphaTest = hide ? .2 : .45; s.mat.needsUpdate = true; } s.mat.opacity = hide ? .5 : 1; }
  }
  updateMe(dt) {
    const m = this.me, s = m.spr; m.safe -= dt; m.cast -= dt; this.energy = Math.min(this.energyMax, this.energy + dt * (1.5 + this.save.up.bolt * .12));
    if (m.down > 0) { s.show('hero'); s.pose(0, 0, 0, this.t); s.lean = Math.min(1.5, s.lean + dt * 5); s.set(m.x, 0, m.z); if (!this.over && (m.down -= dt) <= 0) { m.down = 0; m.x = clamp(m.x, -14, 14); m.z = Math.min(16, m.z + 7); m.hp = m.max; m.safe = 3; s.lean = 0; bolt([m.x, 18, m.z - 2], [m.x, 0, m.z], this.color(), .2, .5); boom(.8, .5); sfx('thunder'); } return; }
    m.hp = Math.min(m.max, m.hp + this.k.regen * dt);
    const len = Math.hypot(this.moveX, this.moveZ), go = len > .12 && !this.over; if (go) { const v = 7.4 * Math.min(1, len) / len; m.x += this.moveX * v * dt; m.z += this.moveZ * v * dt; if (Math.abs(this.moveX) > .15) s.dir = this.moveX > 0 ? 1 : -1; m.walk += dt * 9.5 * Math.min(1, len + .25); if (Math.floor(m.walk / Math.PI) !== m.step) { m.step = Math.floor(m.walk / Math.PI); if (m.y <= 0) for (let i = 0; i < 3; i++) spark(m.x - s.dir * .3, .1, m.z + .1, -s.dir * rand(0, 1.5), rand(.5, 1.6), 0, 0xb9a6d6, .32, .4, 3); } }
    this.walls(m); if (m.y > 0 || m.vy > 0) { m.vy -= (this.mods.moon ? 13 : 22) * dt; m.y += m.vy * dt; if (m.y <= 0) { m.y = m.vy = 0; burst(m.x, .1, m.z, 0xb9a6d6, 6, 3, .4, .4); if (this.mods.moon) boom(0, .2); } }
    if (this.firing) { this.fireT = (this.fireT || 0) - dt; if (this.fireT <= 0) { this.fireT = this.mods.endless ? .14 : .26; this.zap(); } } else this.fireT = 0;
    s.show(m.cast > 0 ? 'hero_x' : m.y > .3 ? 'hero_a' : go ? 'hero' + stepOf(m.walk) : 'hero'); const dance = this.mods.disco ? Math.sin(this.t * 9) * .12 : 0; m.kick = Math.max(0, (m.kick || 0) - dt * 5); m.lag += ((go ? 1 : 0) - m.lag) * Math.min(1, dt * 9);
    s.pose(m.walk * 2, m.lag, m.lag * .12 + (m.cast > 0 ? m.kick * .3 - .06 : 0), this.t); s.lean = go ? s.dir * -.03 : dance; s.squash = m.y > 0 ? 1 + clamp(m.vy, -4, 6) * .012 : 1 - m.kick * .04; s.mesh.visible = !(m.safe > 0 && m.safe < 90 && Math.sin(this.t * 40) > .4 && m.safe < 3 && m.cast <= 0);
    s.set(m.x, m.y + (go && m.y <= 0 ? Math.abs(Math.sin(m.walk)) * .16 : 0), m.z); const [x, y, z] = this.staff(); this.tip.size((m.cast > 0 ? 3.6 : 2.2) + Math.sin(this.t * 13) * .25); this.tip.set(x, y + .1 + this.tip.s * .06, z + .1); this.aura.set(m.x, 0, m.z);
    if (Math.random() < dt * 9) spark(x, y, z, rand(-1, 1), rand(0, 2), 0, this.color(), .3, .6, 0);
  }
  think(o, dt) {
    const s = o.spr, d = o.def, mine = !o.foe && !o.isBoss; o.cd -= dt; o.lunge = Math.max(0, o.lunge - dt * 4); o.strike -= dt;
    if (o.rise > 0) { o.rise -= dt * 1.5; const k = Math.max(0, o.rise); s.show(d.spr + (k < .3 ? '_x' : Math.sin(k * 18) > 0 ? '_a' : '_b')); s.pose(k * 30, 1.6, 0, this.t); s.lean = Math.sin(k * 20) * .07; if (Math.random() < dt * 14) spark(o.x + rand(-.7, .7), .1, o.z + .3, rand(-1.5, 1.5), rand(2, 4), .5, 0x6a5240, .45, .5); s.set(o.x, -d.h * k * k * (3 - 2 * k) + Math.sin(Math.min(1, (1 - k) * 1.2) * Math.PI) * .25, o.z); return; }
    o.x += o.kx * dt; o.z += o.kz * dt; o.kx *= 1 - 5 * dt; o.kz *= 1 - 5 * dt;
    if (o.y > 0 || o.vy > 0) { o.vy -= 20 * dt; o.y += o.vy * dt; if (o.y <= 0) { o.y = o.vy = 0; if (o.isBoss) { sfx('slam'); boom(.2, .9); } } }
    let t = null, reach = d.range * (s.scale || 1), gx = o.x, gz = o.z; const m = this.me;
    if (!this.over) {
      if (mine) { t = this.nearest(o, this.enemies(), this.follow ? 6 : 15); if (t && this.follow && dist(t, m) > 10) t = null; if (!t && !this.follow) t = this.nearest(o, this.homes.filter(h => !h.dead), 60) || (this.tower.open && !this.tower.dead ? this.tower : this.nearest(o, this.enemies(), 90)); }
      else { t = this.nearest(o, this.units.filter(u => !(u.rise > 0)), o.awake ? 14 : 7); if (!m.down && dist(o, m) < (t ? dist(o, t) + (o.isBoss ? 5 : 1) : o.awake ? 22 : 9)) t = m; if (t) o.awake = true; }
    }
    if (o.isBoss) { o.rest -= dt; if (o.rest <= 0 && t) { o.rest = this.k.bossRest; this.bossMove(o, t); } }
    const gap = t ? dist(o, t) - (t.home ? t.r : t.r * .5) : 0; let run = false;
    if (t && gap > reach) { gx = t.x; gz = t.z + (t.home ? 1.2 : 0); run = true; } else if (!t && mine) { gx = m.x + Math.cos(o.slot) * 3.4; gz = m.z + 1 + Math.sin(o.slot) * 2.2; run = Math.hypot(gx - o.x, gz - o.z) > .8; } else if (!t) { if ((o.wt = (o.wt || 0) - dt) < 0) { o.wt = rand(2, 5); o.wx = o.hx + rand(-4, 4); o.wz = o.hz + rand(-3, 3); } gx = o.wx ?? o.x; gz = o.wz ?? o.z; run = Math.hypot(gx - o.x, gz - o.z) > .6; }
    if (t) s.dir = t.x >= o.x ? 1 : -1;
    if (run && !(o.hold > 0)) { const D = Math.hypot(gx - o.x, gz - o.z) || 1, v = d.speed * (t || mine ? 1 : .4) * (mine && !t && D > 7 ? 1.7 : 1); let dx = (gx - o.x) / D, dz = (gz - o.z) / D; const q = this.steer(o, dx, dz, t); dx += q[0]; dz += q[1]; const n = Math.hypot(dx, dz) || 1; o.x += dx / n * v * dt; o.z += dz / n * v * dt; o.walk += dt * (6 + v); if (!t && Math.abs(gx - o.x) > .3) s.dir = gx > o.x ? 1 : -1; }
    o.hold = (o.hold || 0) - dt;
    if (t && gap <= reach + .2 && o.cd <= 0 && !(o.hold > 0) && o.y <= 0) {
      o.cd = d.cd * rand(.85, 1.15); o.lunge = 1; o.strike = o.isBoss ? .5 : .34; if (mine) this.soul(.35); const dmg = o.dmg;
      if (d.shot && !o.isBoss) { this.shoot(o, t.home ? { x: t.x, z: t.z + .5, r: 1 } : t, d.shot, dmg, !mine); } else { sfx(mine ? 'clack' : 'bonk', .09); if (!(t.me && m.y > 1)) this.hurt(t, dmg, o); if (d.splash) { boom(0, .2); for (const f of [...this.enemies()]) if (f !== t && dist(f, t) < d.splash) this.hurt(f, dmg * .6, o); } }
    }
    this.walls(o); const hop = d.bouncy ? 2.2 : 1, dance = this.mods.disco ? Math.sin(this.t * 9 + o.slot) * .14 : 0; const painted = mine || o.isBoss, hit = o.strike > 0, moving = run && !(o.hold > 0);
    if (painted) s.show(d.spr + (hit || o.y > 1 ? '_x' : d.float ? ['', '_a', '', '_b'][Math.floor(this.t * 3.4 + o.slot) % 4] : moving ? stepOf(o.walk) : ''));
    o.bend += (((hit ? .3 : 0) + (moving ? .1 : 0) + o.lunge * .35 - (o.hold > 0 && o.y <= 0 ? .2 : 0)) - o.bend) * Math.min(1, dt * 14);
    s.pose(painted ? o.walk * 2 : o.walk, moving || d.float ? 1 : .15, o.bend, this.t + o.slot, painted ? 0 : moving ? 1 : 0); s.lean = (moving ? Math.sin(o.walk) * .03 : dance) - s.dir * o.lunge * (painted ? .1 : .24); s.squash = 1 - o.lunge * .07 + clamp(o.vy, -5, 8) * .008;
    s.set(o.x + s.dir * o.lunge * .45, o.y + (d.float ? d.float + Math.sin(this.t * 3 + o.slot) * .2 : run ? Math.abs(Math.sin(o.walk)) * .17 * hop : 0), o.z);
  }
  steer(o, dx, dz, t) { let ax = 0, az = 0; for (const h of this.homes) if (!h.dead && h !== t) { const x = o.x - h.x, z = o.z - h.z, D = Math.hypot(x, z), R = h.r + o.r + 1.2; if (D < R && dx * -x + dz * -z > 0) { const side = dx * z - dz * x > 0 ? 1 : -1; ax += -z / D * -side * 1.2; az += x / D * -side * 1.2; } } return [ax, az]; }
  bossMove(o, t) {
    const mv = o.def.moves[o.move++ % o.def.moves.length]; o.lunge = 1; o.strike = 1.1;
    if (mv === 'slam') { o.hold = 1.3; o.vy = 11; o.y = .1; this.ring(t.x, t.z, 3.6, 1.15, o.dmg * 1.8); o.kx = (t.x - o.x) * 2.4; o.kz = (t.z - o.z) * 2.4; this.ui.float('JUMP!', t.x, 4, t.z); }
    if (mv === 'volley') { o.hold = 1; for (let i = 0; i < 5; i++) this.after(i * .16, () => { if (o.hp > 0 && !this.over) { this.shoot(o, t, o.def.shot, o.dmg * .8, true, (i - 2) * 1.6); sfx('jump', .1); } }); }
    if (mv === 'summon') { o.hold = .8; sfx('laugh'); for (let i = 0; i < 2; i++) if (this.foes.length < this.k.maxFoes + 2) { this.addFoe(o.def.helper, o.x + (i ? 2.5 : -2.5), o.z + 1, true); burst(o.x + (i ? 2.5 : -2.5), 1, o.z + 1, 0xffd23b, 14, 5); } }
    if (mv === 'rain') { o.hold = 1.2; sfx('laugh'); this.ui.float('LOOK UP!', t.x, 4, t.z); for (let i = 0; i < 5; i++) this.after(i * .28, () => { if (!(o.hp > 0) || this.over) return; const x = clamp(t.x + (i ? rand(-5, 5) : 0), -19, 19), z = t.z + (i ? rand(-3.5, 3.5) : 0), c = SHOTS[o.def.shot]?.color || 0xffb066; this.ring(x, z, 2.3, 1.15, o.dmg * 1.1); for (let q = 0; q < 6; q++) spark(x + rand(-.4, .4), 13 + q * .5, z, 0, -11.5, 0, c, 1.1, 1.15, 0); }); }
    if (mv === 'dash') { o.hold = .75; this.ring(o.x, o.z, 2.2, .7, 0); this.ui.float('HERE I COME!', o.x, 5, o.z); this.after(.75, () => { if (!(o.hp > 0) || this.over) return; const D = Math.max(1, dist(o, t)); o.hold = .7; o.strike = .8; o.kx = (t.x - o.x) / D * 30; o.kz = (t.z - o.z) / D * 30; sfx('jump'); boom(0, .4); for (let i = 1; i < 6; i++) this.after(i * .11, () => { burst(o.x, .3, o.z, 0xb9a6d6, 8, 4, .6, .5); if (o.hp > 0) for (const q of [this.me, ...this.units]) if (dist(o, q) < 2.3 && (q.y || 0) < .8 && !(o.bumped ??= new Set()).has(q)) { o.bumped.add(q); this.hurt(q, o.dmg * 1.4, o); } }); this.after(.8, () => { o.bumped = null; }); }); }
  }
  walls(o) { for (const h of [...this.homes, this.tower]) if (!h.dead) { const dx = o.x - h.x, dz = (o.z - h.z) * 1.25, D = Math.hypot(dx, dz), R = h.r * .85 + o.r * .6; if (D < R && D > .001) { o.x = h.x + dx / D * R; o.z = h.z + dz / D * R / 1.25; } } o.x = clamp(o.x, MAP.x0, MAP.x1); o.z = clamp(o.z, MAP.z0 + 1, MAP.z1 - 1); }
  spread(dt) { const all = [...this.units, ...this.enemies()]; for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j], dx = a.x - b.x, dz = a.z - b.z, R = (a.r + b.r) * .95, q = dx * dx + dz * dz; if (q < R * R && q > 1e-5) { const D = Math.sqrt(q), p = (R - D) / D * Math.min(.5, 7 * dt), wa = b.r / (a.r + b.r); a.x += dx * p * wa; a.z += dz * p * wa; b.x -= dx * p * (1 - wa); b.z -= dz * p * (1 - wa); } } }
  updateBits(dt) {
    const m = this.me;
    for (const h of [...this.homes, this.tower]) { if (h.shake > 0) { h.shake -= dt; h.spr.lean = Math.sin(this.t * 60) * .025; h.spr.set(h.x + Math.sin(this.t * 70) * .1, 0, h.z); if (h.shake <= 0 && !h.dead) { h.spr.lean = 0; h.spr.set(h.x, 0, h.z); } }
      if (h.fall > 0) { h.fall -= dt * 1.3; h.spr.lean = (1 - h.fall) * .22 + Math.sin(this.t * 50) * .02; h.spr.set(h.x, -h.h * (1 - Math.max(0, h.fall)), h.z); if (h.fall <= 0) { h.spr.mesh.visible = false; if (h.spr.sh) h.spr.sh.visible = false; const r = new Cutout('rubble', h.tower ? 3.4 : 2.7); r.set(h.x, 0, h.z); if (!h.tower) { const s = new Cutout('chest', 1.3); s.set(h.x + 2, 0, h.z + 1); } } } }
    for (const g of [...this.graves]) { if (g.temp) { g.temp -= dt; if (g.temp <= 0) { g.s.kill(); g.g.kill(); this.graves.splice(this.graves.indexOf(g), 1); continue; } } if (!g.ready && !g.temp && (g.t -= dt) <= 0) { g.ready = true; g.g.mesh.visible = true; } if (g.ready) g.g.mat.opacity = .55 + Math.sin(this.t * 4 + g.x) * .3; }
    for (const s of [...this.shots]) { s.t += dt; s.vy -= 10 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.g.set(s.x, s.y + s.g.s / 2, s.z); if (s.kind === 'wisp' || s.kind === 'ember') if (Math.random() < .5) spark(s.x, s.y, s.z, 0, .5, 0, SHOTS[s.kind].color, .4, .4, 0);
      const list = s.foe ? (m.down ? this.units : [m, ...this.units]) : [...this.enemies(), ...this.homes.filter(h => !h.dead), ...(this.tower.open ? [this.tower] : [])]; let hit = null; if (s.t > .12) for (const o of list) if (!(o.rise > 0) && Math.hypot(o.x - s.x, o.z - s.z) < (o.home ? o.r + .6 : o.r + .45) && s.y < (o.home ? 4 : 2.6) + (o.y || 0) && s.y > (o.y || 0) - .3) { hit = o; break; }
      if (hit || s.y < 0) { if (hit) this.hurt(hit, s.dmg, { x: s.x - s.vx, z: s.z - s.vz }); sfx(s.foe ? 'splat' : 'bonk', .08); burst(s.x, Math.max(.2, s.y), s.z, SHOTS[s.kind].color || 0xfff3cf, 9, 4, .45, .4); s.g.kill(); this.shots.splice(this.shots.indexOf(s), 1); } }
    for (const r of [...this.rings]) { r.t -= dt; r.g.size(r.r * 2 * (1 - .5 * r.t / r.max)); r.g.mat.opacity = .5 + Math.sin(this.t * 24) * .3; if (r.t <= 0) { r.g.kill(); this.rings.splice(this.rings.indexOf(r), 1); sfx('slam'); boom(.2, 1); burst(r.x, .3, r.z, 0xffb066, 30, 9, .7, .7); if (r.dmg) for (const o of [m, ...this.units]) if (dist(o, r) < r.r && (o.y || 0) < .7) this.hurt(o, r.dmg, { x: r.x, z: r.z }); } }
    for (const c of [...this.candy]) { c.t += dt; const D = dist(c, m); if (c.t > .55 && !m.down) { const pull = D < 5.5 || c.t > 4 ? 15 : 0; if (pull) { c.x += (m.x - c.x) / (D || 1) * pull * dt; c.z += (m.z - c.z) / (D || 1) * pull * dt; } if (D < 1.1) { this.got++; sfx('candy', .06); c.s.kill(); this.candy.splice(this.candy.indexOf(c), 1); continue; } } if (c.y > 0 || c.vy > 0) { c.vy -= 20 * dt; c.y = Math.max(0, c.y + c.vy * dt); if (c.y > 0) { c.x += c.vx * dt; c.z += c.vz * dt; } } c.s.lean = Math.sin(c.t * 5) * .2; c.s.set(c.x, c.y + .15 + Math.sin(c.t * 4) * .08, c.z); }
    for (const g of this.golds) if (!g.found) { g.g.mat.opacity = .5 + Math.sin(this.t * 5) * .3; if (Math.random() < dt * 5) spark(g.x + rand(-1, 1), rand(.2, 2), g.z + .3, 0, 1, 0, 0xffe14a, .4, .8, 0); if (dist(g, m) < 1.9) { g.found = true; g.s.kill(); g.g.kill(); this.gold++; this.got += 10; sfx('gold'); burst(g.x, 1, g.z, 0xffe14a, 30, 7, .6, 1); this.ui.say(this.gold === 3 ? 'All 3 golden pumpkins!' : `Golden pumpkin! ${this.gold} of 3`); this.hud(); } }
    if (this.shard) { this.shard.y += dt * 1.6; this.shard.s.size(5 + Math.sin(this.t * 8)); this.shard.s.set(0, this.shard.y + 2, -44); }
  }
  hud() { this.ui.hud(this); }
}
