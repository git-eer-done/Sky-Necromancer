// Spooky music and sound effects, all made live with Web Audio (no sound files, works offline).
let ac, master, musicBus, sfxBus, echo, noiseBuf, timer = null, song = null, step = 0, nextT = 0, wanted = null;
const on = { music: true, sfx: true };
const SCALES = { harm: [0, 2, 3, 5, 7, 8, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], desert: [0, 1, 4, 5, 7, 8, 10], sweet: [0, 2, 4, 5, 7, 8, 11], magic: [0, 2, 4, 6, 7, 9, 11], fire: [0, 1, 3, 6, 7, 8, 11] };

// Tunes are written as scale steps: 0 = home note, 7 = one octave up, "." = hold/rest, "|" = bar line.
const SONGS = {
  // The necromancer's theme for the menus: a slow graveyard choir, a tolling bell, a heartbeat and wind.
  title: { bpm: 66, beats: 4, root: 50, lead: 'choir', bass: 'crypt', chords: [0, 0, 5, 4, 0, 3, 4, 4, 5, 3, 0, 4, 5, 1, 4, 0],
    mel: '4 . . . 5 . 4 .|2 . . . . . 1 2|2 . . . 5 . 7 .|6 . . . 4 . . .|7 . . . 8 . 9 .|10 . 9 . 7 . 5 .|6 . . . 8 . 6 .|4 . . . . . . .|9 . . . 7 . 5 .|10 . . . 7 . 5 .|7 . 4 . 2 . 4 .|6 . . . . . 4 .|5 . 7 . 9 . 7 .|8 . 5 . 3 . 1 .|4 . 6 . 8 . 6 .|7 . . . . . . .' },
  hollow: { bpm: 92, beats: 4, root: 57, lead: 'box', bass: 'creep', pad: true, chords: [0, 0, 5, 4, 0, 3, 4, 0],
    mel: '7 . 4 . 9 . 8 7|4 . . 2 4 . . .|5 . 7 . 9 . 7 5|6 . . 8 6 . 4 .|7 . 4 . 9 . 11 9|10 . 8 . 5 . 7 .|6 7 8 . 6 . 4 .|7 . . . . . . .' },
  candle: { bpm: 80, beats: 4, root: 52, lead: 'wail', bass: 'creep', pad: true, chords: [0, 3, 0, 4, 5, 3, 4, 0],
    mel: '7 . . . 8 . 7 .|5 . . . . . 3 .|4 . . . 7 . 6 .|4 . . . . . . .|9 . . . 7 . 5 .|8 . . . 5 . 7 .|6 . . . 8 . 6 .|7 . . . . . . .' },
  carnival: { bpm: 138, beats: 3, root: 55, lead: 'calliope', bass: 'waltz', chords: [0, 0, 4, 4, 3, 0, 4, 0],
    mel: '7 . 6 7 9 .|11 . 9 . 7 .|8 . 7 8 6 .|4 . 6 . 8 .|10 . 8 . 5 .|9 8 7 . 4 .|6 7 8 . 6 .|7 . 4 . 7 .' },
  snow: { bpm: 72, beats: 4, root: 59, lead: 'glass', bass: 'drone', pad: true, chords: [0, 5, 3, 0, 5, 3, 4, 0],
    mel: '4 . 7 . 9 . . .|. . 7 . 5 . . .|3 . 5 . 7 . 10 .|9 . . . . . 7 .|12 . . . 9 . 7 .|10 . . . 7 . 5 .|6 . 8 . 11 . . .|7 . . . . . . .' },
  castle: { bpm: 104, beats: 4, root: 50, lead: 'organ', bass: 'march', drum: true, chords: [0, 0, 3, 4, 0, 5, 4, 0],
    mel: '0 . 4 4 7 . 4 .|9 . 8 7 6 . 4 .|5 . 3 5 7 . 5 .|6 . 4 6 8 . . .|7 . 7 8 9 . 7 .|5 . 7 9 12 . 9 .|8 . 6 . 4 . 6 .|7 . . . 0 . . .' },
  // ----- the ten faraway lands -----
  // swamp: a lazy, squelchy bassoon stomp with frogs joining in
  swamp: { bpm: 88, beats: 4, root: 53, scale: 'dorian', lead: 'reed', bass: 'stomp', extra: 'frogs', chords: [0, 0, 3, 0, 6, 3, 4, 0],
    mel: '4 . 2 . 0 . 2 3|4 . 4 5 4 . . .|3 . 5 . 7 . 5 3|2 . . 1 0 . . .|6 . 8 . 6 . 4 .|5 . 3 . 5 . 7 .|8 7 6 . 4 . 6 .|7 . . 4 0 . . .' },
  // pirate: a rolling 6/8 sea shanty on the squeezebox
  pirate: { bpm: 176, beats: 3, root: 52, scale: 'minor', lead: 'squeeze', bass: 'waltz', drum: 'jig', chords: [0, 0, 6, 6, 0, 0, 4, 0, 2, 2, 6, 6, 5, 6, 0, 0],
    mel: '4 . . . 4 5|4 . 2 . 0 .|3 . . . 3 4|3 . 1 . -1 .|4 . . . 4 5|7 . 6 . 5 .|4 . 5 . 6 .|7 . . . . .|9 . . . 9 8|9 . 7 . 4 .|8 . . . 8 7|8 . 6 . 3 .|7 . . . 7 6|8 . 6 . 3 4|7 . . . . .|. . 4 . 4 .' },
  // tomb: a snake-charmer tune over hand drums
  tomb: { bpm: 100, beats: 4, root: 50, scale: 'desert', lead: 'reed', bass: 'camel', extra: 'hand', chords: [0, 0, 1, 0, 0, 3, 1, 0],
    mel: '7 . 8 7 6 . 5 .|4 . . 5 4 3 2 .|5 . 6 5 4 . 3 .|4 . . . . . 2 3|7 . 9 8 7 . 8 .|10 . 9 8 7 . 5 .|8 7 6 5 5 4 3 1|0 . . . . . . .' },
  // sugar: a wind-up ice-cream-van tune that keeps slipping into the wrong key
  sugar: { bpm: 126, beats: 4, root: 60, scale: 'sweet', lead: 'toy', bass: 'oompah', chords: [0, 0, 4, 4, 3, 0, 4, 0],
    mel: '4 . 2 4 7 . 4 .|5 4 2 . 0 . . .|3 . 1 3 6 . 3 .|4 3 1 . 4 . . .|5 . 7 5 3 . 5 .|4 . 7 4 2 . 4 .|3 4 5 6 8 . 6 .|7 . 4 . 7 . . .' },
  // mine: hammers and marimba, deep underground
  mine: { bpm: 112, beats: 4, root: 48, scale: 'minor', lead: 'marimba', bass: 'march', extra: 'anvil', drum: true, chords: [0, 0, 5, 6, 0, 3, 6, 0],
    mel: '7 7 . 9 . 7 . 4|7 . 6 . 4 . . .|5 5 . 7 . 9 . 7|8 . 6 . 3 . . .|7 7 . 9 . 11 . 9|10 . 9 . 7 . 5 .|6 . 8 . 10 . 8 .|7 . 4 . 0 . . .' },
  // shroom: a floating waltz for gnomes
  shroom: { bpm: 116, beats: 3, root: 57, scale: 'magic', lead: 'flute', bass: 'waltz', pad: true, chords: [0, 1, 0, 4, 5, 1, 4, 0],
    mel: '4 . . 5 4 .|8 . . . 5 .|7 . 6 . 4 .|6 . . . . .|9 . . 8 7 .|8 . 5 . 3 .|4 . 6 . 8 .|7 . . . . .' },
  // books: a busy harpsichord, like someone sneaking round a library
  books: { bpm: 104, beats: 4, root: 55, scale: 'harm', lead: 'harpsi', bass: 'walk', chords: [0, 4, 0, 3, 5, 0, 4, 0],
    mel: '0 2 4 7 4 2 4 .|1 4 6 8 6 4 6 .|7 9 7 4 2 4 0 .|3 5 7 10 7 5 3 .|9 7 5 7 9 . 5 .|7 4 2 4 7 . 4 .|8 6 4 6 8 10 8 6|7 . . . 0 . . .' },
  // clock: tick, tock, tick, tock
  clock: { bpm: 132, beats: 4, root: 58, scale: 'dorian', lead: 'toy', bass: 'pulse', extra: 'ticks', chords: [0, 0, 3, 3, 6, 6, 0, 4],
    mel: '7 . 7 4 . 4 7 .|9 . 8 . 7 . . .|5 . 5 3 . 3 5 .|7 . 5 . 3 . . .|6 . 6 8 . 8 10 .|8 . 6 . 3 . . .|4 . 7 . 9 . 7 .|8 6 4 . 1 . . .' },
  // cinder: brass and big drums on the rim of a volcano
  cinder: { bpm: 138, beats: 4, root: 48, scale: 'fire', lead: 'brass', bass: 'gallop', drum: 'big', chords: [0, 0, 1, 0, 5, 3, 4, 0],
    mel: '7 . . 7 8 . 7 .|4 . . . 3 . 4 .|8 . . 8 9 . 8 .|7 . . . . . . .|9 . . 9 8 . 7 .|10 . . 9 7 . 5 .|6 . 8 . 6 . 4 .|7 . . . . . 4 6' },
  // cloud: the grand finale, with the whole ghost choir
  cloud: { bpm: 124, beats: 4, root: 50, scale: 'minor', lead: 'grand', bass: 'gallop', drum: 'big', pad: true, chords: [0, 5, 2, 6, 0, 5, 3, 4, 5, 6, 0, 0, 5, 6, 4, 0],
    mel: '7 . . . 4 . 7 .|9 . . 8 7 . . .|9 . . . 11 . 9 .|8 . . 7 6 . . .|7 . . . 9 . 11 .|12 . . 11 9 . . .|10 . 9 . 7 . 5 .|8 . . . . . . .|12 . . . 9 . 12 .|13 . . 12 10 . . .|11 . . 9 7 . 9 .|11 . . . . . . .|12 . 11 . 9 . 7 .|8 . 10 . 13 . 10 .|11 . 8 . 6 . 8 .|7 . . . . . . .' },
  // the bosses of the faraway lands
  boss2: { bpm: 154, beats: 4, root: 50, scale: 'fire', lead: 'brass', bass: 'gallop', drum: 'big', pad: true, chords: [0, 0, 1, 1, 5, 5, 4, 4],
    mel: '7 . 7 . 10 . 9 7|7 . 4 . 7 . . .|8 . 8 . 11 . 10 8|8 . 5 . 8 . . .|9 . 12 . 9 . 7 9|12 . 11 . 9 . . .|11 . 8 . 6 . 8 .|11 . 13 . 11 . 8 6' },
  boss: { bpm: 146, beats: 4, root: 48, lead: 'organ', bass: 'march', drum: true, pad: true, chords: [0, 0, 5, 4, 0, 3, 4, 4],
    mel: '7 . 7 8 7 . 4 .|7 . 9 . 8 . 6 .|5 7 9 . 12 . 9 .|11 . 8 . 6 . 4 .|7 9 7 . 9 11 9 .|10 . 8 . 10 . 12 .|11 . 13 . 11 . 8 .|6 . 8 . 11 . 6 .' },
};
for (const s of Object.values(SONGS)) s.notes = s.mel.split('|').flatMap(b => b.trim().split(/\s+/)).map(x => x === '.' ? null : +x);

