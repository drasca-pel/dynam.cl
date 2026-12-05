const cv = document.getElementById('c'), x = cv.getContext('2d'), $ = id => document.getElementById(id);
let W = 800, K = 1;
const H = 450, GY = 370, SP = 1500, CW = 450, ORG = j => 1000 + j * SP;
const IMG = {}; CHARS.forEach(c => { const i = new Image(); i.src = 'assets/char_' + c.id + '.png'; IMG['char_' + c.id] = i; }); ['incog', 'props', 'tex_station', 'tex_mountain', 'tex_site', 'tex_cavern', 'tex_canyon', 'tex_volcano'].forEach(n => { const i = new Image(); i.src = 'assets/' + n + '.png'; IMG[n] = i; });
const imgOk = n => IMG[n] && IMG[n].complete && IMG[n].naturalWidth > 0;
/* Terrain: arenas are flat; the corridors between missions are hills, river bridges or stepped ledges. */
const corr = xw => { if (!L) return null; const j = Math.floor((xw - ORG(0) - 620) / SP); if (j < 0 || j >= L.quests.length) return null; const u = (xw - ORG(j) - 620) / CW; return u >= 0 && u <= 1 ? [j, u, (li * 2 + j) % 3] : null; };
const sm01 = u => u * u * (3 - 2 * u);
function gy(xw) { const c = corr(xw); if (!c) return GY; const u = c[1], f = c[2];
  if (f === 0) return GY - 80 * Math.pow(Math.sin(Math.PI * u), 1.2);
  if (f === 1) return GY - 26 * Math.sin(Math.PI * u);
  return GY - 50 * (u < .2 ? sm01(u / .2) : u > .8 ? sm01((1 - u) / .2) : 1); }
function gg(xw) { const c = corr(xw); if (c && c[2] === 1 && c[1] > .12 && c[1] < .88) { const u = (c[1] - .12) / .76; return GY + 70 * Math.min(1, Math.sin(Math.PI * u) * 4); } return gy(xw); }
let introT = 0, gate = [], solved = new Set(JSON.parse(localStorage.dynamoraSol || '[]')), paused = false, pz = false, sfxOn = true, musOn = true, fromTitle = false, sims = [], WORLD = 2000, FLAG = 1900, sj = 0, cq, crates = [], dust = 0;
const parts = [], spawn = (X, Y, n, c, sp = 120) => { for (let i = 0; i < n; i++) parts.push({ x: X, y: Y, vx: (Math.random() - .5) * sp * 2, vy: -Math.random() * sp * 1.5, l: .7 + Math.random() * .5, c }); };
let L, S, li = 0, lives = 3, st = 'walk', tk = 0, wrong = 0, mode = 'menu', t = 0, shake = 0, last = 0, camX = 0;
let best = +(localStorage.dynamora || 0), p = {};
const keys = {}, tc = {};

