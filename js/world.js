// The 3D pop-up-book world: painted cut-outs standing on a real 3D ground, plus lightning, sparks and weather.
import * as THREE from '../vendor/three.module.min.js';
export const MAP = { x0: -21, x1: 21, z0: -33, z1: 20 };
const NAMES = ['hero', 'hero_cast', 'skeleton', 'zombie', 'ghost', 'bonzo', 'hound', 'giant', 'farmer', 'pan', 'baker', 'guard', 'clown', 'knight',
  'barnaby', 'wick', 'ringo', 'frosta', 'mayor', 'cottage', 'barn', 'windmill', 'haunted', 'candleshop', 'tower', 'tent', 'funhouse', 'popcorn',
  'cabin', 'igloo', 'watch', 'keep', 'gate', 'smithy', 'grave', 'tree', 'jacks', 'crypt', 'fence', 'pine', 'rubble', 'chest', 'corn'];
const GROUNDS = ['ground_grass', 'ground_carnival', 'ground_snow', 'ground_cobble', 'sky'];
const TILT = -.24, PITCH = .47;
export const tex = {};
let renderer, scene, camera, ground, path, sky, amb = new THREE.Color(), baseAmb = new THREE.Color(1, 1, 1), flash = 0, shake = 0, disco = false, time = 0;
const mats = new Set(), camPos = new THREE.Vector3(), camDir = new THREE.Vector3();
let level = new THREE.Group(), ratio = 1, slow = 0, weather = null, bigHeads = false;