const hz = m => 440 * 2 ** ((m - 69) / 12);
const deg = (root, d, sc = 'harm') => root + SCALES[sc][((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);

export function unlockAudio() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC();
    master = ac.createDynamicsCompressor(); master.connect(ac.destination);
    musicBus = ac.createGain(); sfxBus = ac.createGain(); musicBus.connect(master); sfxBus.connect(master);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // A big, empty haunted hall
    echo = ac.createConvolver(); const len = ac.sampleRate * 2.4, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); for (let i = 0; i < len; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3; }
    echo.buffer = ir; const wet = ac.createGain(); wet.gain.value = .5; echo.connect(wet); wet.connect(master);
    applyVolumes();
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
  if (wanted && song !== SONGS[wanted]) play(wanted);
}
function applyVolumes() { if (!ac) return; musicBus.gain.setTargetAtTime(on.music ? .5 : 0, ac.currentTime, .05); sfxBus.gain.setTargetAtTime(on.sfx ? .8 : 0, ac.currentTime, .02); }
export function setSound(kind, v) { on[kind] = v; applyVolumes(); }
export function sleepAudio(s) { if (ac) (s ? ac.suspend() : ac.resume()).catch(() => {}); }

export function play(name) {
  if (name === wanted && song === SONGS[name]) return; // already playing: moving between menus must not restart it
  wanted = name; if (!ac) return;
  song = SONGS[name]; step = 0; nextT = ac.currentTime + .08;
  if (!timer) timer = setInterval(tick, 40);
}
function tick() {
  if (!song || ac.state !== 'running') return;
  if (nextT < ac.currentTime - .3) nextT = ac.currentTime + .05;
  const eighth = 30 / song.bpm;
  while (nextT < ac.currentTime + .16) { if (on.music) playStep(song, step, nextT, eighth); step++; nextT += eighth; }
}