/* ---------- menu & flow ---------- */
function menu() {
  mode = 'menu'; paused = false; $('title').classList.remove('hide'); $('pb').classList.add('hide'); $('pm').classList.add('hide');
  ['end', 'hud', 'panel', 'touch'].forEach(i => $(i).classList.add('hide'));
  const pos = i => [10 + i * 80 / (LEVELS.length - 1), 50 + Math.sin(i * 1.5) * 26];
  $('grid').innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${LEVELS.map((_, i) => pos(i).join(',')).join(' ')}" fill="none" stroke="#5ef0ff88" stroke-width="2" stroke-dasharray="6 5" vector-effect="non-scaling-stroke"/></svg>`;
  LEVELS.forEach((l, i) => {
    const [a, b] = pos(i), n = document.createElement('button');
    n.className = 'node' + (i > best ? ' lock' : i < best ? ' done' : ' now'); n.style.left = a + '%'; n.style.top = b + '%'; n.disabled = i > best;
    n.innerHTML = `<b>${i < best ? '\u2605' : i > best ? '\u{1F512}' : i + 1}</b><small>${l.name}</small>`;
    n.onclick = () => { Snd.init(); Snd.sfx.click(); start(i); }; $('grid').appendChild(n);
  });
}
function start(i) {
  li = i; L = LEVELS[i]; sj = 0; paused = false; pz = false; $('pb').classList.remove('hide'); WORLD = ORG(L.quests.length) + 400; FLAG = WORLD - 120; parts.length = 0; gate = L.quests.map(() => 0); introT = 3.4; sims = L.quests.map((q, j) => SCENES[q.type].init(ORG(j), q.data, null));
  crates = []; for (let j = -1; j < L.quests.length; j++) { const h = 45 + ((j + 1) % 2) * 40; crates.push({ x: j < 0 ? 470 : ORG(j) + 520, w: 50, h, top: GY - h }); } st = 'walk'; tk = 0; wrong = 0;
  p = { x: 80, y: -80, vx: 0, vy: 0, g: false, f: 1, sq: 0, hp: 3 }; camX = 0;
  ['title', 'end', 'panel'].forEach(i => $(i).classList.add('hide')); $('hud').classList.remove('hide');
  if (matchMedia('(pointer:coarse)').matches) $('touch').classList.remove('hide');
  meta.resume(i); setQ(); mode = 'play'; Snd.theme(i); Snd.quest(sj);
}
function setQ() {
  lives = 3; Snd.quest(sj);
  cq = L.quests[sj]; S = SCENES[cq.type]; $('ask').textContent = cq.ask; $('unit').textContent = cq.unit;
  $('ans').placeholder = cq.label + ' = ?'; $('msg').textContent = ''; hud();
}
function hud() {
  $('hv').textContent = 'tries ' + '\u25CF'.repeat(lives) + '\u25CB'.repeat(3 - lives); $('hp').textContent = meta.hearts(); meta.hud(); $('hl').textContent = `L${li + 1} \u2022 Quest ${Math.min(sj + 1, L.quests.length)}/${L.quests.length}`; return;
  $('hl').textContent = `L${li + 1} \u2022 Quest ${Math.min(sj + 1, L.quests.length)}/${L.quests.length}`; $('hv').textContent = `g = ${G} m/s\u00B2`;
  $('hp').textContent = '\u2764'.repeat(lives) + '\u2661'.repeat(3 - lives);
}
function endScreen(title, sub, win) {
  mode = 'end'; $('end').classList.remove('hide'); $('panel').classList.add('hide');
  $('et').textContent = title; $('ep').textContent = sub;
  const more = win && li + 1 < LEVELS.length;
  $('nx').textContent = win ? (more ? 'Next level' : 'Play again') : 'Try again';
  $('nx').onclick = () => start(win ? (more ? li + 1 : 0) : li);
}
$('mn').onclick = menu;
const showPanel = () => { $('panel').classList.remove('hide'); $('ans').focus(); };

/* ---------- answer ---------- */
$('sub').onclick = submit; $('ans').onkeydown = e => { if (e.key === 'Enter') submit(); };
function submit() {
  if (st !== 'walk' || !inZone()) return;
  const v = parseFloat($('ans').value); if (isNaN(v)) return;
  const a = cq.answer(cq.data), acc = Math.abs(v - a) <= Math.max(Math.abs(a) * 0.02, 0.01);
  $('panel').classList.add('hide'); $('ans').value = ''; Snd.sfx.click();
  sims[sj] = S.init(ORG(sj), cq.data, acc ? a * cq.mar : v, acc); sims[sj].ph = 0; st = 'sim'; pz = false;
}

/* ---------- input ---------- */
addEventListener('keydown', e => { if (e.target.id !== 'ans') keys[e.key.toLowerCase()] = 1; if (e.key === ' ' && e.target.id !== 'ans') e.preventDefault(); });
addEventListener('keyup', e => keys[e.key.toLowerCase()] = 0);
[['bl', 'l'], ['br', 'r'], ['bj', 'j'], ['bf', 'f']].forEach(([id, k]) => {
  const b = $(id); b.onpointerdown = e => { e.preventDefault(); tc[k] = 1; }; b.onpointerup = b.onpointerleave = () => tc[k] = 0;
});

const gesture = () => Snd.init(); addEventListener('pointerdown', gesture); addEventListener('keydown', gesture);