export async function initWorld(canvas, progress) {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  ratio = Math.min(window.devicePixelRatio || 1, 2);
  scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x2c2147, 30, 78);
  camera = new THREE.PerspectiveCamera(48, 1, .5, 220);
  const loader = new THREE.TextureLoader(); let done = 0; const all = [...NAMES, ...GROUNDS];
  await Promise.all(all.map(async n => {
    const t = await loader.loadAsync(new URL(`../assets/${n}.webp`, import.meta.url).href);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (n.startsWith('ground')) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(17, 17); }
    tex[n] = t; progress(++done / all.length);
  }));
  makeTextures();
  ground = new THREE.Mesh(new THREE.PlaneGeometry(170, 170).rotateX(-Math.PI / 2), track(new THREE.MeshBasicMaterial({ map: tex.ground_grass })));
  ground.position.z = -10; scene.add(ground);
  sky = new THREE.Mesh(new THREE.PlaneGeometry(210, 140), new THREE.MeshBasicMaterial({ map: tex.sky, fog: false })); sky.position.set(0, 44, -98); scene.add(sky);
  scene.add(level); makeBolts(); makeParticles();
  addEventListener('resize', resize); resize();
}
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.fov = w > h ? 46 : 62; camera.updateProjectionMatrix();
}
const dot = (stops, size = 64) => { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), r = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); stops.forEach(([p, col]) => r.addColorStop(p, col)); g.fillStyle = r; g.fillRect(0, 0, size, size); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
function makeTextures() {
  tex.glow = dot([[0, 'rgba(255,255,255,1)'], [.3, 'rgba(255,255,255,.45)'], [1, 'rgba(255,255,255,0)']]);
  tex.shadow = dot([[0, 'rgba(0,0,0,.55)'], [.6, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,0)']]);
  tex.pie = dot([[0, '#fffdf2'], [.55, '#fff3cf'], [.6, '#d98d3a'], [.88, '#a85c1e'], [.92, 'rgba(60,25,10,1)'], [1, 'rgba(60,25,10,0)']]);
  tex.snowball = dot([[0, '#fff'], [.75, '#cfe0ff'], [.9, '#6f86c9'], [1, 'rgba(60,70,130,0)']]);
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,.28)'; g.fill(); tex.ring = new THREE.CanvasTexture(c);
}
const track = (m, tint = 0xffffff) => { m.userData.tint = new THREE.Color(tint); m.userData.hit = 0; mats.add(m); return m; };

const plane = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0);
const headPlane = (() => { const g = new THREE.PlaneGeometry(1, 1, 8, 10).translate(0, .5, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = Math.max(0, Math.min(1, (y - .5) / .18)); p.setX(i, p.getX(i) * (1 + .7 * k)); p.setY(i, y + Math.max(0, y - .55) * .75); } return g; })();
const flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
const shadowMat = () => shadowMat.m ??= new THREE.MeshBasicMaterial({ map: tex.shadow, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
const statics = {};

// A painted cut-out. own=true gives it its own material so it can flash and fade.
export class Cutout {
  constructor(name, h, { face = 1, own = true, shadow = 1, tint = 0xffffff, person = false } = {}) {
    this.name = name; this.h = h; this.native = face; this.dir = face; this.own = own; this.stretch = 1; this.squash = 1; this.lean = 0; this.scale = 1;
    const make = () => track(new THREE.MeshBasicMaterial({ map: tex[name], alphaTest: .45, alphaToCoverage: true, side: THREE.DoubleSide }), tint);
    this.mat = own ? make() : (statics[name + tint] ??= make());
    this.mesh = new THREE.Mesh(person && bigHeads ? headPlane : plane, this.mat); this.mesh.rotation.order = 'XYZ'; level.add(this.mesh);
    if (shadow) { this.sh = new THREE.Mesh(flat, shadowMat()); this.shw = shadow; level.add(this.sh); }
    this.set(0, 0, 0);
  }
  get w() { const i = tex[this.name].image; return this.h * i.width / i.height; }
  show(name) { if (name !== this.name) { this.name = name; this.mat.map = tex[name]; } }
  set(x, y, z) {
    const s = this.scale, w = this.w * s; this.mesh.position.set(x, y, z); this.mesh.scale.set(w * this.dir * this.native * this.stretch, this.h * s * this.squash, 1); this.mesh.rotation.set(TILT, 0, this.lean);
    if (this.sh) { const k = Math.min(w, this.h * s) * .85 * this.shw / (1 + Math.max(0, y) * .25); this.sh.position.set(x, .03, z + .05); this.sh.scale.set(k, 1, k * .5); this.sh.visible = y > -this.h * s * .6; }
  }
  hit() { this.mat.userData.hit = 1; }
  kill() { level.remove(this.mesh); if (this.sh) level.remove(this.sh); if (this.own) { mats.delete(this.mat); this.mat.dispose(); } }
}
export class Glow {
  constructor(color, size, { ground = false, map = 'glow', opacity = 1, solid = false } = {}) {
    this.mat = new THREE.MeshBasicMaterial({ map: tex[map], color, transparent: true, opacity, depthWrite: false, fog: false, blending: solid ? THREE.NormalBlending : THREE.AdditiveBlending });
    this.mesh = new THREE.Mesh(ground ? flat : plane, this.mat); this.ground = ground; this.size(size); if (!ground) this.mesh.rotation.x = -PITCH * .8; level.add(this.mesh);
  }
  size(s) { this.s = s; this.mesh.scale.set(s, this.ground ? 1 : s, this.ground ? s : 1); }
  set(x, y, z) { this.mesh.position.set(x, this.ground ? .06 + y : y - this.s / 2, z); }
  kill() { level.remove(this.mesh); this.mat.dispose(); }
}
// A see-through ghost for the title scene. Below y = 0 the ground hides it, so it seems to climb out of the grave.
export class Spirit {
  constructor(h) { this.h = h; this.mat = new THREE.MeshBasicMaterial({ map: tex.ghost, color: 0xc9ffe9, transparent: true, opacity: 0, depthWrite: false, fog: false }); this.mesh = new THREE.Mesh(plane, this.mat); level.add(this.mesh); }
  set(x, y, z, alpha, lean = 0, face = 1) { const i = tex.ghost.image; this.mesh.position.set(x, y, z); this.mesh.scale.set(this.h * i.width / i.height * face, this.h, 1); this.mesh.rotation.set(TILT, 0, lean); this.mat.opacity = alpha; }
}

export function buildLevel(v, mods) {
  scene.remove(level); level = new THREE.Group(); scene.add(level);
  for (const m of [...mats]) if (m !== ground.material) { mats.delete(m); m.dispose(); } for (const k in statics) delete statics[k];
  baseAmb.set(v.amb); scene.fog.color.set(v.fog); sky.material.color.set(v.amb).lerp(new THREE.Color(1, 1, 1), .3); ground.material.map = tex[v.ground]; weather = v.weather; disco = !!mods.disco; bigHeads = !!mods.heads; flash = shake = 0;
  let seed = 7 + v.id.length * 31; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // trodden path from the graveyard to the bell tower, and a dark yard under each home
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), W = 64, px = x => (x + W / 2) / W * S, pz = z => (z + 40) / W * S; g.lineCap = 'round';
  g.filter = 'none'; for (const [w, a] of [[46, .1], [34, .13], [22, .16]]) { g.strokeStyle = v.id === 'snow' ? `rgba(120,130,190,${a})` : `rgba(214,170,120,${a})`; g.lineWidth = w; g.beginPath(); g.moveTo(px(0), pz(20)); g.bezierCurveTo(px(-6), pz(6), px(8), pz(-10), px(0), pz(-30)); g.stroke(); }
  for (const [, x, z] of v.homes) { const r = g.createRadialGradient(px(x), pz(z), 0, px(x), pz(z), 44); r.addColorStop(0, 'rgba(20,8,30,.5)'); r.addColorStop(1, 'rgba(20,8,30,0)'); g.fillStyle = r; g.fillRect(px(x) - 44, pz(z) - 44, 88, 88); }
  const pt = new THREE.CanvasTexture(c); pt.colorSpace = THREE.SRGBColorSpace; path = new THREE.Mesh(new THREE.PlaneGeometry(W, W).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: pt, transparent: true, depthWrite: false })); path.position.set(0, .015, -8); level.add(path);
  // forest edge
  const put = (n, h, x, z) => { const s = new Cutout(n, h, { own: false, face: rnd() > .5 ? 1 : -1 }); s.dir = 1; s.set(x, 0, z); };
  const size = { tree: 7, pine: 7.5, jacks: 2, crypt: 4.4 };
  for (let z = MAP.z0; z < MAP.z1 + 2; z += 4.4) for (const s of [-1, 1]) { const n = v.trees[Math.floor(rnd() * 3)]; put(n, size[n] * (.8 + rnd() * .5), s * (MAP.x1 + 1.5 + rnd() * 3), z + rnd() * 2); put(v.trees[0], size[v.trees[0]] * (1 + rnd() * .4), s * (MAP.x1 + 8 + rnd() * 5), z + rnd() * 3); }
  for (let x = -30; x <= 30; x += 4.2) if (Math.abs(x) > 1) { put(v.trees[0], size[v.trees[0]] * (1 + rnd() * .5), x, MAP.z0 - 3 - rnd() * 5); }
  for (let x = -18; x <= 18; x += 5.4) if (Math.abs(x) > 3) put('fence', 1.7, x, 5.2);
  for (const [x, z] of [[-18, 1], [18, 2], [-6, -8], [6, -18], [-7, -26], [18, -27]]) { put('jacks', 1.7, x, z); new Glow(0xff8a2e, 5, { ground: true, opacity: .5 }).set(x, 0, z + .4); }
}

