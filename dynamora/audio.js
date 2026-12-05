/* Dynamora sound. Energetic synthesised music: a different track for each level (tempo and drive rise with the level),
   and every mission varies the riff. Sound effects are punchy and layered. No audio files needed. */
const Snd = (() => {
  let ac, master, noiseB, on = true, mus = true, started = false, th = 0, qv = 0, step = 0, nextT = 0;
  const mtof = n => 440 * Math.pow(2, (n - 69) / 12);
  const THEMES = [
    { bpm: 118, root: 57, sc: [0, 2, 4, 7, 9], prog: [0, 3, 4, 3], kick: [0, 4, 8, 12], snare: [], hat: 2, lead: 0 },
    { bpm: 126, root: 55, sc: [0, 2, 3, 5, 7, 8, 10], prog: [0, 5, 3, 4], kick: [0, 4, 8, 12], snare: [4, 12], hat: 2, lead: 1 },
    { bpm: 134, root: 52, sc: [0, 2, 3, 5, 7, 8, 11], prog: [0, 6, 3, 4], kick: [0, 3, 4, 8, 10, 12], snare: [4, 12], hat: 1, lead: 1 },
    { bpm: 142, root: 50, sc: [0, 1, 4, 5, 7, 8, 10], prog: [0, 1, 5, 4], kick: [0, 2, 4, 6, 8, 10, 12, 14], snare: [4, 12], hat: 1, lead: 2 },
    { bpm: 152, root: 48, sc: [0, 2, 3, 5, 7, 8, 10], prog: [0, 5, 6, 4], kick: [0, 2, 4, 6, 8, 10, 12, 14], snare: [4, 10, 12, 14], hat: 1, lead: 2 }
  ];
  const env = (g, t, a, d, v) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
  const note = (f, t, d, type, v, cut) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (cut) { const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = cut; o.connect(fl); fl.connect(g); } else o.connect(g); env(g, t, .005, d, v); g.connect(master); o.start(t); o.stop(t + d + .05); };
  const kick = t => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(42, t + .12); env(g, t, .002, .22, .95); o.connect(g); g.connect(master); o.start(t); o.stop(t + .28); };
  const noise = (t, d, v, hp) => { const s = ac.createBufferSource(), g = ac.createGain(), fl = ac.createBiquadFilter(); s.buffer = noiseB; fl.type = 'highpass'; fl.frequency.value = hp; s.connect(fl); fl.connect(g); g.connect(master); env(g, t, .002, d, v); s.start(t); s.stop(t + d + .05); };
  const play = (s, t) => {
    const T = THEMES[th], bar = s >> 4, pos = s & 15, deg = T.prog[bar % T.prog.length], root = T.root + [0, 2, -2, 3, 5, 0, -3, 7, 2, -5][qv % 10], sl = T.sc.length;
    const nt = d => root + T.sc[((deg + d) % sl + sl) % sl] + 12 * Math.floor((deg + d) / sl);
    if (T.kick.includes(pos)) kick(t); if (T.snare.includes(pos)) { noise(t, .15, .55, 1800); note(190, t, .1, 'triangle', .25); }
    if (pos % T.hat === 0) noise(t, .04, pos % 4 === 2 ? .24 : .12, 7000);
    if (pos % 4 === 0 || (T.lead >= 2 && pos % 4 === 2)) note(mtof(nt(0) - 24), t, .22, 'sawtooth', .22, 520 + (bar % 4) * 120);
    note(mtof(nt([0, 2, 4, 2, 5, 4, 2, 1][(pos + qv) % 8]) + 12), t, .12, T.lead ? 'square' : 'triangle', .07 + .02 * T.lead, 2600);
    if (T.lead >= 1 && pos % 8 === 0) [0, 2, 4].forEach(d => note(mtof(nt(d) + 12), t, .5, 'sawtooth', .035, 1400));
    if (T.lead >= 2 && [3, 7, 11, 14].includes(pos)) note(mtof(nt([4, 5, 7, 6][bar % 4]) + 24), t, .1, 'square', .06, 3200);
  };
  const tick = () => { if (!ac) return; if (!mus || ac.state !== 'running') { nextT = ac.currentTime + .05; return; }
    const sd = 60 / THEMES[th].bpm / 4; if (nextT < ac.currentTime) nextT = ac.currentTime + .05;
    while (nextT < ac.currentTime + .15) { try { play(step, nextT); } catch (e) { } nextT += sd; step++; } };
  /* one-shot sound effects */
  const tone = (f, d, type = 'sine', v = .3, at = 0, slide = 0) => { if (!ac || !on) return; const t0 = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t0 + d); env(g, t0, .004, d, v); o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + d + .05); };
  const nz = (d, v, hp, at = 0) => { if (!ac || !on) return; noise(ac.currentTime + at, d, v, hp); };
  const sfx = {
    jump: () => { tone(320, .16, 'square', .1, 0, 2.2); tone(640, .1, 'triangle', .06, .04, 1.5); },
    land: () => { tone(110, .12, 'sine', .3, 0, .5); nz(.06, .12, 600); },
    click: () => { tone(740, .05, 'triangle', .2); tone(1110, .05, 'triangle', .1, .03); },
    bad: () => { tone(220, .5, 'sawtooth', .25, 0, .35); tone(110, .6, 'square', .16, .08, .5); nz(.3, .2, 300, .05); },
    ok: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .28, 'triangle', .22, i * .07)); tone(262, .5, 'sawtooth', .08, 0); },
    clear: () => { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, .5, 'triangle', .24, i * .11)); tone(130, 1, 'sawtooth', .1, 0); },
    shot: () => { tone(880, .07, 'square', .09, 0, .4); nz(.05, .15, 3000); },
    hit: () => { tone(240, .09, 'sawtooth', .13, 0, .55); nz(.07, .2, 1500); },
    coin: () => { tone(988, .07, 'triangle', .18); tone(1319, .13, 'triangle', .18, .06); tone(1760, .1, 'sine', .08, .1); }
  };
  return { sfx,
    init() { if (started) return; started = true; try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .55;
      let out = ac.destination; if (ac.createDynamicsCompressor) { const c = ac.createDynamicsCompressor(); c.connect(ac.destination); out = c; } master.connect(out);
      noiseB = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; setInterval(tick, 25); } catch (e) { ac = null; } },
    theme(i) { th = Math.max(0, Math.min(THEMES.length - 1, i | 0)); step = 0; qv = 0; },
    quest(n) { qv = n | 0; },
    setSfx(b) { on = b; }, setMus(b) { mus = b; },
    toggle() { on = !on; mus = on; if (ac) on ? ac.resume() : ac.suspend(); return on; } };
})();