const inZone = () => mode === 'play' && st === 'walk' && sj < L.quests.length && p.x >= ORG(sj) - 370 && p.x <= ORG(sj) + 470;
function openMenu(game) {
  fromTitle = !game; $('pm').classList.remove('hide'); $('pt').textContent = game ? 'Paused' : 'Settings'; $('rs').textContent = game ? 'Resume' : 'Back';
  $('rl').classList.toggle('hide', !game); $('qm').classList.toggle('hide', !game);
}
const closeMenu = () => { $('pm').classList.add('hide'); if (!fromTitle) paused = false; };
$('rs').onclick = closeMenu; $('rl').onclick = () => { $('pm').classList.add('hide'); start(li); }; $('qm').onclick = () => { $('pm').classList.add('hide'); menu(); };
$('sf').onclick = () => { Snd.init(); sfxOn = !sfxOn; Snd.setSfx(sfxOn); $('sf').textContent = 'Sound effects: ' + (sfxOn ? 'On' : 'Off'); };
$('mu').onclick = () => { Snd.init(); musOn = !musOn; Snd.setMus(musOn); $('mu').textContent = 'Music: ' + (musOn ? 'On' : 'Off'); };
$('pb').onclick = () => { paused = true; openMenu(true); }; $('stg').onclick = () => openMenu(false);
$('hint').onclick = () => { if (cq) $('msg').textContent = 'Hint: ' + cq.hint; };
function openSol() {
  let h = '';
  LEVELS.forEach((lv, a) => { const qs = lv.quests.map((q, b) => q.sol ? (solved.has(a + ':' + b)
    ? `<details><summary>${q.title}</summary><ol>${q.sol(q.data).map(t => '<li>' + t + '</li>').join('')}</ol></details>`
    : `<div class="lk">\u{1F512} ${q.title} \u2013 solve it to unlock</div>`) : '').join('');
    if (qs) h += `<h3>${lv.name}</h3>` + qs; });
  $('sollist').innerHTML = h || '<p>Solutions appear here as you solve missions.</p>'; $('solv').classList.remove('hide');
}
$('slb').onclick = openSol; $('sl2').onclick = openSol; $('sb').onclick = () => $('solv').classList.add('hide');
$('how').onclick = () => $('helpd').classList.remove('hide'); $('hb').onclick = () => $('helpd').classList.add('hide');
addEventListener('keydown', e => { if ((e.key === 'Escape' || e.key.toLowerCase() === 'p') && mode === 'play' && e.target.id !== 'ans') { if (paused) closeMenu(); else { paused = true; openMenu(true); } } });
/* Incog walks / climbs to the working position (no teleporting) */
function approach(s, dt) {
  const g = s.tg, P = g.path; if (s.qx === undefined) { s.qx = p.x; s.qy = p.y; s.af = 1; s.pi = 0; }
  s.cl = false; s.run = false;
  if (P) {
    if (s.pi >= P.length) return true;
    const T = P[s.pi], dx = T.x - s.qx, dy = T.y - s.qy, dist = Math.hypot(dx, dy), gr = s.qy >= GY - 1 && T.y >= GY - 1;
    if (dist <= 3) { s.qx = T.x; s.qy = T.y; s.pi++; return s.pi >= P.length; }
    const m = Math.min((gr ? 170 : 90) * dt, dist); s.qx += dx / dist * m; s.qy += dy / dist * m;
    if (gr) { s.run = true; s.af = Math.sign(dx) || 1; s.qy = GY; } else s.cl = true; return false;
  }
  const dx = g.x - s.qx;
  if (Math.abs(dx) > 3) { s.qx += Math.sign(dx) * Math.min(170 * dt, Math.abs(dx)); s.af = Math.sign(dx); s.run = true; s.qy = GY; return false; }
  if (s.qy > g.y + 2) { s.qy -= (g.pose === 'hang' ? 70 : 240) * dt; s.cl = g.pose === 'hang'; return false; }
  s.qx = g.x; s.qy = g.y; return true;
}