function voice(type, f, t, dur, vol, { a = .008, detune = 0, cut = 0, wet = .3, bus = musicBus, vib = 0, slide = 0, hold = false } = {}) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a);
  if (hold) g.gain.setValueAtTime(vol, t + Math.max(a, dur * .7));
  g.gain.exponentialRampToValueAtTime(.0004, t + dur);
  let n = o; if (cut) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = cut; o.connect(q); n = q; }
  if (vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5.4; lg.gain.value = vib; l.connect(lg); lg.connect(o.detune); l.start(t); l.stop(t + dur); }
  n.connect(g); g.connect(bus);
  if (wet) { const w = ac.createGain(); w.gain.value = wet; g.connect(w); const gate = ac.createGain(); gate.gain.value = on[bus === musicBus ? 'music' : 'sfx'] ? 1 : 0; w.connect(gate); gate.connect(echo); }
  o.start(t); o.stop(t + dur + .02);
}
function hiss(t, dur, vol, type, f0, f1, { bus = sfxBus, q = 1, a = .003, wet = 0 } = {}) {
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true;
  f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(.0004, t + dur);
  s.connect(f); f.connect(g); g.connect(bus); if (wet && on.sfx) { const w = ac.createGain(); w.gain.value = wet; g.connect(w); w.connect(echo); }
  s.start(t, Math.random()); s.stop(t + dur + .02);
}