// ---------- lightning ----------
const bolts = []; const SEG = 16, BR = 4, QUADS = (SEG + BR * 5) * 2;
function makeBolts() {
  for (let i = 0; i < 26; i++) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(QUADS * 12), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(QUADS * 12), 3));
    const ix = []; for (let q = 0; q < QUADS; q++) ix.push(q * 4, q * 4 + 1, q * 4 + 2, q * 4 + 2, q * 4 + 1, q * 4 + 3); g.setIndex(ix); const uv = new Float32Array(QUADS * 8); for (let q = 0; q < QUADS; q++) uv.set([0, .5, 1, .5, 0, .5, 1, .5], q * 8); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex.glow, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false, side: THREE.DoubleSide }));
    m.frustumCulled = false; m.visible = false; m.renderOrder = 5; scene.add(m); bolts.push({ m, life: 0 });
  }
}
const A = new THREE.Vector3(), B = new THREE.Vector3(), P = new THREE.Vector3(), D = new THREE.Vector3(), col = new THREE.Color();
function shapeBolt(b) {
  const pos = b.m.geometry.attributes.position, cl = b.m.geometry.attributes.color; let q = 0;
  const quad = (a, c, w0, w1, r, g, bl) => { D.subVectors(c, a); P.crossVectors(D, camDir).normalize(); const o = q * 4; [[a, w0], [a, -w0], [c, w1], [c, -w1]].forEach(([v, w], i) => { pos.setXYZ(o + i, v.x + P.x * w, v.y + P.y * w, v.z + P.z * w); cl.setXYZ(o + i, r, g, bl); }); q++; };
  const strand = (from, to, n, width, jit) => { let prev = from.clone(); const pts = [prev]; for (let i = 1; i <= n; i++) { const t = i / n, p = from.clone().lerp(to, t), k = i === n ? 0 : jit; p.x += (Math.random() - .5) * k; p.y += (Math.random() - .5) * k * .7; p.z += (Math.random() - .5) * k * .3; const w = width * (1 - t * .5); quad(prev, p, w * 7, w * 6.6, b.c.r * .8, b.c.g * .8, b.c.b * .8); quad(prev, p, w * 1.9, w * 1.7, 1, 1, 1); prev = p; pts.push(p); } return pts; };
  const len = b.a.distanceTo(b.b), pts = strand(b.a, b.b, SEG, b.w, Math.min(2.6, .35 + len * .12));
  for (let i = 0; i < BR; i++) { const p = pts[2 + Math.floor(Math.random() * (SEG - 4))], e = p.clone().add(new THREE.Vector3((Math.random() - .5) * len * .5, -Math.random() * len * .22, 0)); strand(p, e, 5, b.w * .4, .5); }
  for (; q < QUADS; q++) for (let i = 0; i < 4; i++) pos.setXYZ(q * 4 + i, 0, -99, 0);
  pos.needsUpdate = cl.needsUpdate = true;
}
export function bolt(from, to, color, width = .09, life = .24) {
  const b = bolts.reduce((x, y) => y.life < x.life ? y : x); b.a = new THREE.Vector3(...from); b.b = new THREE.Vector3(...to); b.c = new THREE.Color(color); b.w = width; b.life = b.max = life; b.t = 0; b.m.visible = true; shapeBolt(b);
}
export function boom(power, shakeAmt = 0) { flash = Math.max(flash, power); shake = Math.max(shake, shakeAmt); }