/* ---------- update ---------- */
function update(dt) {
  t += dt; shake = Math.max(0, shake - dt); introT = Math.max(0, introT - dt);
  parts.forEach(q => { q.l -= dt; q.vy += 700 * dt; q.x += q.vx * dt; q.y += q.vy * dt; });
  for (let i = parts.length; i--;) if (parts[i].l <= 0) parts.splice(i, 1);
  if (mode !== 'play' || paused) return;
  const free = st === 'walk';
  if (free) {
    const dir = ((keys.arrowright || keys.d || tc.r) ? 1 : 0) - ((keys.arrowleft || keys.a || tc.l) ? 1 : 0);
    p.vx = dir * 200 * (1 + meta.stat('spd')); if (dir) p.f = dir;
    if ((keys[' '] || keys.arrowup || keys.w || tc.j) && p.g) { p.vy = -560; p.g = false; Snd.sfx.jump(); }
  } else p.vx = 0;
  const wasG = p.g, py = p.y; p.g = false;
  p.vy += 1500 * dt; p.x += p.vx * dt;
  crates.forEach(c => { if (p.y > c.top + 2 && Math.abs(p.x - c.x - c.w / 2) < 13 + c.w / 2) p.x = p.x < c.x + c.w / 2 ? c.x - 13 : c.x + c.w + 13; });
  p.y += p.vy * dt; const vyHit = p.vy;
  const gh = gy(p.x); if (p.y >= gh || (wasG && p.vy <= 220 && gh - p.y < 12)) { p.y = gh; p.vy = 0; p.g = true; }
  crates.forEach(c => { if (p.vy >= 0 && Math.abs(p.x - c.x - c.w / 2) < 13 + c.w / 2 && py <= c.top + 2 && p.y >= c.top) { p.y = c.top; p.vy = 0; p.g = true; } });
  if (p.g && !wasG && vyHit > 250) { Snd.sfx.land(); p.sq = -.25; spawn(p.x, p.y, 6, '#8fa3ff88', 60); }
  p.sq *= Math.max(0, 1 - dt * 10);
  if (p.g && Math.abs(p.vx) > 1 && (dust -= dt) < 0) { dust = .14; spawn(p.x, p.y, 1, '#8fa3ff99', 30); }
  p.x = Math.max(20, Math.min(WORLD - 20, p.x));
  // A sealed quest gate is a solid world boundary, not a decorative sprite.
  // Clamp the player's centre on every frame, including while jumping/falling.
  if (st === 'walk' && sj < L.quests.length) {
    const gateFace = ORG(sj) + 400;
    if (p.x + 18 > gateFace) { p.x = gateFace - 18; if (p.vx > 0) p.vx = 0; }
  }
  if (st === 'walk') meta.update(dt);
  gate.forEach((q, j) => { gate[j] += ((j < sj ? 1 : 0) - q) * Math.min(1, dt * 2.5); });
  const zn = inZone(); if (zn !== pz) { pz = zn; $('panel').classList.toggle('hide', !zn); }
  if (sj < L.quests.length && (st === 'walk' || st === 'sim')) {
    const sm = sims[sj];
    if (st === 'sim' && sm.ph === 0) { if (approach(sm, dt)) sm.ph = 1; }
    else for (let i = 0; i < 6; i++) S.step(sm, dt / 6);
    if (st === 'sim' && sm.done) {
      if (sm.acc && sm.ok) { Snd.sfx.ok(); spawn(ORG(sj), GY - 60, 30, '#ffc247'); const l = sm.last || { x: ORG(sj) + S.after, y: GY }; p.x = l.x; p.y = Math.min(GY, l.y); p.vy = 0; p.f = 1; solved.add(li + ':' + sj); localStorage.dynamoraSol = JSON.stringify([...solved]); sj++; st = 'walk'; meta.onSolved(); if (sj < L.quests.length) setQ(); else hud(); }
      else { shake = .5; Snd.sfx.bad(); spawn(ORG(sj), GY - 60, 24, '#ff5a3c', 160); lives--; hud();
        const l = sm.last || { x: ORG(sj) - 100, y: GY }; p.x = Math.max(20, l.x - 40); p.y = Math.min(GY, l.y);
        $('msg').textContent = (sm.ok ? 'That worked, but it is not the exact answer. ' : '') + (lives > 0 ? 'Not quite. Tap Hint if you need it.' : 'Out of tries \u2013 the scene resets.');
        if (lives <= 0) { lives = 3; hud(); }
        sims[sj] = S.init(ORG(sj), cq.data, null); st = 'walk'; pz = false; }
    }
  }
  if (st === 'walk' && sj >= L.quests.length && p.x > FLAG && p.g) { Snd.sfx.clear(); meta.levelDone(); best = Math.max(best, li + 1); localStorage.dynamora = best; endScreen('Level ' + (li + 1) + ' cleared!', L.topic + ' mastered.', true); }
}

/* ---------- drawing helpers ---------- */
const line = (a, b, c, d) => { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); };
const txt = (s, a, b, c = '#fff', f = 'bold 15px "Trebuchet MS",sans-serif') => { x.fillStyle = c; x.font = f; x.textAlign = 'center'; x.fillText(s, a, b); };
const lerp = (a, b, k) => a + (b - a) * k, cl = (k, a = 0, b = 1) => Math.max(a, Math.min(b, k)), ease = k => k * k * (3 - 2 * k);