const LEADS = {
  reed: (f, t, d) => { voice('square', f, t, d * 1.05, .035, { a: .03, cut: 1300, vib: 12, wet: .35, hold: true }); voice('sawtooth', f, t, d, .03, { a: .03, cut: 900, detune: 5, wet: .3, hold: true }); voice('sine', f, t, d, .07, { a: .02, wet: .3, hold: true }); },
  squeeze: (f, t, d) => { for (const [m, dt, v] of [[1, -11, .035], [1, 11, .035], [2, 3, .018]]) voice('sawtooth', f * m, t, d * .95, v, { a: .025, detune: dt, cut: 2300, wet: .25, hold: true }); voice('triangle', f, t, d * .95, .07, { a: .02, wet: .2, hold: true }); },
  toy: (f, t, d) => { voice('sine', f * 2, t, .9, .13, { a: .002, wet: .45 }); voice('sine', f * 8.1, t, .16, .035, { a: .001, wet: .4 }); voice('triangle', f * 4, t, .3, .03, { a: .001, detune: 12 }); },
  marimba: (f, t, d) => { voice('sine', f * 2, t, .45, .2, { a: .002, wet: .35 }); voice('sine', f * 8, t, .08, .06, { a: .001 }); voice('triangle', f, t, .5, .1, { a: .003, wet: .4 }); },
  flute: (f, t, d) => { voice('sine', f * 2, t, d * 1.1, .13, { a: .06, vib: 16, wet: .7, hold: true }); voice('triangle', f * 2, t, d, .025, { a: .05, vib: 16, wet: .6, hold: true }); if (on.music) hiss(t, .12, .014, 'bandpass', f * 4, f * 4, { bus: musicBus, q: 3, a: .02 }); },
  harpsi: (f, t, d) => { voice('sawtooth', f, t, .75, .07, { a: .002, cut: 4200, wet: .35 }); voice('square', f * 2, t, .5, .025, { a: .002, cut: 5200, wet: .35 }); voice('sine', f, t, .6, .05, { a: .002 }); },
  brass: (f, t, d) => { for (const dt of [-8, 8]) voice('sawtooth', f, t, d * 1.02, .05, { a: .035, detune: dt, cut: 1700, wet: .4, hold: true }); voice('sawtooth', f / 2, t, d, .045, { a: .04, cut: 1100, wet: .3, hold: true }); },
  grand: (f, t, d) => { LEADS.brass(f, t, d); for (const dt of [-10, 10]) voice('sawtooth', f, t, d * 1.2, .035, { a: .12, detune: dt, cut: 1250, vib: 18, wet: .8, hold: true }); voice('sine', f * 2, t, d, .04, { a: .05, vib: 14, wet: .7, hold: true }); },
  // Ghostly "aah" voices, joined on some notes by a small music-box chime far above.
  choir: (f, t, d) => { for (const [m, v, dt] of [[1, .055, -9], [1, .055, 9], [2, .02, 4]]) voice('sawtooth', f * m, t, d * 1.25, v, { a: .14, detune: dt, cut: 1150, vib: 20, wet: .8, hold: true }); voice('sine', f, t, d * 1.25, .09, { a: .1, vib: 20, wet: .8, hold: true }); voice('sine', f * 4, t, 1.6, .018, { wet: .9 }); },
  box: (f, t, d) => { voice('sine', f * 2, t, 1.5, .16, { wet: .6 }); voice('sine', f * 6.02, t, .35, .04, { wet: .6 }); },
  glass: (f, t, d) => { voice('sine', f, t, 2.4, .15, { a: .03, wet: .9 }); voice('triangle', f * 2.003, t, 1.4, .05, { wet: .9 }); },
  wail: (f, t, d) => { voice('sine', f, t, d * 1.2, .17, { a: .16, vib: 28, wet: .8, hold: true }); },
  organ: (f, t, d) => { for (const [m, v] of [[1, .07], [2, .05], [3, .02], [.5, .06]]) voice('sine', f * m, t, d * 1.05, v * 1.4, { a: .02, wet: .5, hold: true }); voice('sawtooth', f, t, d, .022, { cut: 1500, hold: true }); },
  calliope: (f, t, d) => { voice('square', f, t, d * .9, .045, { a: .02, detune: 14, vib: 16, cut: 2600, wet: .35, hold: true }); voice('triangle', f * 2, t, d * .9, .06, { a: .02, detune: -16, wet: .35, hold: true }); },
};
function playStep(s, i, t, e) {
  const per = s.beats * 2, k = i % s.notes.length, pos = k % per, chord = s.chords[Math.floor(k / per) % s.chords.length], verse = Math.floor(i / s.notes.length) % 3;
  const n = s.notes[k];
  if (n !== null && verse !== 2 || (n !== null && pos === 0)) { let len = 1; while (len < 8 && s.notes[(k + len) % s.notes.length] === null) len++; LEADS[s.lead](hz(deg(s.root, n, s.scale) + (verse === 1 && s.lead === 'box' ? 12 : 0)), t, len * e); }
  const b = x => hz(deg(s.root - 24, chord + x, s.scale));
  if (s.bass === 'waltz') { if (pos === 0) voice('triangle', b(0), t, .5, .24, { wet: .1 }); else if (pos % 2 === 0) for (const x of [7, 9, 11]) voice('triangle', b(x), t, .2, .06, { wet: .2 }); }
  if (s.bass === 'creep') { if (pos === 0 || pos === 3 || pos === 6) voice('triangle', b(pos === 3 ? 4 : 0), t, .4, .2, { cut: 700, wet: .2 }); if (pos === 4) voice('sine', b(9), t, .3, .07); }
  if (s.bass === 'march') { if (pos % 2 === 0) voice('sawtooth', b(pos === 4 ? 4 : 0), t, .3, .11, { cut: 520 }); else voice('sawtooth', b(7), t, .14, .05, { cut: 700 }); }
  if (s.bass === 'drone' && pos === 0) { voice('sine', b(0), t, e * per, .2, { a: .4, hold: true }); hiss(t, e * per, .035, 'bandpass', 400 + 300 * Math.random(), 700, { bus: musicBus, q: 6, a: 1.2 }); }
  if (s.bass === 'crypt') {
    const bar = Math.floor(k / per);
    if (pos === 0) { for (const [x, v] of [[0, .13], [7, .07]]) voice('sawtooth', b(x), t, e * per * 1.1, v, { a: .5, cut: 420, vib: 5, wet: .4, hold: true }); for (const x of [7, 9, 11]) voice('triangle', b(x), t, e * per * 1.1, .035, { a: .9, vib: 12, wet: .8, hold: true }); }
    if (pos === 0 || pos === 1) voice('sine', pos ? 74 : 86, t, .3, pos ? .2 : .3, { slide: 38, wet: 0 }); // heartbeat
    if (pos === 0 && bar % 4 === 0) for (const [m, v] of [[1, .15], [2.02, .09], [2.4, .07], [2.97, .05], [4.1, .03]]) voice('sine', hz(s.root) * m, t, 4.5 / Math.sqrt(m), v, { wet: .8 }); // the bell tolls
    if (pos === 0 && bar % 2 === 1) hiss(t, e * per * 1.8, .05, 'bandpass', 350 + 250 * Math.random(), 900, { bus: musicBus, q: 7, a: 2 }); // wind
    if (verse && pos % 2 === 1) voice('sine', b([, 14, , 16, , 18, , 16][pos]) * 2, t, 1.1, .03, { wet: .9 }); // chimes creep in later
  }
  if (s.bass === 'stomp') { if (pos === 0 || pos === 4) voice('triangle', b(pos ? 4 : 0), t, .42, .24, { cut: 600, wet: .1 }); if (pos === 3 || pos === 7) voice('triangle', b(2), t, .16, .11, { cut: 700 }); if (pos === 2 || pos === 6) hiss(t, .09, .06, 'bandpass', 900, 500, { bus: musicBus, q: 2 }); }
  if (s.bass === 'camel') { if ([0, 3, 6].includes(pos)) voice('sawtooth', b(pos === 6 ? 4 : 0), t, .38, .12, { cut: 520, wet: .2 }); if (pos === 0) for (const x of [0, 4]) voice('sine', b(x + 7), t, e * per, .04, { a: .3, vib: 6, wet: .5, hold: true }); }
  if (s.bass === 'oompah') { if (pos % 4 === 0) voice('triangle', b(pos ? 4 : 0), t, .28, .22, { wet: .1 }); else if (pos % 2 === 0) for (const x of [7, 9, 11]) voice('square', b(x), t, .12, .018, { cut: 1500, wet: .2 }); }
  if (s.bass === 'walk') { if (pos % 2 === 0) voice('triangle', b([0, 2, 4, 2][pos / 2]), t, .34, .19, { wet: .2 }); }
  if (s.bass === 'pulse') voice('square', b(pos % 4 === 3 ? 7 : 0), t, .13, .055, { cut: 800, wet: .1 });
  if (s.bass === 'gallop') { if (pos % 4 !== 1) voice('sawtooth', b(pos === 6 ? 4 : 0), t, .2, .12, { cut: 620 }); if (pos === 0) voice('sine', b(0), t, .6, .16, { wet: 0 }); }
  if (s.extra === 'frogs' && (pos === 5 || (pos === 7 && i % 3 === 0))) voice('square', 92 + (i % 5) * 9, t, .16, .035, { slide: 150, cut: 700, wet: .5 });
  if (s.extra === 'hand') { if ([0, 3, 4, 6].includes(pos)) voice('sine', pos % 4 ? 230 : 120, t, .16, pos % 4 ? .13 : .26, { slide: pos % 4 ? 170 : 60, wet: .15 }); if (pos % 2) hiss(t, .05, .03, 'highpass', 5000, 7000, { bus: musicBus }); }
  if (s.extra === 'anvil' && (pos === 2 || pos === 6 || pos === 7)) for (const [m, v] of [[1, .035], [2.76, .025], [5.4, .012]]) voice('sine', 880 * m, t, .3, v * (pos === 7 ? .5 : 1), { a: .001, wet: .5 });
  if (s.extra === 'ticks') { voice('square', pos % 2 ? 1500 : 2100, t, .025, .03, { a: .001, wet: .25 }); if (pos === 0 && i % 32 === 0) for (const m of [1, 2.4, 3]) voice('sine', 233 * m, t, 2.4, .06 / m, { wet: .8 }); }
  if (s.drum === 'jig') { if (pos === 0) voice('sine', 120, t, .16, .28, { slide: 50, wet: 0 }); if (pos === 4) hiss(t, .08, .07, 'highpass', 1800, 2800, { bus: musicBus }); }
  if (s.drum === 'big') { if (pos === 0 || pos === 3 || pos === 4) voice('sine', 95, t, .34, pos === 3 ? .22 : .42, { slide: 34, wet: .1 }); if (pos === 2 || pos === 6) { hiss(t, .18, .11, 'highpass', 1300, 2200, { bus: musicBus }); voice('triangle', 190, t, .12, .1, { slide: 110 }); } if (pos === 7 && k > s.notes.length - per) hiss(t, .5, .06, 'highpass', 3000, 7000, { bus: musicBus, a: .2 }); }
  if (s.pad && pos === 0) for (const x of [7, 9, 11]) voice('sawtooth', b(x), t, e * per * 1.05, .018, { a: .5, cut: 620, vib: 7, wet: .6, hold: true });
  if (s.drum === true) { if (pos === 0 || pos === 4) voice('sine', 110, t, .24, .4, { slide: 40, wet: 0 }); if (pos === 2 || pos === 6) hiss(t, .13, .1, 'highpass', 1500, 2500, { bus: musicBus }); if (pos % 2) hiss(t, .04, .03, 'highpass', 7000, 8000, { bus: musicBus }); }
}