// ---------- sparks and weather ----------
const MAXP = 900; let pts, pi = 0; const pv = new Float32Array(MAXP * 3), pl = new Float32Array(MAXP), pm = new Float32Array(MAXP), pg = new Float32Array(MAXP);
function makeParticles() {
  const g = new THREE.BufferGeometry(); for (const [n, s] of [['position', 3], ['color', 3], ['size', 1]]) g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(MAXP * s), s));
  pts = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: tex.glow }, k: { value: 1 } },
    vertexShader: 'attribute float size;attribute vec3 color;varying vec3 c;uniform float k;void main(){c=color;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=size*k/max(1.,-p.z);gl_Position=projectionMatrix*p;}',
    fragmentShader: 'uniform sampler2D map;varying vec3 c;void main(){float a=texture2D(map,gl_PointCoord).a;gl_FragColor=vec4(c,smoothstep(.05,.6,a));}' })); pts.frustumCulled = false; pts.renderOrder = 4; scene.add(pts);
}
export function spark(x, y, z, vx, vy, vz, color, size, life, grav = 9) {
  const i = pi = (pi + 1) % MAXP, g = pts.geometry.attributes; g.position.setXYZ(i, x, y, z); col.set(color); g.color.setXYZ(i, col.r, col.g, col.b); g.color.needsUpdate = true;
  pv.set([vx, vy, vz], i * 3); pl[i] = life; pm[i] = life; pg[i] = grav; g.size.array[i] = size; pts.userData[i] = size;
}
export function burst(x, y, z, color, n = 12, speed = 5, size = .5, life = .7, grav = 9) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = speed * (.4 + Math.random() * .8); spark(x, y, z, Math.cos(a) * s, Math.random() * s * 1.1, Math.sin(a) * s * .6, color, size * (.6 + Math.random() * .8), life * (.6 + Math.random() * .7), grav); } }
const CONF = [0xff4d6d, 0xffd23b, 0x5ad1ff, 0x9dff6b, 0xc77dff];
function drizzle(dt, x, z) {
  const R = () => Math.random(), rate = { snow: 45, rain: 90, confetti: 16, ember: 14, firefly: 9 }[weather] || 0; let n = rate * dt; n = Math.floor(n) + (R() < n % 1 ? 1 : 0);
  while (n--) { const px = x + (R() - .5) * 44, pz = z + 8 - R() * 32;
    if (weather === 'snow') spark(px, 13, pz, 1.5 + R(), -3.4, 0, 0xffffff, .26, 4, 0); else if (weather === 'rain') spark(px, 14, pz, 1, -20, 0, 0x8fa4e8, .2, .7, 0);
    else if (weather === 'confetti') spark(px, 12, pz, R() - .5, -2.6, 0, CONF[Math.floor(R() * 5)], .24, 4.5, 0); else if (weather === 'ember') spark(px, 0, pz, R() - .5, .9 + R(), 0, 0xff9a3d, .22, 3, -.2); else spark(px, .4 + R() * 2, pz, (R() - .5), (R() - .4) * .5, 0, 0xd8ff6a, .26, 2.8, 0); }
}