/* Incog: (X,Y) = feet. pose: 'hang' | 'push' | ''. sq: squash(-)/stretch(+) */
function incog(X, Y, f, pose, rot = 0, sq = 0, runF, air = false) {
  if (!imgOk('incog')) return incogVec(X, Y, f, pose, rot, sq, runF);
  const gh = gy(X); if (Y <= gh + 1) { x.save(); x.globalAlpha = .3 * cl(1 - (gh - Y) / 300); x.fillStyle = '#000'; x.beginPath(); x.ellipse(X, gh + 3, 17, 5, 0, 0, 7); x.fill(); x.restore(); }
  const mv = runF || (Math.abs(p.vx) > 1 && p.g && !pose); let fr;
  if (pose === 'hang') fr = 10; else if (pose === 'climb') fr = 11 + (t * 6 | 0) % 2; else if (pose === 'push') fr = 13 + (t * 5 | 0) % 2;
  else if (air && !runF) fr = p.vy < 0 ? 8 : 9; else if (mv) fr = 2 + (t * 12 | 0) % 6; else fr = (t * 2 | 0) % 2;
  const dw = 50, dh = 62; x.save(); x.translate(X, Y); x.rotate(rot); x.scale(f * (1 - sq * .5), 1 + sq); x.drawImage(imgOk('char_' + meta.cur()) ? IMG['char_' + meta.cur()] : IMG.incog, (fr % 8) * 64, (fr / 8 | 0) * 80, 64, 80, -dw / 2, -dh * 76 / 80, dw, dh); x.restore();
}
function incogVec(X, Y, f, pose, rot = 0, sq = 0, runF) {
  if (Y <= GY + 1) { x.save(); x.globalAlpha = .3 * cl(1 - (GY - Y) / 300); x.fillStyle = '#000'; x.beginPath(); x.ellipse(X, GY + 3, 17, 5, 0, 0, 7); x.fill(); x.restore(); }
  const run = runF || Math.abs(p.vx) > 1 && p.g && !pose, ph = Math.sin(t * 16), sw = run ? ph * 6 : 0, bob = pose || run ? 0 : Math.sin(t * 3) * .015;
  x.save(); x.translate(X, Y); x.rotate(rot); x.scale(f * (1 - sq * .5), 1 + sq + bob);
  x.fillStyle = '#22307a'; x.fillRect(-10, -12, 8, 12 + sw / 3); x.fillRect(2, -12, 8, 12 - sw / 3);
  x.strokeStyle = '#3a7bff'; x.lineWidth = 6; x.lineCap = 'round';
  if (pose === 'hang') { line(-12, -38, -10, -62); line(12, -38, 10, -62); }
  else if (pose === 'push') line(8, -32, 34, -24 + Math.sin(t * 20) * 2);
  else line(0, -34, run ? ph * 12 : -5, -22);
  x.shadowColor = '#5ef0ff'; x.shadowBlur = 14;
  const g = x.createLinearGradient(0, -46, 0, -10); g.addColorStop(0, '#5ef0ff'); g.addColorStop(1, '#3a7bff');
  x.fillStyle = g; x.beginPath(); x.roundRect(-15, -48, 30, 38, 11); x.fill(); x.shadowBlur = 0;
  x.fillStyle = '#0a0f24'; x.beginPath(); x.roundRect(-2, -42, 15, 11, 5); x.fill();
  x.fillStyle = '#ffc247'; x.fillRect(5, -38, 4, t % 3.2 < .12 ? 1 : 4); x.restore();
}

