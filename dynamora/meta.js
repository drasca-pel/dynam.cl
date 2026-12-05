/* Dynamora meta layer: coins, shop, 9 characters, number guns, number enemies, spikes and checkpoints. */
const CHARS = [
  { id: 'incog', name: 'Incog', price: 0, perk: 'The hero. Free.', st: {} },
  { id: 'archimedes', name: 'Archimedes', price: 150, perk: '+10% coins', st: { coin: .1 } },
  { id: 'galileo', name: 'Galileo Galilei', price: 350, perk: '+1 max HP', st: { hp: 1 } },
  { id: 'newton', name: 'Isaac Newton', price: 650, perk: '+25% blaster damage', st: { dmg: .25 } },
  { id: 'lovelace', name: 'Ada Lovelace', price: 1000, perk: 'Guns fire 15% faster', st: { fr: .15 } },
  { id: 'curie', name: 'Marie Curie', price: 1500, perk: '+1 max HP, +10% blaster damage', st: { hp: 1, dmg: .1 } },
  { id: 'tesla', name: 'Nikola Tesla', price: 2200, perk: '+20% speed, 15% faster fire', st: { spd: .2, fr: .15 } },
  { id: 'einstein', name: 'Albert Einstein', price: 3200, perk: '+40% blaster damage, +10% coins', st: { dmg: .4, coin: .1 } },
  { id: 'ultra', name: 'Incog Ultra', price: 5000, perk: '+2 HP, +60% damage, +30% coins, +15% speed', st: { hp: 2, dmg: .6, coin: .3, spd: .15 } }
];
const GUNS = {
  blaster: { name: 'Negative Digit Blaster', sym: '\u2212', col: '#5ef0ff', desc: 'Fires negative digits. Each shot adds \u2212n to an enemy\u2019s number.', lv: [{ p: 1, cd: .30 }, { p: 2, cd: .26 }, { p: 3, cd: .22 }, { p: 4, cd: .18 }, { p: 5, cd: .15 }], cost: [0, 60, 150, 320, 700] },
  divider: { name: 'Division Cannon', sym: '\u00F7', col: '#ffc247', desc: 'Divides an enemy\u2019s number. Big numbers shrink fast.', lv: [{ k: 2, cd: 1.4 }, { k: 3, cd: 1.1 }, { k: 4, cd: 1.0 }, { k: 5, cd: .9 }, { k: 6, cd: .8 }], cost: [450, 350, 700, 1300, 2400] },
  rooter: { name: 'Root Launcher', sym: '\u221A', col: '#9be26b', desc: 'Takes the square root of an enemy\u2019s number. Blast hits nearby enemies from Lv 3.', lv: [{ cd: 1.8, r: 0 }, { cd: 1.5, r: 0 }, { cd: 1.3, r: 110 }, { cd: 1.1, r: 150 }, { cd: .9, r: 200 }], cost: [1400, 900, 1800, 3200, 5200] },
  zero: { name: 'Zero Ray', sym: '\u00D70', col: '#ff7a9a', desc: 'Multiplies an enemy\u2019s number by 0. Long recharge.', lv: [{ cd: 7 }, { cd: 5.5 }, { cd: 4.5 }, { cd: 3.5 }, { cd: 2.5 }], cost: [4000, 2500, 4500, 7000, 10000] }
};
const SAVE = Object.assign({ coins: 0, chars: ['incog'], char: 'incog', guns: { blaster: 1 }, gun: 'blaster', cp: null }, JSON.parse(localStorage.dynamoraSave || '{}'));
const persist = () => { localStorage.dynamoraSave = JSON.stringify(SAVE); };
const $m = id => document.getElementById(id);