// ---------- every frame ----------
export function frame(dt, fx, fz, playing) {
  time += dt; const portrait = innerHeight > innerWidth, dist = portrait ? 21 : 19;
  const tx = Math.max(-13, Math.min(13, fx)), tz = Math.max(MAP.z0 + 8, fz);
  camPos.lerp(A.set(tx, 0, tz), playing ? 1 - Math.exp(-6 * dt) : 1); shake = Math.max(0, shake - dt * 1.8); const s = shake * shake * .9;
  camera.position.set(camPos.x + (Math.random() - .5) * s, dist * Math.sin(PITCH) + 1.6 + (Math.random() - .5) * s, camPos.z + dist * Math.cos(PITCH) - 1.5); camera.rotation.set(-PITCH + .09, 0, 0);
  camera.getWorldDirection(camDir); sky.position.x = camPos.x * .85; sky.position.z = camPos.z - 100;
  flash = Math.max(0, flash - dt * 3.2);
  amb.copy(baseAmb); if (disco) { col.setHSL(time * .35 % 1, .75, .62); amb.lerp(col, .6); } amb.addScalar(flash * .85);
  for (const m of mats) { const u = m.userData; m.color.copy(u.tint).multiply(amb); if (u.hit > 0) { m.color.addScalar(u.hit * 1.4); u.hit = Math.max(0, u.hit - dt * 6); } }
  for (const b of bolts) if (b.life > 0) { b.life -= dt; b.t += dt; if (b.t > .05) { b.t = 0; shapeBolt(b); } b.m.material.opacity = Math.max(0, b.life / b.max); if (b.life <= 0) b.m.visible = false; }
  if (playing) drizzle(dt, camPos.x, camPos.z);
  const g = pts.geometry.attributes, p = g.position.array; pts.material.uniforms.k.value = renderer.domElement.height * 1.2;
  for (let i = 0; i < MAXP; i++) if (pl[i] > 0) { pl[i] -= dt; pv[i * 3 + 1] -= pg[i] * dt; p[i * 3] += pv[i * 3] * dt; p[i * 3 + 1] += pv[i * 3 + 1] * dt; p[i * 3 + 2] += pv[i * 3 + 2] * dt; g.size.array[i] = pl[i] <= 0 ? 0 : pts.userData[i] * Math.min(1, pl[i] / pm[i] * 2); }
  g.position.needsUpdate = g.size.needsUpdate = true;
  renderer.render(scene, camera);
}
// Quietly lowers sharpness on slower devices so it stays smooth.
export function watchSpeed(raw) { if (raw > .024 && raw < .2) slow++; else slow = Math.max(0, slow - 1); if (slow > 90 && ratio > 1) { ratio = Math.max(1, ratio - .35); slow = 0; resize(); } }
export function toScreen(x, y, z) { P.set(x, y, z).project(camera); return P.z < 1 ? [(P.x + 1) / 2 * innerWidth, (1 - P.y) / 2 * innerHeight] : null; }
const ray = new THREE.Raycaster(), V2 = new THREE.Vector2(), floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
export function toGround(sx, sy) { V2.set(sx / innerWidth * 2 - 1, 1 - sy / innerHeight * 2); ray.setFromCamera(V2, camera); return ray.ray.intersectPlane(floor, B) ? [B.x, B.z] : null; }
export const stats = () => ({ calls: renderer.info.render.calls, ratio, w: renderer.domElement.width, h: renderer.domElement.height, mats: mats.size });