const S = (type, f, dur, vol, o = {}) => voice(type, f, ac.currentTime + (o.at || 0), dur, vol, { bus: sfxBus, wet: .15, ...o });
const N = (dur, vol, type, a, b, o = {}) => hiss(ac.currentTime + (o.at || 0), dur, vol, type, a, b, o);
const last = {};
const FX = {
  zap() { N(.09, .55, 'highpass', 5000, 1200); N(.5, .4, 'lowpass', 2600, 120, { wet: .5 }); S('sawtooth', 1400, .13, .09, { slide: 90 }); },
  thunder() { N(.12, .8, 'highpass', 3000, 900); N(2.4, .95, 'lowpass', 900, 50, { wet: .9 }); N(1.3, .5, 'lowpass', 300, 45, { at: .35 }); S('sine', 70, 1.4, .45, { slide: 28 }); },
  // Lightning right overhead: a tearing crackle, a bang, then a long roll that fades away.
  crack() { for (let i = 0; i < 7; i++) N(.03 + Math.random() * .05, .3 + Math.random() * .4, 'highpass', 4500 + Math.random() * 3000, 1400, { at: i * .035 + Math.random() * .02 }); N(.35, 1, 'lowpass', 5000, 160, { at: .24, wet: .7 }); S('sine', 95, .9, .6, { at: .24, slide: 26 }); for (const [at, d, v] of [[.4, 1.6, .7], [1, 1.9, .5], [1.9, 2.4, .3]]) N(d, v, 'lowpass', 420, 60, { at, a: .25, wet: .6 }); },
  // Thunder over the hills
  rumble() { for (const [at, d, v] of [[0, 1.6, .5], [.7, 2, .42], [1.7, 2.4, .26]]) N(d, v, 'lowpass', 380, 55, { at, a: .3, wet: .6 }); },
  ghost() { const f = 290 + Math.random() * 150; S('sine', f, 1.9, .07, { a: .5, slide: f * 1.7, vib: 45, wet: .9 }); S('triangle', f * 1.5, 1.6, .02, { a: .6, slide: f * 1.1, vib: 60, wet: .9, at: .3 }); N(1.8, .06, 'bandpass', 500, 1500, { a: .6, wet: .5 }); },
  // The Bone Dragon
  roar() { S('sawtooth', 95, 1.5, .26, { a: .12, slide: 48, cut: 900, vib: 70, wet: .7 }); S('sawtooth', 141, 1.3, .14, { a: .1, slide: 66, cut: 1300, vib: 90, wet: .7 }); N(1.4, .4, 'bandpass', 700, 220, { a: .12, q: .8, wet: .6 }); S('sine', 58, 1.4, .4, { a: .1, slide: 36 }); },
  fire() { N(.4, .3, 'bandpass', 500, 1100, { a: .06, q: .6, wet: .3 }); N(.35, .16, 'highpass', 2600, 1600, { a: .05 }); },
  flap() { for (const at of [0, .45, .9]) N(.32, .3, 'lowpass', 500, 120, { at, a: .1 }); },
  empty() { S('square', 130, .09, .05); },
  raise() { S('sawtooth', 55, .8, .18, { slide: 170, cut: 700, wet: .6 }); S('sine', 220, .7, .1, { slide: 660, vib: 60, wet: .8, at: .1 }); N(.6, .25, 'lowpass', 300, 900); },
  bonk() { S('triangle', 260, .1, .2, { slide: 110 }); N(.05, .15, 'bandpass', 1500, 800); },
  clack() { S('square', 900, .04, .04, { slide: 500 }); S('square', 700, .04, .04, { slide: 400, at: .05 }); },
  splat() { N(.16, .35, 'lowpass', 1600, 250); S('sine', 240, .12, .12, { slide: 80 }); },
  poof() { N(.3, .28, 'bandpass', 900, 2600, { q: .7 }); S('sine', 520, .28, .14, { slide: 1300, wet: .4 }); },
  hurt() { S('sawtooth', 210, .22, .16, { slide: 90, cut: 1200 }); },
  crash() { N(1.1, .8, 'lowpass', 1400, 70, { wet: .4 }); for (let i = 0; i < 6; i++) S('triangle', 90 + Math.random() * 220, .1, .18, { at: i * .09, slide: 60 }); },
  candy() { S('sine', 988, .1, .12); S('sine', 1319, .2, .12, { at: .07 }); },
  jump() { S('sine', 240, .2, .14, { slide: 560 }); },
  gold() { [0, 4, 7, 12, 16].forEach((x, i) => S('triangle', hz(72 + x), .35, .14, { at: i * .07, wet: .5 })); },
  bell() { for (const [m, v] of [[1, .4], [2.02, .2], [2.97, .15], [4.1, .08]]) S('sine', 147 * m, 3, v, { wet: .8 }); },
  slam() { S('sine', 120, .5, .7, { slide: 30 }); N(.4, .5, 'lowpass', 700, 80); },
  laugh() { for (let i = 0; i < 7; i++) S('sawtooth', (330 - i * 16) * (i % 2 ? 1 : 1.18), .12, .1, { at: i * .13, slide: 190, cut: 1500, wet: .6 }); },
  tap() { S('triangle', 520, .06, .1, { slide: 700 }); },
  buy() { [0, 5, 9].forEach((x, i) => S('triangle', hz(67 + x), .2, .14, { at: i * .06 })); },
  win() { [0, 3, 7, 12, 11, 12, 15].forEach((x, i) => { S('triangle', hz(62 + x), .5, .16, { at: i * .16, wet: .6 }); S('sawtooth', hz(50 + x), .4, .06, { at: i * .16, cut: 1200 }); }); },
  lose() { [12, 8, 7, 3, 0].forEach((x, i) => S('triangle', hz(50 + x), .6, .18, { at: i * .24, wet: .6 })); },
};
export function sfx(name, gap = .05) {
  if (!ac || !on.sfx || ac.state !== 'running') return;
  if (ac.currentTime - (last[name] ?? -9) < gap) return; last[name] = ac.currentTime; FX[name]();
}