/* A solid barrier that belongs to the world: steel door, boulder wall, concrete barricade, crystal wall or obsidian wall. */
function drawBarrier(X, gq, j) {
  const env = L.env, h = 230, w = 56, top = GY - h, sink = env === 'mountain' || env === 'cavern' || env === 'volcano', off = sink ? gq * (h + 30) : -gq * (h + 30), open = gq > .95;
  x.fillStyle = open ? '#6be26b' : '#ff4a3c'; x.beginPath(); x.arc(X + w / 2, top - 14, 6, 0, 7); x.fill(); if (!open) glow(X + w / 2, top - 14, 28, 'rgba(255,70,60,.6)');
  if (j === sj) { txt('MISSION ' + (j + 1), X + w / 2, top - 44, '#ffc247', 'bold 13px sans-serif'); txt('BLOCKED \u2013 SOLVE IT TO PASS', X + w / 2, top - 30, '#ff7a45', 'bold 10px sans-serif'); }
  if (gq > .985) return;
  x.save(); if (sink) { x.beginPath(); x.rect(X - 30, 0, w + 60, GY); x.clip(); } x.translate(0, off);
  if (env === 'station') {
    const g3 = x.createLinearGradient(X, 0, X + w, 0); g3.addColorStop(0, '#7d88ad'); g3.addColorStop(.5, '#c4cce4'); g3.addColorStop(1, '#5a6384'); x.fillStyle = g3; x.fillRect(X, top, w, h); x.strokeStyle = '#2a3260'; x.lineWidth = 4; x.strokeRect(X, top, w, h);
    x.fillStyle = '#4a5378'; for (let y = top + 16; y < GY - 60; y += 24) { x.fillRect(X + 6, y, w - 12, 3); x.beginPath(); x.arc(X + 8, y + 12, 2.5, 0, 7); x.arc(X + w - 8, y + 12, 2.5, 0, 7); x.fill(); }
    for (let y = GY - 56; y < GY - 4; y += 14) { x.fillStyle = ((y - GY) / 14 | 0) % 2 ? '#e8b923' : '#17181c'; x.fillRect(X + 3, y, w - 6, 8); }
    x.strokeStyle = '#d4553a'; x.lineWidth = 5; x.beginPath(); x.arc(X + w / 2, top + h / 2 - 10, 14, 0, 7); x.stroke(); line(X + w / 2 - 14, top + h / 2 - 10, X + w / 2 + 14, top + h / 2 - 10); line(X + w / 2, top + h / 2 - 24, X + w / 2, top + h / 2 + 4);
  } else if (env === 'mountain') {
    for (let r = 0; r < 5; r++) for (let c = 0; c < 2; c++) { const cx = X + 16 + c * 26 + (r % 2) * 8, cy = GY - 26 - r * 46, g3 = x.createRadialGradient(cx - 6, cy - 8, 3, cx, cy, 28); g3.addColorStop(0, '#b9b2a6'); g3.addColorStop(1, '#5e574d'); x.fillStyle = g3; x.beginPath(); x.ellipse(cx, cy, 25, 25, 0, 0, 7); x.fill(); x.strokeStyle = '#2f2a24'; x.lineWidth = 3; x.stroke(); }
    x.fillStyle = '#9a948a'; x.beginPath(); x.ellipse(X + 28, top + 10, 24, 22, 0, 0, 7); x.fill(); x.stroke();
  } else if (env === 'site') {
    for (let r = 0; r < 6; r++) { x.fillStyle = r % 2 ? '#9aa0ad' : '#848b99'; x.fillRect(X + (r % 2) * 6 - 3, GY - (r + 1) * 38, w - 2, 36); x.strokeStyle = '#3a3f4b'; x.lineWidth = 3; x.strokeRect(X + (r % 2) * 6 - 3, GY - (r + 1) * 38, w - 2, 36); }
    for (let k = 0; k < 4; k++) { x.fillStyle = k % 2 ? '#17181c' : '#e8b923'; x.beginPath(); x.moveTo(X - 6 + k * 16, top + 40); x.lineTo(X + 8 + k * 16, top + 40); x.lineTo(X + 24 + k * 16, top + 60); x.lineTo(X + 10 + k * 16, top + 60); x.fill(); }
  } else if (env === 'cavern') {
    glow(X + w / 2, GY - 110, 120, 'rgba(140,110,255,.45)'); for (let i = 0; i < 5; i++) { const bx = X + 4 + i * 10, hh = 130 + (i * 37 % 100), g3 = x.createLinearGradient(0, GY - hh, 0, GY); g3.addColorStop(0, i % 2 ? '#bda8ff' : '#7de3ff'); g3.addColorStop(1, '#5a3fd0'); x.fillStyle = g3; x.beginPath(); x.moveTo(bx - 9, GY); x.lineTo(bx - 5, GY - hh * .8); x.lineTo(bx, GY - hh); x.lineTo(bx + 5, GY - hh * .8); x.lineTo(bx + 9, GY); x.closePath(); x.fill(); x.strokeStyle = '#2a1a6a'; x.lineWidth = 2; x.stroke(); }
  } else {
    glow(X + w / 2, GY - 100, 110, 'rgba(255,100,30,.4)'); const g3 = x.createLinearGradient(X, 0, X + w, 0); g3.addColorStop(0, '#15101a'); g3.addColorStop(.5, '#3a2f44'); g3.addColorStop(1, '#0c0810'); x.fillStyle = g3; x.beginPath(); x.moveTo(X, GY); x.lineTo(X + 2, top + 30); x.lineTo(X + 14, top + 8); x.lineTo(X + 28, top + 22); x.lineTo(X + 42, top); x.lineTo(X + w, top + 28); x.lineTo(X + w, GY); x.closePath(); x.fill(); x.strokeStyle = '#05030a'; x.lineWidth = 3; x.stroke();
    x.strokeStyle = '#ff7a2a'; x.lineWidth = 2.5; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(X + 8 + k * 12, top + 50 + k * 8); x.lineTo(X + 20 + k * 8, top + 100 + k * 14); x.lineTo(X + 12 + k * 12, top + 150 + k * 6); x.stroke(); }
  }
  x.restore();
}
function render(dt) {
  const E = L && ENVS[L.env];
  x.setTransform(K, 0, 0, K, 0, 0);
  x.save(); if (shake > 0) x.translate((Math.random() - .5) * 10, (Math.random() - .5) * 10);
  const sk = x.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, L ? L.sky[0] : '#0a0f24'); sk.addColorStop(1, L ? L.sky[1] : '#222');
  x.fillStyle = sk; x.fillRect(0, 0, W, H);
  const scene = st === 'sim', target = (scene || inZone()) ? ORG(sj) + 40 - W / 2 : p.x - W * .4;
  camX += (cl(target, 0, WORLD - W) - camX) * Math.min(1, dt * 5); const cam = camX;
  for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,255,255,' + (.3 + .3 * Math.sin(t + i)) + ')'; x.fillRect((i * 97 - cam * .1 + 7200) % W, (i * 53) % 200, 2, 2); }
  [[.25, '#ffffff12', 120, 260], [.5, '#00000030', 70, 170]].forEach(([s, c, h, wv]) => {
    x.fillStyle = c; x.beginPath(); x.moveTo(0, H);
    for (let i = 0; i <= W; i += 20) x.lineTo(i, GY - h + Math.sin((i + cam * s) / wv * 3) * h * .35);
    x.lineTo(W, H); x.fill();
  });
  const sg = x.createRadialGradient(620, 90, 5, 620, 90, 190); sg.addColorStop(0, 'rgba(255,210,140,.55)'); sg.addColorStop(1, 'rgba(255,210,140,0)'); x.fillStyle = sg; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 5; i++) { const cx = ((i * 230 - cam * .15 - t * 6) % 1000 + 1000) % 1000 - 100, cy = 60 + (i * 37) % 90; x.fillStyle = 'rgba(255,255,255,.09)'; x.beginPath(); x.ellipse(cx, cy, 70, 18, 0, 0, 7); x.ellipse(cx + 40, cy - 8, 40, 16, 0, 0, 7); x.fill(); }
  if (E) E.bg(cam, t);
  x.translate(-cam, 0);
  const gr = x.createLinearGradient(0, GY, 0, H); gr.addColorStop(0, '#2a3470'); gr.addColorStop(1, '#0d1230');
  if (E) { E.ground(cam); worldDeco(cam, t); } else { x.fillStyle = gr; x.fillRect(cam, GY, W, H - GY); x.fillStyle = '#5ef0ff'; x.fillRect(cam, GY, W, 3); }
  crates.forEach(c => { const g2 = x.createLinearGradient(0, c.top, 0, GY); g2.addColorStop(0, '#c98b4f'); g2.addColorStop(1, '#7a4a25'); x.fillStyle = g2; x.fillRect(c.x, c.top, c.w, c.h);
    x.strokeStyle = '#4d2c14'; x.lineWidth = 3; x.strokeRect(c.x + 1, c.top + 1, c.w - 2, c.h - 2); line(c.x, c.top, c.x + c.w, GY); line(c.x + c.w, c.top, c.x, GY); });
  meta.draw(cam, t);
  for (let i = 0; i < 150; i++) { const wx = (i * 131) % WORLD; if (wx < cam - 20 || wx > cam + W + 20) continue; x.fillStyle = 'rgba(0,0,0,.2)'; x.beginPath(); x.ellipse(wx, GY + 12 + (i * 29) % 70, 4 + i % 7, 2 + i % 3, 0, 0, 7); x.fill(); }
  for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(255,255,255,.035)'; x.fillRect(cam, GY + 10 + i * 12, W, 2); }
  if (L) {
    L.quests.forEach((q, j) => drawBarrier(ORG(j) + 400, gate[j] || 0, j));
    let r; L.quests.forEach((q, j) => { const sm = sims[j]; let rr = SCENES[q.type].draw(sm); if (j === sj && scene) { if (sm.ph === 0) rr = { x: sm.qx, y: sm.qy, pose: sm.cl ? 'climb' : '', run: sm.run, f: sm.af }; sm.last = rr; r = rr; } });
    x.strokeStyle = '#fff'; x.lineWidth = 3; line(FLAG, GY, FLAG, GY - 90);
    x.fillStyle = '#ffc247'; x.beginPath(); x.moveTo(FLAG, GY - 90); x.lineTo(FLAG + 44, GY - 74); x.lineTo(FLAG, GY - 58); x.fill();
    if (scene) incog(r.x, r.y, r.f || 1, r.pose, r.rot || 0, 0, r.run); else incog(p.x, p.y, p.f, '', 0, p.g ? p.sq : cl(Math.abs(p.vy) / 2800, 0, .2), false, !p.g);
    parts.forEach(q => { x.globalAlpha = cl(q.l * 2); x.fillStyle = q.c; x.fillRect(q.x, q.y, 4, 4); }); x.globalAlpha = 1;
    if (!scene) meta.front();
  }
  if (E) E.fg(cam, t);
  x.restore();
  if (E) E.amb(t);
  if (introT > 0 && L) { x.globalAlpha = cl(introT, 0, 1); x.fillStyle = 'rgba(6,10,28,.72)'; x.fillRect(0, H / 2 - 70, W, 130); txt('LEVEL ' + (li + 1), W / 2, H / 2 - 28, '#ffc247', 'bold 18px "Trebuchet MS",sans-serif'); txt(E ? E.title : L.name, W / 2, H / 2 + 14, '#fff', 'bold 34px "Trebuchet MS",sans-serif'); txt(L.topic, W / 2, H / 2 + 44, '#5ef0ff', '15px "Trebuchet MS",sans-serif'); x.globalAlpha = 1; }
  if (L && cq && sj < L.quests.length && cq.title && (inZone() || st === 'sim')) {
    x.fillStyle = 'rgba(8,12,34,.72)'; x.beginPath(); x.roundRect(W / 2 - 330, 46, 660, 46, 12); x.fill();
    txt(cq.title, W / 2, 66, '#ffc247', 'bold 15px "Trebuchet MS",sans-serif'); txt(cq.story, W / 2, 85, '#eaf0ff', '13px "Trebuchet MS",sans-serif');
  }
  const vg = x.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, H * .95); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = vg; x.fillRect(0, 0, W, H);
}
function loop(ms) { const dt = Math.min(.05, (ms - last) / 1000 || 0); last = ms; update(dt); render(dt); requestAnimationFrame(loop); }
function fit() {
  const vw = window.innerWidth, vh = window.innerHeight; if (!(vw > 0 && vh > 0)) return; const small = vh < 540, ph = small ? 62 : 92, ah = Math.max(150, vh - ph), asp = vw / ah;
  W = Math.max(840, Math.min(1120, Math.round(H * asp)));
  const cw = Math.min(vw, ah * W / H), ch = cw * H / W, dpr = Math.min(2, window.devicePixelRatio || 1);
  K = Math.max(.5, Math.min(dpr * cw / W, 2600 / W)); cv.width = Math.round(W * K); cv.height = Math.round(H * K);
  cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
  document.documentElement.style.setProperty('--cw', cw + 'px'); document.documentElement.style.setProperty('--ph', ph + 'px');
}
addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 250)); if (window.visualViewport) visualViewport.addEventListener('resize', fit); fit();
$('fs').onclick = () => { const d = document, e = d.documentElement; if (!d.fullscreenElement && !d.webkitFullscreenElement) (e.requestFullscreen || e.webkitRequestFullscreen || (() => {})).call(e); else (d.exitFullscreen || d.webkitExitFullscreen || (() => {})).call(d); };
meta.bind(); menu(); requestAnimationFrame(loop);