const meta = {
  enemies: [], bullets: [], hostile: [], heals: [], coins: [], spikes: [], texts: [], cd: 0, inv: 0, flash: 0, tab: 'chars',
  cur() { return SAVE.char; },
  ch() { return CHARS.find(c => c.id === SAVE.char) || CHARS[0]; },
  stat(k) { return this.ch().st[k] || 0; },
  maxHp() { return 3 + this.stat('hp'); },
  hearts() { const m = this.maxHp(), h = Math.max(0, p.hp | 0); return '\u2764'.repeat(h) + '\u2661'.repeat(Math.max(0, m - h)); },
  hud() { const c = $m('hc'); if (c) c.textContent = '\u25CF ' + SAVE.coins; },
  pop(X, Y, s, c) { this.texts.push({ x: X, y: Y, s, c, t: 1.1 }); },
  award(n) { n = Math.round(n * (1 + this.stat('coin'))); SAVE.coins += n; persist(); this.pop(p.x, p.y - 70, '+' + n, '#ffc247'); Snd.sfx.coin(); hud(); },
  /* ---- world objects ---- */
  init() {
    this.enemies = []; this.bullets = []; this.hostile = []; this.coins = []; this.spikes = []; this.texts = []; this.heals = []; const n = L.quests.length;
    for (let j = Math.max(-1, sj - 1); j < n; j++) {
      const intro = j < 0, a = intro ? 140 : ORG(j) + 640, w = intro ? 320 : CW - 30, f = intro ? 2 : (li * 2 + j) % 3;
      for (let k = 0; k < 6; k++) { const cx = a + w * (k + 1) / 7; this.coins.push({ x: cx, y: gy(cx) - 48 - Math.sin(k / 5 * Math.PI) * 34, v: k === 3 ? 5 : 1, got: false }); }
      if (!intro && (j % 2 === 1 || j === n - 1)) { const hx = a + w * .5; this.heals.push({ x: hx, y: gy(hx) - 54, got: false }); }
      if (intro) continue;
      if (f === 2) this.spikes.push({ x: a + w * .5, w: 40 }); if (f === 0) this.spikes.push({ x: ORG(j) + 596, w: 30 });
      const cnt = Math.min(4, 1 + Math.floor(li / 1.5) + Math.floor(j / 3));
      const base = [12, 24, 42, 68, 100][Math.min(li, 4)] + Math.floor(j * (4 + li * 1.5));
      for (let k = 0; k < cnt; k++) { const val = base + ((j * 13 + k * 11 + li * 7) % Math.max(8, Math.floor(base * .55))); this.enemies.push({ x: a + w * (.16 + .68 * (k + 1) / (cnt + 1)), min: a, max: a + w, dir: k % 2 ? 1 : -1, spd: 48 + li * 9 + (j * 11 + k * 17) % 30, val, v0: val, hurt: 0, y: GY, kind: (j + k + li) % 3, shotCd: .8 + ((j + k) % 4) * .35 }); }
    }
  },
  resume(i) {
    const n = L.quests.length, cp = SAVE.cp; let s0 = 0; if (cp && cp.li === i && cp.sj > 0 && cp.sj <= n) s0 = cp.sj;
    sj = s0; SAVE.cp = { li: i, sj: s0 }; persist();
    for (let j = 0; j < s0; j++) { const q = L.quests[j], S_ = SCENES[q.type], sm = S_.init(ORG(j), q.data, q.answer(q.data) * q.mar, true); sm.ph = 1; for (let k = 0; k < 30000 && !sm.done; k++) S_.step(sm, 1 / 240); sims[j] = sm; gate[j] = 1; }
    p.x = s0 === 0 ? 80 : ORG(s0 - 1) + 480; p.y = -60; p.hp = this.maxHp(); this.inv = 0; this.cd = 0; this.init();
  },
  onSolved() { SAVE.cp = { li, sj }; persist(); this.award(40 + li * 10); },
  levelDone() { this.award(150 + li * 50); SAVE.cp = null; persist(); },
  clearCp() { SAVE.cp = null; persist(); },
  respawn() { p.hp = this.maxHp(); this.inv = 2; p.x = sj === 0 ? 80 : ORG(sj - 1) + 480; p.y = -60; p.vy = 0; this.init(); $m('msg').textContent = 'You fell! Back at your checkpoint \u2013 your progress is kept.'; hud(); },
  hurt(kx) { if (this.inv > 0) return; p.hp--; this.inv = 1.4; p.vy = -330; p.x = Math.max(20, p.x + kx); shake = .3; Snd.sfx.bad(); hud(); if (p.hp <= 0) this.respawn(); },
  rad(e) { return 16 + Math.min(14, String(e.val).length * 4); },
  /* ---- combat ---- */
  fire() { const d = GUNS[SAVE.gun].lv[(SAVE.guns[SAVE.gun] || 1) - 1]; this.cd = d.cd * (1 - this.stat('fr')); this.bullets.push({ x: p.x + p.f * 22, y: p.y - 34, vx: p.f * 620, life: 1.0, g: SAVE.gun, lv: SAVE.guns[SAVE.gun] || 1 }); this.flash = .08; Snd.sfx.shot(); },
  hitEnemy(e, b, splash) {
    const d = GUNS[b.g].lv[b.lv - 1], before = e.val; let operation, after;
    if (b.g === 'blaster') { const n = Math.max(1, Math.round(d.p * (1 + this.stat('dmg')))); after = Math.max(0, before - n); operation = `${this.num(before)} − ${n} = ${this.num(after)}`; }
    else if (b.g === 'divider') { after = before / d.k; operation = `${this.num(before)} ÷ ${d.k} = ${this.num(after)}`; }
    else if (b.g === 'rooter') { const root = Math.floor(Math.sqrt(Math.max(0, before))); after = root >= before ? 0 : root; operation = before <= 1 ? `√${this.num(before)} → 0` : `⌊√${this.num(before)}⌋ = ${this.num(after)}`; }
    else { after = 0; operation = `${this.num(before)} × 0 = 0`; }
    e.val = after; e.hurt = .25; this.pop(e.x, e.y - 56, operation, GUNS[b.g].col); Snd.sfx.hit(); if (e.val <= .001) this.kill(e);
    if (b.g === 'rooter' && d.r && !splash) this.enemies.forEach(o => { if (o !== e && !o.dead && Math.abs(o.x - e.x) < d.r) this.hitEnemy(o, b, true); });
  },
  num(v) { return Number.isInteger(v) ? String(v) : String(+v.toFixed(2)); },
  kill(e) { if (e.dead) return; e.dead = true; spawn(e.x, e.y - 20, 22, '#ffc247', 160); const n = Math.round((2 + e.v0 / 2) * (1 + this.stat('coin'))); SAVE.coins += n; persist(); this.pop(e.x, e.y - 74, '+' + n, '#ffc247'); Snd.sfx.coin(); hud(); },
  update(dt) {
    this.cd -= dt; this.inv = Math.max(0, this.inv - dt); this.flash = Math.max(0, this.flash - dt);
    if ((keys.f || keys.j || keys.k || tc.f) && this.cd <= 0) this.fire();
    this.bullets.forEach(b => { b.x += b.vx * dt; if (sj < L.quests.length && b.x > ORG(sj) + 400) b.life = 0; b.life -= dt; if (b.y > gy(b.x) + 4 || b.x < 0) b.life = 0;
      for (const e of this.enemies) { if (e.dead) continue; const r = this.rad(e); if (Math.abs(b.x - e.x) < r + 8 && Math.abs(b.y - (e.y - r)) < r + 12) { this.hitEnemy(e, b); b.life = 0; break; } } });
    this.bullets = this.bullets.filter(b => b.life > 0);
    this.enemies.forEach(e => { if (e.dead) return; e.x += e.dir * e.spd * dt; if (e.x < e.min) { e.x = e.min; e.dir = 1; } if (e.x > e.max) { e.x = e.max; e.dir = -1; } e.y = gy(e.x); e.hurt = Math.max(0, e.hurt - dt);
      const r = this.rad(e); if (Math.abs(p.x - e.x) < r + 8 && p.y > e.y - r * 2 + 8) this.hurt(e.dir * 40);
      e.shotCd -= dt; const dx = p.x - e.x; if (Math.abs(dx) < 520 && e.shotCd <= 0) { const dir = Math.sign(dx) || -e.dir; this.hostile.push({ x: e.x, y: e.y - r, vx: dir * (190 + li * 24), vy: -24, life: 2.8 }); e.shotCd = Math.max(.75, 2.2 - li * .12) + ((e.kind || 0) * .18); }
    });
    this.enemies = this.enemies.filter(e => !e.dead);
    this.hostile.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; if (Math.hypot(p.x - b.x, (p.y - 30) - b.y) < 24) { this.hurt(Math.sign(b.vx) * 55); b.life = 0; } });
    this.hostile = this.hostile.filter(b => b.life > 0);
    this.spikes.forEach(s => { if (Math.abs(p.x - s.x) < s.w / 2 + 6 && p.y > gy(s.x) - 12) this.hurt(-p.f * 40); });
    this.heals.forEach(h => { if (h.got || Math.abs(p.x - h.x) > 28 || Math.abs((p.y - 26) - h.y) > 42) return;
      if (p.hp < this.maxHp()) { h.got = true; p.hp++; this.pop(h.x, h.y - 20, '+1 \u2764', '#ff5a78'); Snd.sfx.coin(); spawn(h.x, h.y, 14, '#ff5a78', 90); hud(); } else if (!h.note || h.note < t) { h.note = t + 1.6; this.pop(h.x, h.y - 26, 'Health full', '#ffc247'); } });
    this.coins.forEach(c => { if (!c.got && Math.abs(p.x - c.x) < 24 && Math.abs((p.y - 26) - c.y) < 36) { c.got = true; const n = Math.round(c.v * (1 + this.stat('coin'))); SAVE.coins += n; persist(); this.pop(c.x, c.y - 16, '+' + n, '#ffc247'); Snd.sfx.coin(); hud(); } });
    this.texts.forEach(q => { q.t -= dt; q.y -= 36 * dt; }); this.texts = this.texts.filter(q => q.t > 0);
  },
  /* ---- drawing (world space) ---- */
  draw(cam, t) {
    if (!L) return;
    this.spikes.forEach(s => { if (s.x < cam - 60 || s.x > cam + W + 60) return; const y = gy(s.x); x.fillStyle = '#4a5578'; x.fillRect(s.x - s.w / 2 - 2, y - 3, s.w + 4, 5); x.fillStyle = '#d5deef'; x.strokeStyle = '#2a3260'; x.lineWidth = 1.5;
      for (let k = -2; k < 2; k++) { x.beginPath(); x.moveTo(s.x + k * 10 + 1, y - 3); x.lineTo(s.x + k * 10 + 6, y - 21); x.lineTo(s.x + k * 10 + 11, y - 3); x.closePath(); x.fill(); x.stroke(); } });
    this.heals.forEach(h => { if (h.got || h.x < cam - 40 || h.x > cam + W + 40) return; const by = h.y + Math.sin(t * 3 + h.x) * 4, sc = 1 + .08 * Math.sin(t * 6); glow(h.x, by, 38, 'rgba(255,80,110,.45)'); x.save(); x.translate(h.x, by); x.scale(sc, sc); x.fillStyle = '#ff4a6a'; x.strokeStyle = '#7a1230'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(0, 13); x.bezierCurveTo(-24, -4, -13, -23, 0, -8); x.bezierCurveTo(13, -23, 24, -4, 0, 13); x.closePath(); x.fill(); x.stroke(); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(-7, -8, 3.5, 2.2, -.6, 0, 7); x.fill(); x.restore(); });
    this.coins.forEach(c => { if (c.got || c.x < cam - 30 || c.x > cam + W + 30) return; const w = Math.max(.2, Math.abs(Math.cos(t * 3 + c.x * .01))), cy = c.y + Math.sin(t * 3 + c.x) * 3, r = c.v > 1 ? 11 : 8;
      x.save(); x.translate(c.x, cy); x.scale(w, 1); const g = x.createRadialGradient(-2, -2, 1, 0, 0, r); g.addColorStop(0, '#fff3b0'); g.addColorStop(1, '#e0a010'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.strokeStyle = '#8a5a00'; x.lineWidth = 2; x.stroke(); x.restore(); });
    this.enemies.forEach(e => { if (e.x > cam - 60 && e.x < cam + W + 60) this.drawEnemy(e, t); });
    this.bullets.forEach(b => { const g = GUNS[b.g]; txt(b.g === 'blaster' ? '\u2212' + Math.max(1, Math.round(g.lv[b.lv - 1].p * (1 + this.stat('dmg')))) : g.sym, b.x, b.y + 5, g.col, 'bold 18px "Trebuchet MS",sans-serif'); });
    this.hostile.forEach(b => { x.fillStyle = '#ff5268'; x.shadowColor = '#ff5268'; x.shadowBlur = 10; x.beginPath(); x.arc(b.x, b.y, 6, 0, 7); x.fill(); x.shadowBlur = 0; });
    this.texts.forEach(q => { x.globalAlpha = cl(q.t * 2); txt(q.s, q.x, q.y, q.c, 'bold 17px "Trebuchet MS",sans-serif'); x.globalAlpha = 1; });
  },
  drawEnemy(e, t) {
    const r = this.rad(e), y = e.y - r - Math.abs(Math.sin(t * 6 + e.x)) * 4, v = e.val, c = v < 25 ? ['#8bf08b', '#2e8a3e'] : v < 70 ? ['#ffd070', '#c26a10'] : ['#ff7a8a', '#8a1a30'];
    x.save(); x.globalAlpha = .3; x.fillStyle = '#000'; x.beginPath(); x.ellipse(e.x, e.y + 2, r * .9, 5, 0, 0, 7); x.fill(); x.restore();
    const g = x.createRadialGradient(e.x - r * .3, y - r * .4, 2, e.x, y, r); g.addColorStop(0, e.hurt > 0 ? '#ffffff' : c[0]); g.addColorStop(1, c[1]); x.fillStyle = g;
    x.beginPath(); if (e.kind === 1) { x.moveTo(e.x-r,y); x.lineTo(e.x-r*.65,y-r); x.lineTo(e.x-r*.15,y-r*.72); x.lineTo(e.x+r*.35,y-r); x.lineTo(e.x+r,y-r*.25); x.lineTo(e.x+r*.75,y+r*.75); x.lineTo(e.x-r*.7,y+r*.75); x.closePath(); } else if (e.kind === 2) { x.ellipse(e.x,y,r*1.12,r*.78,0,0,Math.PI*2); } else { x.arc(e.x,y,r,0,7); } x.fill(); x.strokeStyle = '#0a0f24'; x.lineWidth = 3; x.stroke();
    x.fillStyle = '#fff'; x.beginPath(); x.ellipse(e.x - r * .32, y - r * .42, r * .2, r * .17, 0, 0, 7); x.ellipse(e.x + r * .32, y - r * .42, r * .2, r * .17, 0, 0, 7); x.fill(); x.fillStyle = '#0a0f24'; x.beginPath(); x.arc(e.x - r * .32 + e.dir * 2, y - r * .42, r * .08, 0, 7); x.arc(e.x + r * .32 + e.dir * 2, y - r * .42, r * .08, 0, 7); x.fill();
    x.strokeStyle = '#0a0f24'; x.lineWidth = 3; line(e.x - r * .55, y - r * .72, e.x - r * .15, y - r * .58); line(e.x + r * .55, y - r * .72, e.x + r * .15, y - r * .58);
    x.font = 'bold ' + (r * .95 | 0) + 'px "Trebuchet MS",sans-serif'; x.textAlign = 'center'; x.lineWidth = 4; x.strokeStyle = '#0a0f24'; x.strokeText(String(this.num(v)), e.x, y + r * .62); x.fillStyle = '#fff'; x.fillText(String(this.num(v)), e.x, y + r * .62);
    const bw = Math.max(42, r * 2.2), bh = 6, ratio = Math.max(0, Math.min(1, v / e.v0)); x.fillStyle = '#161a2e'; x.fillRect(e.x - bw/2, y - r - 17, bw, bh); x.fillStyle = ratio > .5 ? '#72e08a' : ratio > .22 ? '#ffc247' : '#ff6575'; x.fillRect(e.x - bw/2, y - r - 17, bw * ratio, bh); x.font = 'bold 10px sans-serif'; x.lineWidth = 2; x.strokeStyle = '#0a0f24'; x.strokeText('HP ' + this.num(v), e.x, y - r - 21); x.fillStyle = '#fff'; x.fillText('HP ' + this.num(v), e.x, y - r - 21);
  },
  front() {
    const g = GUNS[SAVE.gun]; x.fillStyle = '#2a3260'; x.fillRect(p.x + p.f * 14 - (p.f < 0 ? 18 : 0), p.y - 34, 18, 8); x.fillStyle = g.col; x.fillRect(p.x + p.f * 14 - (p.f < 0 ? 18 : 0) + 3, p.y - 33, 12, 4);
    if (this.flash > 0) { x.fillStyle = g.col; x.beginPath(); x.arc(p.x + p.f * 36, p.y - 30, 7, 0, 7); x.fill(); }
    if (this.inv > 0) { x.strokeStyle = 'rgba(94,240,255,' + (.3 + .3 * Math.sin(t * 20)) + ')'; x.lineWidth = 3; x.beginPath(); x.arc(p.x, p.y - 30, 34, 0, 7); x.stroke(); }
  },
  /* ---- shop ---- */
  open() { $m('shopv').classList.remove('hide'); this.render(); },
  gunStat(id, lv) { const d = GUNS[id].lv[lv - 1]; return id === 'blaster' ? '\u2212' + d.p + ' HP per shot, ' + (1 / d.cd).toFixed(1) + ' shots/s' : id === 'divider' ? '\u00F7' + d.k + ' every ' + d.cd + ' s' : id === 'rooter' ? '\u221A every ' + d.cd + ' s' + (d.r ? ', blast ' + d.r + ' px' : '') : '\u00D70 every ' + d.cd + ' s'; },
  render() {
    $m('shopc').textContent = '\u25CF ' + SAVE.coins + ' coins'; $m('tabC').classList.toggle('on', this.tab === 'chars'); $m('tabG').classList.toggle('on', this.tab === 'guns');
    $m('shoplist').innerHTML = this.tab === 'chars' ? CHARS.map(ch => { const own = SAVE.chars.includes(ch.id), sel = SAVE.char === ch.id;
      return `<div class="card${sel ? ' sel' : ''}"><div class="sp" style="background-image:url(assets/char_${ch.id}.png)"></div><b>${ch.name}</b><small>${ch.perk}</small>` + (own ? `<button data-a="eq" data-id="${ch.id}"${sel ? ' disabled' : ''}>${sel ? 'Equipped' : 'Equip'}</button>` : `<button data-a="buy" data-id="${ch.id}"${SAVE.coins < ch.price ? ' disabled' : ''}>Buy \u25CF ${ch.price}</button>`) + '</div>'; }).join('')
      : Object.keys(GUNS).map(id => { const g = GUNS[id], lv = SAVE.guns[id] || 0, sel = SAVE.gun === id;
        return `<div class="card${sel ? ' sel' : ''}"><div class="gs" style="color:${g.col}">${g.sym}</div><b>${g.name}</b><small>${g.desc}</small><small>${lv ? 'Level ' + lv + '/5 \u2013 ' + this.gunStat(id, lv) : 'Not owned \u2013 ' + this.gunStat(id, 1)}</small>`
          + (lv ? `<button data-a="eqg" data-id="${id}"${sel ? ' disabled' : ''}>${sel ? 'Equipped' : 'Equip'}</button>` : `<button data-a="bug" data-id="${id}"${SAVE.coins < g.cost[0] ? ' disabled' : ''}>Buy \u25CF ${g.cost[0]}</button>`)
          + (lv && lv < 5 ? `<button data-a="up" data-id="${id}"${SAVE.coins < g.cost[lv] ? ' disabled' : ''}>Upgrade to Lv ${lv + 1} \u25CF ${g.cost[lv]}</button>` : '') + '</div>'; }).join('');
  },
  act(a, id) {
    if (a === 'buy') { const c = CHARS.find(k => k.id === id); if (c && SAVE.coins >= c.price && !SAVE.chars.includes(id)) { SAVE.coins -= c.price; SAVE.chars.push(id); SAVE.char = id; } }
    else if (a === 'eq') { if (SAVE.chars.includes(id)) SAVE.char = id; }
    else if (a === 'bug') { const g = GUNS[id]; if (g && !SAVE.guns[id] && SAVE.coins >= g.cost[0]) { SAVE.coins -= g.cost[0]; SAVE.guns[id] = 1; SAVE.gun = id; } }
    else if (a === 'up') { const g = GUNS[id], lv = SAVE.guns[id] || 0; if (g && lv && lv < 5 && SAVE.coins >= g.cost[lv]) { SAVE.coins -= g.cost[lv]; SAVE.guns[id] = lv + 1; } }
    else if (a === 'eqg') { if (SAVE.guns[id]) SAVE.gun = id; }
    persist(); if (typeof p !== 'undefined' && p) p.hp = Math.min(this.maxHp(), p.hp || this.maxHp()); hud(); this.render(); Snd.sfx.click();
  },
  bind() {
    $m('shopb').onclick = () => this.open(); $m('sh2').onclick = () => this.open(); $m('shb').onclick = () => $m('shopv').classList.add('hide');
    $m('tabC').onclick = () => { this.tab = 'chars'; this.render(); }; $m('tabG').onclick = () => { this.tab = 'guns'; this.render(); };
    $m('shoplist').onclick = e => { const b = e.target.closest ? e.target.closest('button') : null; if (b && !b.disabled) this.act(b.dataset.a, b.dataset.id); };
    $m('rl2').onclick = () => { $m('pm').classList.add('hide'); this.clearCp(); start(li); };
  }
};
