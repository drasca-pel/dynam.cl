/* Dynamora physics scenes (v1). Each scene has init / step / draw.
   The number the player types DRIVES the simulation: rope breaking strength, push force, running speed,
   or the speed Incog uses to time his jump. Units: SI (m, kg, N, s) internally; 60 px = 1 m on screen. */
const arw = (x1, y1, x2, y2, c, l) => { x.strokeStyle = x.fillStyle = c; x.lineWidth = 3; line(x1, y1, x2, y2); const a = Math.atan2(y2 - y1, x2 - x1);
  x.beginPath(); x.moveTo(x2, y2); x.lineTo(x2 - 9 * Math.cos(a - .4), y2 - 9 * Math.sin(a - .4)); x.lineTo(x2 - 9 * Math.cos(a + .4), y2 - 9 * Math.sin(a + .4)); x.fill();
  if (l) txt(l, x2 + Math.cos(a) * 16, y2 + Math.sin(a) * 16 + 4, c, 'bold 12px sans-serif'); };
const f1 = (n, p = 1) => (+n).toFixed(p).replace(/\.0+$/, '');
const U = 60, base = (o, d, v, acc) => ({ o, d, v, acc, t: 0, done: false, ok: false });
const SCENES = {
  /* Spring-ropes (k = 50 kN/m) hold the load at a junction. Tension is measured from stretch. Rating = your answer. */
  rope: { trig: -230, after: 240, mar: 1.05,
    init(o, d0, v0, acc0) {
      let d = d0, v = v0, acc = acc0;
      if (d0.mode === 'M') { d = { ...d0, m: v0 == null ? 60 : v0 }; v = v0 == null ? null : d0.R; acc = false; }
      if (d0.mode === 'A') { d = { ...d0, ang: v0 == null ? 35 : v0, ang2: v0 == null ? 35 : v0 }; v = v0 == null ? null : d0.R; acc = false; }
      const st_ = !!d.strut, s = base(o, d, v, acc), t1 = rad(d.ang), t2 = rad(d.ang2 || d.ang), ay = st_ ? 260 : 130, jy = st_ ? 140 : 250, W = d.m * G, S = Math.sin(t1 + t2), Te = [W * Math.cos(t2) / S, W * Math.cos(t1) / S];
      const hv = Math.abs(jy - ay), A = [o - hv / Math.tan(t1), o + hv / Math.tan(t2)].map((x0, i) => ({ x: x0, L0: Math.hypot(x0 - o, hv) + (st_ ? 1 : -1) * U * Te[i] / 50000 }));
      const R = v == null ? 1e9 : v * (acc ? 1.05 : 1);
      return Object.assign(s, { d0, acc: acc0, tg: st_ ? { x: o - 250, y: GY } : { path: [{ x: o, y: GY }, { x: o, y: jy + 48 }] }, A, ay, jy, x: o, y: jy, vx: 0, vy: 0, Rs: d.one ? (d.which === 1 ? [1e9, R] : [R, 1e9]) : [R, R], T: 0, broken: false, rel: false });
    },
    step(s, dt) {
      if (s.done) return; s.t += dt;
      if (!s.rel && !s.broken) {
        let fx = 0, fy = s.d.m * G; s.T = 0;
        s.A.forEach((a, i) => { const sg = s.d.strut ? -1 : 1, dx = a.x - s.x, dy = s.ay - s.y, len = Math.hypot(dx, dy), T = Math.max(0, sg * (len - a.L0) / U * 50000);
          s.T = Math.max(s.T, T); if (T > s.Rs[i]) s.broken = true; fx += sg * T * dx / len; fy += sg * T * dy / len; });
        s.vx += fx / s.d.m * U * dt; s.vy += fy / s.d.m * U * dt; s.vx *= 1 - 3 * dt; s.vy *= 1 - 3 * dt;
        if (s.v != null && s.t > 1.4 && !s.broken) { if (s.d.strut) { s.done = true; s.ok = true; } else { s.rel = true; s.vx = 130; s.vy = -320; } }
      } else s.vy += 1500 * dt;
      s.x += s.vx * dt; s.y += s.vy * dt;
      if ((s.rel || s.broken) && s.y + 48 >= GY) { s.y = GY - 48; if (s.t > .5) { s.done = true; s.ok = s.rel; } }
    },
    drawStrut(s) {
      const o = s.o, ay = s.ay, A = s.A, t1 = rad(s.d.ang), t2 = rad(s.d.ang2 || s.d.ang);
      x.fillStyle = '#6c7aa8'; A.forEach(a => x.fillRect(a.x - 9, ay, 18, GY - ay));
      x.strokeStyle = '#a9b4d6'; x.lineWidth = 11; A.forEach((a, i) => { if (s.broken) line(a.x, ay, a.x + (i ? -30 : 30), ay - 34 + s.t * 0); else line(a.x, ay, s.x, s.y); });
      x.strokeStyle = '#ffc247'; x.lineWidth = 2; x.beginPath(); x.arc(A[0].x, ay, 36, -t1, 0); x.stroke(); x.beginPath(); x.arc(A[1].x, ay, 36, Math.PI, Math.PI + t2); x.stroke();
      txt(s.d.ang + '\u00B0', A[0].x + 58, ay - 8, '#ffc247'); txt((s.d.ang2 || s.d.ang) + '\u00B0', A[1].x - 58, ay - 8, '#ffc247');
      x.fillStyle = '#8a6a3a'; x.fillRect(s.x - 46, s.y - 36, 92, 30); x.strokeStyle = '#4d3a1c'; x.lineWidth = 2; x.strokeRect(s.x - 46, s.y - 36, 92, 30);
      txt((s.d.load || 'Load') + ' ' + s.d.m * G + ' N', s.x, s.y - 16, '#fff', 'bold 12px sans-serif');
      if (s.d.mode === 'S' || s.d.R) txt('member limit ' + s.d.R + ' N', o, ay + 40, '#ff7a45');
      if (s.broken) txt('BUCKLED!', o, s.y - 60, '#ff7a45'); else if (s.v != null) txt('C = ' + s.T.toFixed(0) + ' N', o, ay + 22, '#5ef0ff');
      return { x: o - 250, y: GY };
    },
    draw(s) {
      if (s.d.strut) return SCENES.rope.drawStrut(s);
      const o = s.o, jy = s.jy, ay = s.ay, free = s.rel || s.broken, t1 = rad(s.d.ang), t2 = rad(s.d.ang2 || s.d.ang), A = s.A, am = s.d0.mode === 'A' && s.v == null, dg = s.d0.mode === 'A' ? 1 : 0;
      x.strokeStyle = '#6c7aa8'; x.lineWidth = 8; A.forEach(a => line(a.x, GY, a.x, ay));
      x.strokeStyle = '#ffc247'; x.lineWidth = 2; x.beginPath(); x.arc(o, jy, 34, Math.PI, Math.PI + t1); x.stroke(); x.beginPath(); x.arc(o, jy, 34, -t2, 0); x.stroke();
      txt(am ? '?' : (+s.d.ang).toFixed(dg) + '\u00B0', o - 62, jy - 6, '#ffc247'); txt(am ? '?' : (+(s.d.ang2 || s.d.ang)).toFixed(dg) + '\u00B0', o + 62, jy - 6, '#ffc247');
      if (s.d0.mode === 'A' || s.d0.mode === 'M') txt('rope limit ' + s.d0.R + ' N each', o, ay - 22, '#ff7a45');
      x.strokeStyle = '#ffe9a8'; x.lineWidth = 3;
      if (s.broken) { A.forEach((a, i) => line(a.x, ay, a.x + (i ? -12 : 12), ay + 60)); txt('SNAP!', o, ay - 40, '#ff7a45'); }
      else A.forEach(a => line(a.x, ay, s.rel ? o : s.x, s.rel ? jy : s.y));
      if (s.rel) { x.strokeStyle = '#ffc247'; x.beginPath(); x.arc(o, jy, 6, 0, 7); x.stroke(); }
      if (s.v != null && !free) txt('T = ' + s.T.toFixed(0) + ' N', o, ay - 6, '#5ef0ff');
      txt(s.d0.mode === 'M' && s.v == null ? (s.d.load || 'Incog') + ' ? kg' : (s.d.load || 'Incog') + ' ' + s.d.m + ' kg', s.x, s.y - 30);
      if (!free) arw(s.x, s.y + 6, s.x, s.y + 44, '#ff7a45', 'W = mg');
      return { x: s.x, y: s.y + 48, pose: free ? '' : 'hang', rot: free ? s.t * 6 : 0 };
    } },
  /* Rigid plank: theta'' = torque / I. Rock is launched by the plank's real angular speed. */
  lever: { trig: -280, after: 330, mar: 1.25,
    init(o, d0, v0, acc0) { let d = d0, v = v0, acc = acc0; if (d0.mode === 'M') { d = { ...d0, m: v0 == null ? 40 : v0 }; v = v0 == null ? null : d0.F; acc = false; }
      const ex = d.dr * U - 14; return Object.assign(base(o, d, v, acc), { d0, acc: acc0, tg: { x: o + ex * Math.cos(.12), y: GY - 28 - ex * Math.sin(.12) - 10 }, th: -.12, w: 0, F: v == null ? 0 : v * (acc ? 1.25 : 1), I: d.m * d.dl * d.dl + 25 * d.dr * d.dr, rk: { att: true, x: 0, y: 0, vx: 0, vy: 0 } }); },
    step(s, dt) {
      if (s.done) return; s.t += dt; const d = s.d, rk = s.rk;
      const tau = (s.F * d.dr - d.m * G * d.dl) * Math.cos(s.th);
      if (!(tau < 0 && s.th <= -.12)) { s.w += tau / s.I * dt; s.w *= 1 - 1.5 * dt; s.th += s.w * dt; }
      if (s.th < -.12) { s.th = -.12; s.w = Math.max(s.w, 0); }
      if (s.th > .2) { s.th = .2; if (rk.att) { rk.att = false; rk.x = s.o - d.dl * U; rk.y = GY - 28 + (-d.dl * U) * Math.sin(.2) - 10; rk.vy = -Math.max(250, s.w * d.dl * U * 1.5); rk.vx = -60; } s.w = 0; }
      if (!rk.att) { if (!rk.rest) { rk.vy += 900 * dt; rk.x += rk.vx * dt; rk.y += rk.vy * dt; if (rk.y >= GY) { rk.y = GY; rk.rest = true; s.rt = s.t; } } else if (s.t - s.rt > .8) { s.done = true; s.ok = true; } }
      if (s.t > 3 && rk.att) { s.done = true; s.ok = false; }
    },
    draw(s) {
      const o = s.o, d = s.d, a = s.th, c = Math.cos(a), n = Math.sin(a), W2 = (lx, ly) => ({ x: o + lx * c - ly * n, y: GY - 28 + lx * n + ly * c });
      x.fillStyle = '#8a93b8'; x.beginPath(); x.moveTo(o - 24, GY); x.lineTo(o + 24, GY); x.lineTo(o, GY - 26); x.fill();
      x.save(); x.translate(o, GY - 28); x.rotate(a); x.fillStyle = '#c28a4a'; x.fillRect(-d.dl * U - 30, -10, (d.dl + d.dr) * U + 60, 10);
      x.strokeStyle = '#ffc247'; x.lineWidth = 2; line(-d.dl * U, 14, d.dr * U, 14); txt(d.dl + ' m', -d.dl * U / 2, 32, '#ffc247'); txt(d.dr + ' m', d.dr * U / 2, 32, '#ffc247'); x.restore();
      const rp = s.rk.att ? W2(-d.dl * U, -10) : s.rk; x.fillStyle = '#7d8bb5'; x.fillRect(rp.x - 26, rp.y - 40, 52, 40); x.strokeStyle = '#4a5578'; x.lineWidth = 2; x.strokeRect(rp.x - 26, rp.y - 40, 52, 40); txt(s.d0.mode === 'M' && s.v == null ? '? kg' : d.m + ' kg', rp.x, rp.y - 16); if (s.rk.att) arw(rp.x, rp.y + 2, rp.x, rp.y + 34, '#ff7a45', 'W');
      const ip = W2(d.dr * U - 14, -10); { const ft = s.d0.mode === 'M' ? 'F = ' + s.d0.F + ' N' : s.v == null ? 'F = ?' : ''; if (ft) txt(ft, ip.x + 42, ip.y - 50, '#5ef0ff'); }
      return { x: ip.x, y: ip.y, pose: 'push', rot: a };
    } },
  /* Coulomb friction: static threshold mu*m*g, then a = (F - 0.7*mu*m*g)/m. */
  brick: { trig: -200, after: 150, mar: 1.25,
    init(o, d0, v0, acc0) { let d = d0, v = v0, acc = acc0; if (d0.mode === 'Mu') { d = { ...d0, mu: v0 == null ? .4 : v0 }; v = v0 == null ? null : d0.P; acc = false; }
      return Object.assign(base(o, d, v, acc), { d0, acc: acc0, tg: { x: o - 70, y: GY }, m: 0, vm: 0, F: v == null ? 0 : v * (acc ? 1.25 : 1), mv: false }); },
    step(s, dt) {
      if (s.done) return; s.t += dt; const N = s.d.m * G;
      if (!s.mv && s.F > s.d.mu * N) s.mv = true;
      if (s.mv) { s.vm = Math.max(0, s.vm + (s.F - .7 * s.d.mu * N) / s.d.m * dt); s.m += s.vm * dt; if (s.m * U >= 200) s.F = 0; }
      if (s.m * U >= 200 && s.vm === 0) { s.done = true; s.ok = true; } else if (s.t > 2.5 && !s.mv) { s.done = true; s.ok = false; }
    },
    draw(s) {
      const o = s.o, d = s.d, bx = o - 36 + s.m * U, al = 1;
      x.strokeStyle = '#ffffff55'; x.lineWidth = 2; for (let i = -140; i < 300; i += 14) line(o + i, GY + 4, o + i + 8, GY + 10);
      x.save(); x.globalAlpha = al; x.fillStyle = '#b5523b'; x.beginPath(); x.roundRect(bx, GY - 48, 72, 48, 5); x.fill();
      x.strokeStyle = '#7a2f20'; line(bx, GY - 24, bx + 72, GY - 24); line(bx + 36, GY - 48, bx + 36, GY - 24);
      txt((d.obj ? d.obj + ' ' : '') + d.m + ' kg', bx + 36, GY - 58); txt('\u03BC = ' + (s.d0.mode === 'Mu' && s.v == null ? '?' : d.mu), bx + 36, GY - 80, '#ffc247');
      arw(bx + 36, GY - 24, bx + 36, GY + 2, '#ff7a45', 'W'); arw(bx + 36, GY - 24, bx + 36, GY - 52, '#9be26b', 'N'); arw(bx + 72, GY - 8, bx + 40, GY - 8, '#ff7a45', 'f'); x.restore();
      if (s.d0.mode === 'Mu') txt('P = ' + s.d0.P + ' N', bx - 50, GY - 80, '#5ef0ff'); else if (s.v == null) txt('P = ?', bx - 50, GY - 80, '#5ef0ff'); if (s.v != null && !s.mv) txt('stuck!', bx - 40, GY - 80, '#ff7a45');
      return { x: bx - 34 - (s.v != null && !s.mv ? Math.min(s.t, .8) * 40 : 0), y: GY, pose: 'push' };
    } },
  /* Constant-speed run against a closing door. Sim time runs 3x faster than the clock. */
  run: { trig: -340, after: 40, mar: 1.04,
    init(o, d0, v0, acc0) { let d = d0, v = v0, acc = acc0; if (d0.mode === 'S') { d = { ...d0, s: v0 == null ? 50 : v0 }; v = v0 == null ? null : d0.v; acc = false; }
      return Object.assign(base(o, d, v, acc), { d0, acc: acc0, tg: { x: o - 330, y: GY }, xm: 0, vv: v == null ? 0 : v * (acc ? 1.04 : 1), st: 0, pass: undefined, raw() { return 110 * (1 - cl((this.st - (this.d.t - .2)) / .2)); }, gap() { return this.pass && this.xm * 300 / this.d.s < 375 ? 110 : this.raw(); } }); },
    step(s, dt) {
      if (s.done || s.v == null) return; s.t += dt; s.st += dt * 3; const px = s.xm * 300 / s.d.s;
      if (px >= 294 && s.pass === undefined) s.pass = s.raw() >= 48;
      if (px >= 294 && !s.pass) { if (s.t > 1.4) { s.done = true; s.ok = false; } return; }
      s.xm = s.vv * s.st; if (s.xm * 300 / s.d.s >= 370) { s.done = true; s.ok = true; }
    },
    draw(s) {
      const o = s.o, d = s.d; const gap = s.v == null ? 110 : s.gap();
      x.strokeStyle = '#ffc247'; x.lineWidth = 2; x.setLineDash([6, 6]); line(o - 330, GY + 22, o - 30, GY + 22); x.setLineDash([]);
      line(o - 330, GY + 14, o - 330, GY + 30); line(o - 30, GY + 14, o - 30, GY + 30); txt((s.d0.mode === 'S' && s.v == null ? '?' : d.s) + ' m', o - 180, GY + 44, '#ffc247'); if (s.d0.mode === 'S') txt('v = ' + s.d0.v + ' m/s', o - 330, GY - 70, '#5ef0ff');
      x.fillStyle = '#243066'; x.fillRect(o - 50, GY - 160, 20, 160); x.fillRect(o + 20, GY - 160, 20, 160); x.fillRect(o - 50, GY - 170, 90, 12);
      x.fillStyle = '#d4553a'; x.fillRect(o - 30, GY - 158, 50, 158 - gap); txt('closes in ' + d.t + ' s', o - 5, GY - 184, '#ff7a45');
      const px = Math.min(s.xm * 300 / d.s, s.gap && s.v != null && gap < 48 ? 294 : 1e9);
      if (s.v == null && !s.d0.mode) txt('v = ?', o - 330, GY - 70, '#5ef0ff');
      return { x: o - 330 + px, y: GY, run: s.v != null && !s.done };
    } },
  /* Boulder slides down a frictionless slope (a = g sin(a)). Incog times his jump using YOUR speed. */
  slope: { trig: -300, after: 140, mar: 1,
    init(o, d0, v0, acc0) {
      let d = d0, v = v0, ve = v0, acc = acc0; const sa = d0.ang ? Math.sin(rad(d0.ang)) : 150 / Math.hypot(220, 150);
      if (d0.mode === 'H') { d = { ...d0, h: v0 == null ? 5 : v0 }; v = v0 == null ? null : d0.v; ve = d0.v; acc = false; }
      const Ls = d.h / sa, Le = d0.mode === 'H' ? d0.v * d0.v / (2 * G) / sa : Ls, tj = v == null ? 1e9 : Le / (ve / 2) + (70 / U) / ve - .373;
      return Object.assign(base(o, d, v, acc), { d0, acc: acc0, tg: { x: o + 120, y: GY }, sa, Ls, s: 0, vm: 0, fl: 0, tj, iy: GY, ivy: 0, ivx: 0, ix: o + 120, air: false, hit: false, ang: 0, bx: o - 184, by: GY - 172 });
    },
    step(s, dt) {
      if (s.done || s.v == null) return; s.t += dt; const o = s.o;
      if (s.s < s.Ls) { s.vm += G * s.sa / (1 + (s.d.k || 0)) * dt; s.s += s.vm * dt; const f = Math.min(1, s.s / s.Ls); s.bx = lerp(o - 184, o + 50, f); s.by = lerp(GY - 172, GY - 22, f); }
      else { s.bx = Math.min(o + 310, s.bx + s.vm * U * dt); s.by = GY - 22; if (s.bx >= o + 310) s.vm = 0; }
      s.ang += s.vm * dt * 4;
      if (!s.air && !s.hit && s.t >= s.tj) { s.air = true; s.ivy = -560; }
      if (s.air || s.hit) { s.ivy += 1500 * dt; s.iy += s.ivy * dt; s.ix += s.ivx * dt; if (s.iy >= GY) { s.iy = GY; s.air = false; s.ivy = 0; if (s.hit) { s.done = true; s.ok = false; } } }
      if (!s.hit && Math.abs(s.bx - s.ix) < 35 && s.iy > GY - 40) { s.hit = true; s.air = false; s.ivy = -300; s.ivx = 260; }
      if (!s.hit && s.bx >= o + 310 && s.vm === 0) { s.done = true; s.ok = true; }
    },
    draw(s) {
      const o = s.o, d = s.d, x0 = o - 200, y0 = GY - 150, x1 = o + 20;
      x.fillStyle = '#3a3f6b'; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, GY); x.lineTo(x0, GY); x.fill();
      x.strokeStyle = '#ffc247'; x.lineWidth = 2; line(x0 - 14, y0, x0 - 14, GY); txt((s.d0.mode === 'H' && s.v == null ? '?' : d.h) + ' m', x0 - 36, (y0 + GY) / 2, '#ffc247'); if (d.ang) txt(d.ang + '\u00B0', x1 - 30, GY - 8, '#ffc247'); if (s.d0.mode === 'H') txt('bottom speed ' + s.d0.v + ' m/s', o - 90, GY + 44, '#5ef0ff');
      x.fillStyle = '#5b6070'; x.fillRect(o + 334, GY - 70, 44, 70); x.save(); x.fillStyle = '#d9a066'; x.beginPath(); x.arc(s.bx, s.by, 22, 0, 7); x.fill();
      x.strokeStyle = '#8a5a2a'; x.lineWidth = 3; line(s.bx, s.by, s.bx + 20 * Math.cos(s.ang), s.by + 20 * Math.sin(s.ang)); txt((d.name || '') + (d.m ? ' ' + d.m + ' kg' : ''), s.bx, s.by - 32); x.restore();
      if (s.v == null && !s.d0.mode) txt('v = ?', s.ix, GY - 70, '#5ef0ff');
      return { x: s.ix, y: s.iy, rot: s.hit ? s.t * 8 : 0 };
    } },
  /* Force resolution: Incog pulls a heavy gate with a rope at an angle. Only the horizontal component F cos(theta) moves it. */
  pull: { trig: -300, after: 180,
    init(o, d, v, acc) {
      const th = rad(d.ang), Lr = 150, hx = o + Lr * Math.cos(th) + 10, fy = GY - (d.vert ? 86 : 26) - Lr * Math.sin(th), fx = v == null ? 0 : d.mode === 'T' ? v * (d.vert ? Math.sin(th) : Math.cos(th)) : v;
      return Object.assign(base(o, d, v, acc), { tg: { x: hx, y: fy }, hx, fy, Lr, Fx: fx, xm: 0, vm: 0, mv: false });
    },
    step(s, dt) {
      if (s.done || s.v == null) return; s.t += dt;
      if (!s.mv && s.Fx > s.d.R) s.mv = true;
      if (s.mv) { s.vm += (s.Fx - (s.d.vert ? 1 : .7) * s.d.R) / (s.d.vert ? s.d.R / G : 120) * dt; s.xm += s.vm * dt; }
      if (s.xm * U >= 100) { s.done = true; s.ok = true; } else if (s.t > 2.5 && !s.mv) { s.done = true; s.ok = false; }
    },
    draw(s) {
      const o = s.o, d = s.d, th = rad(d.ang), V = !!d.vert, dy = V ? -s.xm * U : 0, ex = V ? o - 70 : o - 70 + s.xm * U, ax = ex + 70, ay = V ? GY - 120 + dy : GY - 60, hx = s.hx, hy = s.fy - 34;
      x.save(); x.globalAlpha = .35; x.fillStyle = d.haz || '#3a7bff'; x.fillRect(o - 330, GY - 30, 260, 30); x.restore();
      x.fillStyle = '#5b6a99'; x.fillRect(ex, GY - 120 + dy, 70, 120); x.fillStyle = '#8fa3d8'; x.fillRect(ex + 6, GY - 114 + dy, 58, 8);
      txt(d.obj, ex + 35, GY - 132 + dy, '#fff', 'bold 12px sans-serif'); txt('needs ' + d.R + ' N', ex + 35, GY - 148 + dy, '#ffc247');
      x.fillStyle = '#4a5578'; x.fillRect(s.hx - 26, s.fy, 52, GY - s.fy);
      x.strokeStyle = '#ffe9a8'; x.lineWidth = 3; line(ax, ay, hx - 6, hy);
      x.strokeStyle = '#ffc247'; x.lineWidth = 2; x.beginPath(); x.arc(ax, ay, 40, -th, 0); x.stroke(); txt(d.ang + '\u00B0', ax + 58, ay - 6, '#ffc247');
      if (d.mode !== 'T') txt('his pull F = ' + d.F + ' N', (ax + hx) / 2, (ay + hy) / 2 - 26, '#5ef0ff');
      arw(ax, ay + 14, ax + 50, ay + 14, '#9be26b', 'Fx'); if (!s.mv && s.v != null) txt('stuck!', ex + 35, GY - 166 + dy, '#ff7a45');
      return { x: s.hx, y: s.fy, pose: 'push', f: -1 };
    } },
  /* Lever + lock wheel: torque = F x arm - lock moment. Wheel turns, door rises. */
  door: { trig: -280, after: 140, mar: 1.25,
    init(o, d, v, acc) { return Object.assign(base(o, d, v, acc), { tg: { x: o + 100, y: GY }, F: v == null ? 0 : v, th: 0, w: 0 }); },
    step(s, dt) {
      if (s.done || s.v == null) return; s.t += dt; const tau = s.F * s.d.arm - s.d.M;
      if (tau > 0) { s.w += tau / 30 * dt; s.th += s.w * dt; }
      if (s.th >= .35) { s.done = true; s.ok = true; } else if (s.t > 2.5) { s.done = true; s.ok = false; }
    },
    draw(s) {
      const o = s.o, d = s.d, py = GY - 34, rise = Math.min(1, s.th / .35) * 110;
      x.fillStyle = '#3b4670'; x.fillRect(o - 150, GY - 130 - rise, 70, 130); x.fillStyle = '#7d8bb5'; x.fillRect(o - 144, GY - 124 - rise, 58, 10);
      txt(d.obj || 'LOCKED DOOR', o - 115, GY - 140 - rise, '#fff', 'bold 12px sans-serif');
      x.strokeStyle = '#ffc247'; x.lineWidth = 4; x.beginPath(); x.arc(o, py, 24, 0, 7); x.stroke(); txt((d.lock || 'lock needs') + ' ' + d.M + ' N\u00B7m', o, py - 40, '#ffc247');
      x.save(); x.translate(o, py); x.rotate(s.th); x.fillStyle = '#c28a4a'; x.fillRect(0, -5, d.arm * U, 10); x.restore();
      txt(d.arm + ' m lever', o + d.arm * U / 2, py + 26, '#ffc247'); if (s.v == null) txt('F = ?  (push at 90\u00B0)', o + 110, py - 46, '#5ef0ff');
      return { x: o + 100, y: GY, pose: 'push', f: -1 };
    } },
  /* Helicopter lifts Incog: a = (T - mg)/m */
  heli: { trig: -250, after: 80, mar: 1,
    init(o, d, v, acc) { return Object.assign(base(o, d, v, acc), { tg: { x: o, y: GY }, T: v == null ? 0 : v, r: 0, vm: 0 }); },
    step(s, dt) {
      if (s.done || s.v == null) return; s.t += dt; const a = (s.T - s.d.m * G) / s.d.m;
      if (a > 0) { s.vm += a * dt; s.r += s.vm * dt * U; }
      if (s.r >= 200) { s.done = true; s.ok = true; } else if (s.t > 3.5) { s.done = true; s.ok = false; }
    },
    draw(s) {
      const o = s.o, hy = 70, rr = 64 * Math.cos(t * 30);
      x.fillStyle = '#9aa6c9'; x.beginPath(); x.ellipse(o, hy, 34, 18, 0, 0, 7); x.fill(); x.fillRect(o + 28, hy - 6, 50, 8); line(o - rr, hy - 24, o + rr, hy - 24);
      x.strokeStyle = '#ffe9a8'; x.lineWidth = 3; line(o, hy + 16, o, GY - s.r - 48);
      txt('Incog ' + s.d.m + ' kg', o + 70, GY - s.r - 30); txt('lift ' + s.d.h + ' m', o + 70, GY - 6, '#ffc247');
      if (s.v == null) txt('T = ?', o, hy + 40, '#5ef0ff'); arw(o + 30, GY - s.r - 20, o + 30, GY - s.r - 20 + 34, '#ff7a45', 'W');
      return { x: o, y: GY - s.r, pose: 'hang' };
    } },
  /* Constant acceleration a (your answer) moves a crate sideways (axis h) or lowers a bridge section (axis v). */
  kin: { trig: -250, after: 230, mar: 1,
    init(o, d, v, acc) { const h = d.axis !== 'v'; return Object.assign(base(o, d, v, acc), { h, a: v == null ? 0 : v, s: 0, vm: 0, tg: { x: h ? o - 80 : o + 130, y: GY } }); },
    step(s, dt) {
      if (s.done || s.v == null) return; s.t += dt; s.vm += s.a * dt; s.s += s.vm * dt * U;
      if (s.s >= (s.h ? 150 : 270)) { s.done = true; s.ok = true; } else if (s.t > 3.5) { s.done = true; s.ok = false; }
    },
    draw(s) {
      const o = s.o, d = s.d;
      if (s.h) {
        x.fillStyle = 'rgba(120,190,255,.25)'; x.fillRect(o - 120, GY - 4, 460, 8); const cx = o - 40 + s.s;
        x.fillStyle = '#b5523b'; x.fillRect(cx, GY - 56, 70, 56); txt(d.m + ' kg', cx + 35, GY - 66); txt('wet floor \u03BC = ' + d.mu, o + 100, GY + 28, '#7fd0ff');
        arw(cx - 8, GY - 28, cx + 22, GY - 28, '#5ef0ff', d.P + ' N'); txt('ENEMY', o + 300, GY - 40, '#ff5a3c'); if (s.v == null) txt('a = ?', cx + 35, GY - 90, '#5ef0ff');
        return { x: cx - 34, y: GY, pose: 'push' };
      }
      x.fillStyle = '#9aa6c9'; x.fillRect(o - 80, 30, 160, 12); const by = 70 + s.s;
      x.strokeStyle = '#ffe9a8'; x.lineWidth = 3; line(o, 42, o, by); x.fillStyle = '#8a93b8'; x.fillRect(o - 55, by, 110, 30);
      txt(d.m + ' kg section', o, by + 20, '#fff', 'bold 12px sans-serif'); txt('cable ' + d.T + ' N', o + 100, by - 6, '#ffc247'); if (s.v == null) txt('a = ?', o - 90, by + 16, '#5ef0ff');
      return { x: o + 130, y: GY };
    } },
  /* Cart rolls at v; your braking force gives a = F/m. It must stop before the barrier. */
  brake: { trig: -300, after: 60, mar: 1.05,
    init(o, d, v, acc) { return Object.assign(base(o, d, v, acc), { tg: { x: o + 40, y: GY }, F: v == null ? 0 : v, cx: 0, vm: d.v, stop: false, k: 600 / d.d }); },
    step(s, dt) {
      if (s.done || s.v == null) return; s.t += dt; const a = s.F / s.d.m;
      if (!s.stop) { s.vm = Math.max(0, s.vm - a * dt); s.cx += s.vm * s.k * dt; if (s.vm === 0) s.stop = true; }
      if (s.cx >= 600) { s.done = true; s.ok = false; } else if (s.stop && s.t > 1.2) { s.done = true; s.ok = true; }
    },
    draw(s) {
      const o = s.o, d = s.d, x0 = o - 330 + s.cx;
      x.fillStyle = '#566'; x.fillRect(o - 340, GY - 2, 700, 4); x.fillStyle = '#d4553a'; x.fillRect(o - 330 + 600, GY - 70, 14, 70); txt('BARRIER', o - 323 + 600, GY - 78, '#ff7a45');
      x.fillStyle = '#7d8bb5'; x.fillRect(x0, GY - 44, 80, 34); x.fillStyle = '#222'; x.beginPath(); x.arc(x0 + 16, GY - 8, 8, 0, 7); x.arc(x0 + 64, GY - 8, 8, 0, 7); x.fill();
      txt(d.m + ' kg  at ' + d.v + ' m/s', x0 + 40, GY - 56); txt(d.d + ' m to barrier', o - 330 + 600 / 2, GY + 24, '#ffc247');
      if (s.v == null) txt('brake F = ?', o + 40, GY - 90, '#5ef0ff'); if (s.v != null && s.t > .1 && !s.stop) txt('braking ' + s.F.toFixed(0) + ' N', x0 + 40, GY - 76, '#5ef0ff');
      return { x: o + 40, y: GY, pose: 'push', f: -1 };
    } },
  /* Two pullers drag a vehicle out of a ditch through pulley posts; your acceleration moves it. */
  tow: { trig: -300, after: 200, mar: 1,
    init(o, d, v, acc) {
      const Lr = [230, 170], pp = d.ropes.map((r, i) => ({ x: o + 30 + Lr[i] * Math.cos(rad(r.ang)), y: GY - 50 - Lr[i] * Math.sin(rad(r.ang)) }));
      return Object.assign(base(o, d, v, acc), { a: v == null ? 0 : v, s: 0, vm: 0, pp, tg: { x: pp[0].x + 38, y: GY } });
    },
    step(s, dt) { if (s.done || s.v == null) return; s.t += dt; s.vm += s.a * dt; s.s += s.vm * dt * U; if (s.s >= 60) { s.done = true; s.ok = true; } else if (s.t > 3.5) { s.done = true; s.ok = false; } },
    draw(s) {
      const o = s.o, d = s.d, cx = o - 60 + s.s, ax = cx + 90, ay = GY - 50;
      x.fillStyle = '#1d1613'; x.fillRect(o - 130, GY, 250, 16);
      x.fillStyle = '#4a6b8a'; x.fillRect(cx, GY - 44, 90, 34); x.fillStyle = '#9ec3e8'; x.fillRect(cx + 52, GY - 58, 32, 16); x.fillStyle = '#111'; x.beginPath(); x.arc(cx + 18, GY - 8, 10, 0, 7); x.arc(cx + 72, GY - 8, 10, 0, 7); x.fill();
      txt('VEHICLE ' + d.W + ' N', cx + 45, GY - 68, '#fff', 'bold 12px sans-serif'); arw(cx + 2, GY - 24, cx - 36, GY - 24, '#ff7a45', d.res + ' N');
      d.ropes.forEach((r, i) => { const P = s.pp[i], px = P.x + 38;
        x.fillStyle = '#6c7aa8'; x.fillRect(P.x - 5, P.y, 10, GY - P.y); x.strokeStyle = '#ffe9a8'; x.lineWidth = 3; line(ax, ay, P.x, P.y); line(P.x, P.y, px, GY - 34);
        x.fillStyle = '#c9d2ee'; x.beginPath(); x.arc(P.x, P.y, 8, 0, 7); x.fill(); txt(r.F + ' N at ' + r.ang + '\u00B0', P.x, P.y - 14, '#ffc247');
        if (i) { x.fillStyle = '#ff9b3d'; x.beginPath(); x.roundRect(px - 13, GY - 48, 26, 38, 9); x.fill(); x.fillStyle = '#0a0f24'; x.fillRect(px - 10, GY - 40, 12, 8); txt(r.who, px, GY - 56, '#ff9b3d', 'bold 11px sans-serif'); } });
      if (s.v == null) txt('a = ?', cx + 45, GY - 90, '#5ef0ff');
      return { x: s.pp[0].x + 38, y: GY, pose: 'push', f: -1 };
    } },
  /* Ladder against a smooth wall: if wall reaction > friction + your strap force, the foot slides out. */
  ladder: { trig: -260, after: 80, mar: 1,
    init(o, d, v, acc) {
      const th = rad(d.ang), Nw = (d.Wl * d.L / 2 + d.Wp * d.x) * Math.cos(th) / (d.L * Math.sin(th)), wall = o + 110, bx = wall - d.L * U * Math.cos(th);
      return Object.assign(base(o, d, v, acc), { F: v == null ? 0 : v, Nw, Nf: d.Wl + d.Wp, wall, bx, dx: 0, vb: 0, tg: { path: [{ x: bx + 10, y: GY }, { x: bx + d.x * U * Math.cos(th), y: GY - d.x * U * Math.sin(th) }] } });
    },
    step(s, dt) {
      if (s.done || s.v == null) return; s.t += dt; const net = s.Nw - (s.d.mu * s.Nf + s.F);
      if (net > .05) { s.vb += net / 20 * dt; s.dx += s.vb * dt * U; }
      if (s.dx >= 60) { s.done = true; s.ok = false; } else if (s.t > 3) { s.done = true; s.ok = s.dx < 2; }
    },
    draw(s) {
      const d = s.d, Lp = d.L * U, bx = s.bx - s.dx, h = s.wall - bx, c = Math.min(1, h / Lp), sn = Math.sqrt(1 - c * c), tx = s.wall, ty = GY - Lp * sn;
      x.fillStyle = '#4a5578'; x.fillRect(s.wall, GY - 330, 44, 330); txt('SMOOTH WALL', s.wall + 22, GY - 340, '#fff', 'bold 11px sans-serif');
      x.strokeStyle = '#c28a4a'; x.lineWidth = 8; line(bx, GY, tx, ty); x.lineWidth = 3; x.strokeStyle = '#8a5a2a';
      for (let i = 1; i < 10; i++) { const f = i / 10, px = bx + (tx - bx) * f, py = GY + (ty - GY) * f; line(px - 8 * sn, py - 8 * c, px + 8 * sn, py + 8 * c); }
      x.strokeStyle = '#ffc247'; x.lineWidth = 2; x.beginPath(); x.arc(bx, GY, 40, -Math.acos(c), 0); x.stroke(); txt(d.ang + '\u00B0', bx + 58, GY - 10, '#ffc247');
      txt('ladder ' + d.L + ' m, ' + d.Wl + ' N', (bx + tx) / 2 - 56, (GY + ty) / 2, '#fff', 'bold 12px sans-serif'); if (d.mu) txt('floor \u03BC = ' + d.mu, bx, GY + 28, '#ffc247');
      x.fillStyle = '#566'; x.fillRect(bx - 110, GY - 22, 30, 22); line(bx - 80, GY - 10, bx, GY - 10); txt(s.v == null ? 'foot hold F = ?' : 'foot hold ' + s.F.toFixed(1) + ' N', bx - 95, GY - 30, '#5ef0ff');
      const xa = d.x * U, px = bx + xa * c, py = GY - xa * sn; txt('Incog ' + d.Wp + ' N, ' + d.x + ' m up', px - 70, py - 30, '#fff', 'bold 11px sans-serif');
      return { x: px, y: py, pose: 'hang', rot: Math.acos(c) - Math.PI / 3 };
    } },
  /* Simply supported beam: you set the left jack force. Torque about the right pier tilts the beam. */
  beam: { trig: -300, after: 200, mar: 1,
    init(o, d, v, acc) {
      const k = 360 / d.L, xA = o - 180, xB = o + 180, yB = GY - 90, W = d.loads.reduce((a, l) => a + l[0], 0);
      return Object.assign(base(o, d, v, acc), { k, xA, xB, yB, RA: v == null ? 0 : v, th: 0, w: 0, I: W / G * d.L * d.L / 3, tg: { path: [{ x: xA - 30, y: GY }, { x: xA + 4, y: yB - 8 }, { x: xA + d.loads[0][1] * k, y: yB - 8 }] } });
    },
    step(s, dt) {
      if (s.done || s.v == null) return; s.t += dt; const d = s.d, tau = (s.RA * d.L - d.loads.reduce((a, l) => a + l[0] * (d.L - l[1]), 0)) * Math.cos(s.th);
      s.w += tau / s.I * dt; s.w *= 1 - 2 * dt; s.th += s.w * dt; if (Math.abs(s.th) >= .25) { s.th = Math.sign(s.th) * .25; s.w = 0; }
      if (Math.abs(s.th) >= .2) { s.done = true; s.ok = false; } else if (s.t > 2.6) { s.done = true; s.ok = Math.abs(s.th) < .05; }
    },
    draw(s) {
      const d = s.d, k = s.k, rho = -s.th, c = Math.cos(rho), sn = Math.sin(rho), W2 = (lx, ly) => ({ x: s.xB + lx * c - ly * sn, y: s.yB + lx * sn + ly * c });
      x.fillStyle = '#5b6070'; x.fillRect(s.xB - 22, s.yB, 44, GY - s.yB); txt('pier', s.xB, GY - 10, '#fff', '11px sans-serif');
      const le = W2(-360, 0); x.fillStyle = '#7d8bb5'; x.fillRect(s.xA - 20, GY - 24, 40, 24); x.strokeStyle = '#c9d2ee'; x.lineWidth = 12; line(s.xA, GY - 24, s.xA, le.y);
      txt(s.v == null ? 'jack R = ?' : 'jack ' + s.RA.toFixed(0) + ' N', s.xA, GY + 22, '#5ef0ff');
      x.save(); x.translate(s.xB, s.yB); x.rotate(rho); x.fillStyle = '#c28a4a'; x.fillRect(-360, -10, 360, 10);
      d.loads.forEach((l, i) => { const lx = -(d.L - l[1]) * k; if (i) { x.fillStyle = '#7d8bb5'; x.fillRect(lx - 28, -50, 56, 40); x.strokeStyle = '#4a5578'; x.strokeRect(lx - 28, -50, 56, 40); txt(l[0] + ' N', lx, -26, '#fff', 'bold 12px sans-serif'); } else txt('Incog ' + l[0] + ' N', lx, -66, '#fff', 'bold 11px sans-serif'); txt(l[1] + ' m', lx, 16, '#ffc247', '11px sans-serif'); });
      txt(d.L + ' m span', -180, 34, '#ffc247', '12px sans-serif'); x.restore();
      const ip = W2(-(d.L - d.loads[0][1]) * k, -10); return { x: ip.x, y: ip.y, rot: rho };
    } },
  /* Cart pushed up a rough ramp at constant speed: a = (F - mg sin - mu mg cos)/m. */
  ramp: { trig: -280, after: 150, mar: 1,
    init(o, d, v, acc) { const th = rad(d.ang); return Object.assign(base(o, d, v, acc), { F: v == null ? 0 : v, s: 0, vm: v == null ? 0 : 2, th, Lp: 420, B: { x: o - 250, y: GY }, tg: { x: o - 300, y: GY } }); },
    step(s, dt) {
      if (s.done || s.v == null) return; s.t += dt; const d = s.d, W = d.m * G, par = W * Math.sin(s.th), fk = d.mu * W * Math.cos(s.th); let a;
      if (s.vm > 0) a = (s.F - par - fk) / d.m; else if (s.vm < 0) a = (s.F - par + fk) / d.m; else { const n = s.F - par; a = Math.abs(n) <= fk ? 0 : (n - Math.sign(n) * fk) / d.m; }
      const pv = s.vm; s.vm += a * dt; if (pv > 0 && s.vm < 0 && Math.abs(s.F - par) <= fk) s.vm = 0; s.s += s.vm * dt;
      if (s.s <= 0 && s.t > .3) { s.s = 0; s.vm = Math.min(0, s.vm); if (s.F < par) { s.done = true; s.ok = false; } }
      if (s.s * U >= s.Lp) { s.done = true; s.ok = true; } else if (s.t > 9) { s.done = true; s.ok = false; }
    },
    draw(s) {
      const d = s.d, th = s.th, c = Math.cos(th), sn = Math.sin(th), B = s.B, ex = B.x + s.Lp * c, ey = GY - s.Lp * sn;
      x.fillStyle = '#4b4f63'; x.beginPath(); x.moveTo(B.x, GY); x.lineTo(ex, ey); x.lineTo(ex, GY); x.fill(); x.strokeStyle = '#8b90a8'; x.lineWidth = 4; line(B.x, GY, ex, ey);
      x.strokeStyle = '#ffc247'; x.lineWidth = 2; x.beginPath(); x.arc(B.x, GY, 50, -th, 0); x.stroke(); txt(d.ang + '\u00B0', B.x + 72, GY - 8, '#ffc247'); txt('rough ramp \u03BC = ' + d.mu, B.x + 150, GY + 24, '#ffc247');
      const sp = s.s * U; x.save(); x.translate(B.x + sp * c, GY - sp * sn); x.rotate(-th); x.fillStyle = '#7d8bb5'; x.fillRect(-38, -40, 76, 30); x.fillStyle = '#222'; x.beginPath(); x.arc(-22, -8, 8, 0, 7); x.arc(22, -8, 8, 0, 7); x.fill();
      txt(d.m + ' kg', 0, -50, '#fff', 'bold 12px sans-serif'); x.restore();
      const sb = sp - 48; return { x: B.x + sb * c, y: sb < 0 ? GY : GY - sb * sn, pose: 'push', rot: sb < 0 ? 0 : -th * .6 };
    } },
  /* Flywheel: omega = torque x t / I. It must reach the target speed in the given time. */
  spin: { trig: -260, after: 100, mar: 1,
    init(o, d, v, acc) { return Object.assign(base(o, d, v, acc), { tq: v == null ? 0 : v, w: 0, ang: 0, tg: { x: o - 120, y: GY } }); },
    step(s, dt) { if (s.done || s.v == null) return; s.t += dt; s.w += s.tq / s.d.I * dt; s.ang += s.w * dt; if (s.t >= s.d.t) { s.done = true; s.ok = s.w >= s.d.w * .97; } },
    draw(s) {
      const o = s.o, d = s.d, cy = GY - 96;
      x.fillStyle = '#3b4670'; x.fillRect(o - 60, GY - 20, 120, 20); x.fillRect(o - 8, cy, 16, GY - cy - 20);
      x.save(); x.translate(o, cy); x.rotate(s.ang); x.fillStyle = '#5b6a99'; x.beginPath(); x.arc(0, 0, 70, 0, 7); x.fill(); x.fillStyle = '#2a3260'; x.beginPath(); x.arc(0, 0, 54, 0, 7); x.fill();
      x.strokeStyle = '#c9d2ee'; x.lineWidth = 6; for (let i = 0; i < 6; i++) { x.rotate(Math.PI / 3); line(0, 0, 54, 0); } x.fillStyle = '#ffc247'; x.beginPath(); x.arc(60, 0, 6, 0, 7); x.fill(); x.restore();
      txt('FLYWHEEL I = ' + d.I + ' kg\u00B7m\u00B2', o, cy - 84, '#fff', 'bold 12px sans-serif'); txt('needs ' + d.w + ' rad/s in ' + d.t + ' s', o, cy + 96 + 14, '#ffc247');
      if (s.v == null) txt('torque = ?', o - 120, GY - 70, '#5ef0ff'); else txt('\u03C9 = ' + s.w.toFixed(1) + ' rad/s', o + 100, cy, '#5ef0ff');
      return { x: o - 120, y: GY, pose: 'push', f: 1 };
    } },
  /* Hinged arm (crane arm / cantilever): torque of loads vs the support. Support = cable tension you choose, or wall capacity. */
  arm: { trig: -300, after: 120, mar: 1,
    init(o, d, v, acc) { const k = Math.min(50, 330 / d.L); return Object.assign(base(o, d, v, acc), { k, I: d.loads.reduce((a, l) => a + l[0] / G * l[1] * l[1], 0) + 50, e: v == null ? 0 : v, th: 0, w: 0, tg: { x: o - 90, y: GY } }); },
    step(s, dt) {
      if (s.done || s.v == null) return; s.t += dt; const d = s.d, su = d.sup, ld = d.loads.reduce((a, l) => a + l[0] * l[1], 0);
      const ts = su.kind === 'cable' ? s.e * Math.sin(rad(su.ang)) * su.x : su.kind === 'cw' ? s.e * su.x : Math.min(s.e, ld), tau = (ld - ts) * Math.cos(s.th);
      s.w += tau / s.I * dt; s.w *= 1 - 2 * dt; s.th += s.w * dt; if (Math.abs(s.th) > .25) { s.th = Math.sign(s.th) * .25; s.w = 0; }
      if (Math.abs(s.th) >= .2) { s.done = true; s.ok = false; } else if (s.t > 2.4) { s.done = true; s.ok = Math.abs(s.th) < .05; }
    },
    draw(s) {
      const o = s.o, d = s.d, k = s.k, hy = GY - 170, su = d.sup, c = Math.cos(s.th), n = Math.sin(s.th), P = m => ({ x: o + m * k * c, y: hy + m * k * n });
      if (su.kind === 'cw') { x.fillStyle = '#4a5578'; x.fillRect(o - 16, hy, 32, GY - hy); x.fillStyle = '#6c7aa8'; x.beginPath(); x.arc(o, hy, 12, 0, 7); x.fill(); txt('HINGE', o, hy + 40, '#fff', 'bold 11px sans-serif'); } else { x.fillStyle = '#4a5578'; x.fillRect(o - 44, hy - 100, 44, GY - hy + 100); txt('WALL', o - 22, hy - 108, '#fff', 'bold 11px sans-serif'); }
      if (su.kind === 'cable') { const a = P(su.x), wy = a.y - su.x * k * Math.tan(rad(su.ang)); x.strokeStyle = '#ffe9a8'; x.lineWidth = 3; line(a.x, a.y, o, wy); x.fillStyle = '#c9d2ee'; x.beginPath(); x.arc(o, wy, 6, 0, 7); x.fill();
        x.strokeStyle = '#ffc247'; x.lineWidth = 2; x.beginPath(); x.arc(a.x, a.y, 40, Math.PI, Math.PI + rad(su.ang)); x.stroke(); txt(su.ang + '\u00B0', a.x - 58, a.y - 6, '#ffc247'); txt('cable at ' + su.x + ' m', a.x - 40, a.y + 30, '#ffc247', '11px sans-serif'); if (s.v == null) txt('T = ?', (a.x + o) / 2, (a.y + wy) / 2 - 10, '#5ef0ff'); else txt('T = ' + s.e.toFixed(0) + ' N', (a.x + o) / 2, (a.y + wy) / 2 - 10, '#5ef0ff'); }
      else if (s.v == null) txt('wall moment M = ?', o - 22, hy + 70, '#5ef0ff');
      x.save(); x.translate(o, hy); x.rotate(s.th); x.fillStyle = '#c28a4a'; x.fillRect(0, -6, d.L * k, 12);
      if (su.kind === 'cw') { const rx = -su.x * k; x.fillRect(rx, -6, -rx, 12); x.strokeStyle = '#ffe9a8'; x.lineWidth = 3; line(rx, 6, rx, 70); x.fillStyle = '#6a6f80'; x.fillRect(rx - 28, 70, 56, 46); x.strokeStyle = '#3a3f50'; x.strokeRect(rx - 28, 70, 56, 46); txt(s.v == null ? 'W = ?' : s.e.toFixed(0) + ' N', rx, 99, '#fff', 'bold 12px sans-serif'); txt(su.x + ' m', rx / 2, -14, '#ffc247', '12px sans-serif'); }
      if (d.label) txt(d.label, d.L * k / 2, -16, '#fff', 'bold 11px sans-serif');
      d.loads.forEach(l => { const px = l[1] * k; if (l[1] >= d.L) { x.fillStyle = '#7d8bb5'; x.fillRect(px - 28, 6, 56, 40); x.strokeStyle = '#4a5578'; x.strokeRect(px - 28, 6, 56, 40); txt(l[0] + ' N', px, 31, '#fff', 'bold 12px sans-serif'); } else arw(px, -34, px, -8, '#ff7a45', l[0] + ' N'); });
      txt(d.L + ' m', d.L * k / 2, 28, '#ffc247', '12px sans-serif'); x.restore();
      return { x: o - 90, y: GY, pose: 'push' };
    } },
  /* Two balls collide and stick (slow motion). Incog waits where YOU predict they arrive after 1 s and catches them in a net. */
  collide: { trig: -300, after: 100, mar: 1,
    init(o, d, v, acc) { const cx = o - 60, vc = (d.m1 * d.v1 + d.m2 * d.v2) / (d.m1 + d.m2), tcol = (400 - 48) / ((d.v1 - d.v2) * U * .5), b2c = cx - 220 + d.v1 * U * .5 * tcol + 48, tx = b2c + (v == null ? 0 : v) * U; return Object.assign(base(o, d, v, acc), { cx, vc, b1: cx - 220, b2: cx + 180, u1: d.v1, u2: d.v2, col: false, tc: 0, tx, tg: { x: tx, y: GY } }); },
    step(s, dt) {
      if (s.done || s.v == null) return; s.t += dt; const ts = .5;
      if (!s.col) { s.b1 += s.u1 * U * ts * dt; s.b2 += s.u2 * U * ts * dt; if (s.b1 + 24 >= s.b2 - 24) { s.col = true; s.b2 = s.b1 + 48; s.u1 = s.u2 = s.vc; } }
      else { s.b1 += s.vc * U * ts * dt; s.b2 = s.b1 + 48; s.tc += dt; if (Math.abs(s.b2 - s.tx) < 12) { s.hold = (s.hold || 0) + dt; if (s.hold > .25) { s.done = true; s.ok = true; } } else if (s.b2 > s.tx + 30 || s.tc > 2.8) { s.done = true; s.ok = false; } }
    },
    draw(s) {
      const d = s.d; x.fillStyle = '#566'; x.fillRect(s.cx - 260, GY - 2, 560, 4);
      x.fillStyle = '#3a7bff'; x.beginPath(); x.arc(s.b1, GY - 24, 24, 0, 7); x.fill(); x.fillStyle = '#ff5a3c'; x.beginPath(); x.arc(s.b2, GY - 24, 24, 0, 7); x.fill();
      txt(d.m1 + ' kg, ' + d.v1 + ' m/s \u2192', s.b1, GY - 62, '#fff', 'bold 11px sans-serif'); txt(d.m2 + ' kg, ' + Math.abs(d.v2) + ' m/s \u2190', s.b2, GY - 76, '#fff', 'bold 11px sans-serif');
      txt('SLOW MOTION', s.cx, 60 + 100, '#ffc247', 'bold 12px sans-serif'); txt('Incog waits at (speed \u00D7 1 s) past the crash point', s.cx + 40, GY + 30, '#ffc247', '11px sans-serif');
      if (s.v == null) txt('v = ?', s.cx, GY - 110, '#5ef0ff'); else { x.strokeStyle = '#ffe9a8'; x.lineWidth = 3; x.beginPath(); x.ellipse(s.tx - 34, GY - 34, 10, 26, 0, 0, 7); x.stroke(); }
      return { x: s.tx, y: GY, pose: 'push', f: -1 };
    } },
  /* Centroid: a plate lowered onto a narrow support at your chosen position. It balances only if the support is under the centroid. */
  balance: { trig: -280, after: 120, mar: 1,
    init(o, d, v, acc) {
      const xm = Math.max(...d.rects.map(r => r[1])), k = 260 / xm, A = d.rects.reduce((a, r) => a + (r[1] - r[0]) * (r[3] - r[2]), 0), xc = d.rects.reduce((a, r) => a + (r[1] - r[0]) * (r[3] - r[2]) * (r[0] + r[1]) / 2, 0) / A;
      return Object.assign(base(o, d, v, acc), { k, xm, xc, xs: v == null ? xm / 3 : v, th: 0, w: 0, fall: 0, tg: { x: o - 200, y: GY } });
    },
    step(s, dt) {
      if (s.done || s.v == null) return; s.t += dt; if (s.t < 1) return; const e = s.xc - s.xs;
      if (Math.abs(e) > s.d.ledge) { s.w += 4 * Math.sign(e) * dt; s.th += s.w * dt * (Math.abs(s.th) > 0 || true ? 1 : 0); }
      if (Math.abs(s.th) > .7) { s.fall += 600 * dt; if (s.fall > 60) { s.done = true; s.ok = false; } } else if (s.t > 2.8) { s.done = true; s.ok = true; }
    },
    draw(s) {
      const o = s.o, d = s.d, k = s.k, x0 = o - 130, by = GY - 70, sx = x0 + s.xs * k, drop = s.v == null ? 0 : (1 - Math.min(1, s.t)) * 40;
      x.fillStyle = '#3b4670'; x.fillRect(sx - d.ledge * k, by, 2 * d.ledge * k, 70); x.fillStyle = '#6c7aa8'; x.fillRect(sx - 20, GY - 8, 40, 8); if (s.v == null) { x.setLineDash([4, 4]); x.strokeStyle = '#5ef0ff'; x.strokeRect(sx - d.ledge * k, by, 2 * d.ledge * k, 70); x.setLineDash([]); txt('support goes here: x = ?', sx, by + 96, '#5ef0ff'); } else txt('support at ' + s.xs.toFixed(1) + ' mm', sx, by + 96, '#5ef0ff');
      x.save(); x.translate(sx, by - drop + s.fall); x.rotate(s.th); x.translate(-sx, -by);
      x.fillStyle = '#8fa3d8'; d.rects.forEach(r => x.fillRect(x0 + r[0] * k, by - r[3] * k, (r[1] - r[0]) * k, (r[3] - r[2]) * k)); x.strokeStyle = '#2a3260'; x.lineWidth = 2; d.rects.forEach(r => x.strokeRect(x0 + r[0] * k, by - r[3] * k, (r[1] - r[0]) * k, (r[3] - r[2]) * k)); x.restore();
      x.strokeStyle = '#ffc247'; x.lineWidth = 1; for (let m = 0; m <= s.xm; m += 20) { line(x0 + m * k, GY - 4, x0 + m * k, GY + 6); txt(m, x0 + m * k, GY + 20, '#ffc247', '10px sans-serif'); }
      txt(d.name + ' (mm)', o, by - 230 - 10, '#fff', 'bold 12px sans-serif'); txt('measure x from the left end; support is ' + 2 * d.ledge + ' mm wide', o, by - 214, '#ffc247', '11px sans-serif');
      return { x: o - 200, y: GY, pose: 'push', f: 1 };
    } },
  /* Cross-section card + a pre-cambered beam. The machine bends it; it ends level only if your I is right (deflection ~ 1/I). */
  bending: { trig: -280, after: 100, mar: 1,
    init(o, d, v, acc) { return Object.assign(base(o, d, v, acc), { Ie: v == null ? d.I : v, tg: { x: o - 240, y: GY } }); },
    step(s, dt) { if (s.done || s.v == null) return; s.t += dt; if (s.t > 2.6) { s.done = true; s.ok = Math.abs(44 * (1 - s.d.I / s.Ie)) < 5; } },
    draw(s) {
      const o = s.o, d = s.d, sh = d.shape, xa = o - 170, xb = o + 170, by = GY - 90, lf = s.v == null ? 0 : Math.min(1, s.t / 1.4), cam = s.v == null ? 0 : 44 * d.I / s.Ie * (1 - lf * 0), dm = 44 * lf - cam;
      x.fillStyle = '#5b6070'; x.fillRect(xa - 22, by, 44, GY - by); x.fillRect(xb - 22, by, 44, GY - by);
      x.beginPath(); x.moveTo(xa, by); for (let i = 0; i <= 20; i++) { const u = i / 20, yy = by + dm * 4 * u * (1 - u); x.lineTo(xa + (xb - xa) * u, yy); } for (let i = 20; i >= 0; i--) { const u = i / 20, yy = by + dm * 4 * u * (1 - u) - 16; x.lineTo(xa + (xb - xa) * u, yy); } x.fillStyle = '#c28a4a'; x.fill();
      const my = by + dm - 16; x.fillStyle = '#7d8bb5'; x.fillRect(o - 44, my - 52, 88, 52); x.strokeStyle = '#4a5578'; x.strokeRect(o - 44, my - 52, 88, 52); txt('MACHINE', o, my - 22, '#fff', 'bold 12px sans-serif');
      txt(d.span + ' m span', o, by + 50, '#ffc247', '12px sans-serif'); if (s.v != null) txt(Math.abs(dm) < 5 ? 'level' : dm > 0 ? 'sagging' : 'bowed up', o, by + 68, Math.abs(dm) < 5 ? '#9be26b' : '#ff7a45');
      txt('pre-camber = ' + (s.v == null ? '? (from your I)' : cam.toFixed(0) + ' px'), o, by - 100, '#5ef0ff', '11px sans-serif');
      const cx = o - 320, cy = GY - 300; x.fillStyle = 'rgba(8,12,34,.8)'; x.fillRect(cx - 10, cy - 14, 150, 130); txt('CROSS-SECTION', cx + 65, cy, '#fff', 'bold 11px sans-serif');
      x.strokeStyle = '#ffc247'; x.lineWidth = 1; x.setLineDash([4, 3]); line(cx - 4, cy + 62, cx + 134, cy + 62); x.setLineDash([]); x.fillStyle = '#8fa3d8';
      if (sh.t === 'rect') { const sc = 90 / Math.max(sh.b, sh.h), w = sh.b * sc, h = sh.h * sc; x.fillRect(cx + 65 - w / 2, cy + 62 - h / 2, w, h); txt('b = ' + sh.b + ' mm', cx + 65, cy + 62 + h / 2 + 12, '#fff', '10px sans-serif'); txt('h = ' + sh.h, cx + 65 + w / 2 + 22, cy + 66, '#fff', '10px sans-serif'); }
      else { const sc = 90 / sh.D, R = sh.D * sc / 2, r = sh.dd * sc / 2; x.beginPath(); x.arc(cx + 65, cy + 62, R, 0, 7); x.arc(cx + 65, cy + 62, r, 0, 7, true); x.fill('evenodd'); txt('D = ' + sh.D + ', d = ' + sh.dd + ' mm', cx + 65, cy + 62 + R + 12, '#fff', '10px sans-serif'); }
      txt('axis through centroid', cx + 65, cy + 112, '#ffc247', '9px sans-serif');
      return { x: o - 240, y: GY, pose: 'push', f: 1 };
    } },
  /* Pulley with two masses: your acceleration drives both. The heavy side must be lowered to the floor. */
  atwood: { trig: -260, after: 150, mar: 1,
    init(o, d, v, acc) { return Object.assign(base(o, d, v, acc), { a: v == null ? 0 : v, s: 0, vm: 0, tg: { x: o - 190, y: GY } }); },
    step(s, dt) { if (s.done || s.v == null) return; s.t += dt; s.vm += s.a * dt; s.s += s.vm * dt * U; if (s.s >= 190) { s.done = true; s.ok = true; } else if (s.t > 3.5) { s.done = true; s.ok = false; } },
    draw(s) {
      const o = s.o, d = s.d, y1 = 130 + s.s, y2 = GY - 50 - s.s; x.fillStyle = '#3b4670'; x.fillRect(o - 90, 14, 180, 10); x.fillRect(o - 5, 24, 10, 20);
      x.strokeStyle = '#c9d2ee'; x.lineWidth = 5; x.beginPath(); x.arc(o, 84, 60, 0, 7); x.stroke(); x.strokeStyle = '#ffe9a8'; x.lineWidth = 3; line(o - 60, 84, o - 60, y1); line(o + 60, 84, o + 60, y2);
      x.fillStyle = '#8a93b8'; x.fillRect(o - 105, y1, 90, 50); x.fillStyle = '#b5523b'; x.fillRect(o + 25, y2, 70, 50);
      txt(d.n1 + ' ' + d.m1 + ' kg', o - 60, y1 + 30, '#fff', 'bold 11px sans-serif'); txt(d.n2 + ' ' + d.m2 + ' kg', o + 60, y2 + 30, '#fff', 'bold 11px sans-serif');
      if (s.v == null) txt('a = ?', o, 90, '#5ef0ff'); txt('frictionless pulley', o, 168 - 100, '#ffc247', '11px sans-serif');
      return { x: o - 190, y: GY, pose: 'push', f: 1 };
    } },
  /* A couple (two equal opposite forces) on a valve wheel. Torque = F x separation must beat the valve. */
  couple: { trig: -260, after: 120, mar: 1,
    init(o, d, v, acc) { const F = d.mode === 'F' ? (v == null ? d.F0 : v) : d.F, dd = d.mode === 'D' ? (v == null ? d.d0 : v) : d.d; return Object.assign(base(o, d, v, acc), { F, dd, w: 0, th: 0, tg: { x: o - 120, y: GY } }); },
    step(s, dt) { if (s.done || s.v == null) return; s.t += dt; const tau = s.F * s.dd - s.d.Mreq; if (tau > 0) { s.w += tau / 20 * dt; s.th += s.w * dt; } if (s.th >= .8) { s.done = true; s.ok = true; } else if (s.t > 2.5) { s.done = true; s.ok = false; } },
    draw(s) {
      const o = s.o, d = s.d, cy = GY - 120, hl = Math.max(34, s.dd * U / 2); x.fillStyle = '#3b4670'; x.fillRect(o - 12, cy, 24, GY - cy);
      x.save(); x.translate(o, cy); x.rotate(s.th); x.strokeStyle = '#8fa3d8'; x.lineWidth = 8; x.beginPath(); x.arc(0, 0, 66, 0, 7); x.stroke(); x.lineWidth = 4; for (let i = 0; i < 3; i++) { x.rotate(Math.PI / 3); line(-66, 0, 66, 0); }
      x.rotate(-s.th - Math.PI); x.rotate(s.th); x.strokeStyle = '#c28a4a'; x.lineWidth = 7; line(-hl, 0, hl, 0); x.fillStyle = '#ffc247'; x.beginPath(); x.arc(-hl, 0, 7, 0, 7); x.arc(hl, 0, 7, 0, 7); x.fill();
      arw(-hl, -40, -hl, -10, '#5ef0ff', s.F.toFixed(0) === '' ? '' : 'F'); arw(hl, 40, hl, 10, '#5ef0ff', 'F'); x.restore();
      txt('VALVE needs ' + d.Mreq + ' N\u00B7m', o, cy - 84, '#ffc247', 'bold 12px sans-serif'); txt(d.mode === 'D' ? 'F = ' + d.F + ' N each' : 'separation = ' + d.d + ' m', o, cy + 94, '#ffc247', '12px sans-serif');
      if (s.v == null) txt(d.mode === 'D' ? 'separation = ?' : 'F = ?', o + 110, cy, '#5ef0ff'); else txt(d.mode === 'D' ? 'separation ' + s.dd.toFixed(2) + ' m' : 'F = ' + s.F.toFixed(0) + ' N', o + 110, cy, '#5ef0ff');
      return { x: o - 120, y: GY, pose: 'push', f: 1 };
    } },
  /* Hammer swing speed = F x dt / m. The lock breaks only if the average impact force reaches its strength. */
  hammer: { trig: -260, after: 100, mar: 1,
    init(o, d, v, acc) { return Object.assign(base(o, d, v, acc), { hx: o - 150, vh: v == null ? 0 : v * d.dt / d.m, lx: o + 40, st: 0, ly: 0, lv: 0, tg: { x: o - 220, y: GY } }); },
    step(s, dt) {
      if (s.done || s.v == null) return; s.t += dt;
      if (s.st === 0) { s.hx += s.vh * U * .5 * dt; if (s.hx >= s.lx - 26) { s.hx = s.lx - 26; s.st = s.v >= s.d.S ? 1 : 2; s.t2 = s.t; } }
      else if (s.st === 1) { s.lv += 900 * dt; s.ly = Math.min(60, s.ly + s.lv * dt); if (s.t - s.t2 > 1) { s.done = true; s.ok = true; } }
      else { s.hx -= 160 * dt; if (s.t - s.t2 > 1) { s.done = true; s.ok = false; } }
    },
    draw(s) {
      const o = s.o, d = s.d; x.fillStyle = '#3b4670'; x.fillRect(s.lx + 12, GY - 130, 30, 130); txt('LOCKED HASP', s.lx + 27, GY - 138, '#fff', 'bold 11px sans-serif');
      x.fillStyle = '#c9a23a'; x.fillRect(s.lx - 10, GY - 76 + s.ly, 26, 24); x.strokeStyle = '#c9a23a'; x.lineWidth = 4; x.beginPath(); x.arc(s.lx + 3, GY - 78 + s.ly, 9, Math.PI, 0); x.stroke(); txt('lock breaks at ' + d.S + ' N', s.lx + 3, GY - 100, '#ffc247', '11px sans-serif');
      const hy = GY - 64; x.strokeStyle = '#8a5a2a'; x.lineWidth = 6; line(o - 215, GY - 34, s.hx - 12, hy); x.fillStyle = '#9aa6c9'; x.fillRect(s.hx - 26, hy - 20, 26, 40); txt(d.m + ' kg hammer', s.hx - 10, hy - 28, '#fff', 'bold 11px sans-serif');
      txt('stops in ' + d.dt + ' s at ' + d.vk + ' m/s', o - 40, GY + 30, '#ffc247', '11px sans-serif'); if (s.v == null) txt('F = ?', o - 100, GY - 100, '#5ef0ff'); else txt('swing ' + s.vh.toFixed(1) + ' m/s', o - 100, GY - 100, '#5ef0ff');
      return { x: o - 220, y: GY, pose: 'push', f: 1 };
    } },
  /* Mine elevator moving up and slowing down: a = (T - mg)/m. It must stop exactly level with the exit floor. */
  lift: { trig: -260, after: 100, mar: 1,
    init(o, d, v, acc) { return Object.assign(base(o, d, v, acc), { T: v == null ? 0 : v, y: 0, vm: d.v0, goal: d.v0 * d.v0 / (2 * d.a), hold: 0, tg: { x: o, y: GY } }); },
    step(s, dt) {
      if (s.done || s.v == null) return; s.t += dt; const M = s.d.m + s.d.mp, a = (s.T - M * G) / M; s.vm += a * dt; s.y += s.vm * dt;
      if (s.vm <= 0 && s.y > 0.1) { s.vm = 0; s.hold += dt; if (s.hold > .8) { s.done = true; s.ok = Math.abs(s.y - s.goal) < .35; } }
      else if (s.y > s.goal + 1.2 || s.t > 7 || (s.y <= 0 && s.t > .3)) { s.done = true; s.ok = false; }
    },
    draw(s) {
      const o = s.o, d = s.d, cy = GY - s.y * U, gy = GY - s.goal * U;
      x.fillStyle = '#2a3250'; x.fillRect(o - 66, 20, 6, GY - 20); x.fillRect(o + 60, 20, 6, GY - 20); x.fillStyle = '#3b4670'; x.fillRect(o - 74, 8, 148, 16);
      x.fillStyle = '#5b6070'; x.fillRect(o + 66, gy, 120, 10); x.fillRect(o + 180, gy - 110, 8, 120); txt('EXIT FLOOR', o + 126, gy - 8, '#9be26b', 'bold 12px sans-serif'); x.strokeStyle = '#9be26b'; x.setLineDash([6, 5]); line(o - 70, gy, o + 70, gy); x.setLineDash([]);
      x.strokeStyle = '#ffc247'; x.lineWidth = 2; line(o - 100, GY, o - 100, gy); line(o - 108, gy, o - 92, gy); txt(f1(s.goal) + ' m', o - 100, (GY + gy) / 2, '#ffc247', '11px sans-serif');
      x.strokeStyle = '#ffe9a8'; x.lineWidth = 3; line(o, 24, o, cy - 82); x.fillStyle = '#7d8bb5'; x.fillRect(o - 52, cy - 82, 104, 82); x.fillStyle = 'rgba(20,28,60,.65)'; x.fillRect(o - 46, cy - 76, 92, 70); x.strokeStyle = '#4a5578'; x.lineWidth = 3; x.strokeRect(o - 52, cy - 82, 104, 82);
      txt('CAGE ' + d.m + ' kg + Incog ' + d.mp + ' kg', o, cy - 90, '#fff', 'bold 11px sans-serif'); txt('rising ' + d.v0 + ' m/s, slowing at ' + d.a + ' m/s\u00B2', o, GY + 28, '#ffc247', '12px sans-serif');
      if (s.v == null) txt('T = ?', o + 100, 60, '#5ef0ff'); else txt('T = ' + s.T.toFixed(0) + ' N', o + 100, 60, '#5ef0ff'); arw(o + 80, cy - 40, o + 80, cy - 4, '#ff7a45', 'W');
      return { x: o, y: cy - 6, pose: '' };
    } },
  /* Snow slope: Incog slides with the acceleration you enter. */
  slide: { trig: -260, after: 120, mar: 1,
    init(o, d, v, acc) { const th = rad(d.ang), Lp = 300, xt = o - 150, yt = GY - Lp * Math.sin(th), xb = xt + Lp * Math.cos(th); return Object.assign(base(o, d, v, acc), { a: v == null ? 0 : v, s: 0, vm: 0, th, Lp, xt, yt, xb, tg: { path: [{ x: xb + 20, y: GY }, { x: xt, y: yt }] } }); },
    step(s, dt) { if (s.done || s.v == null) return; s.t += dt; s.vm += s.a * dt; s.s += s.vm * dt * U; if (s.s >= s.Lp - 10) { s.done = true; s.ok = true; } else if (s.t > 4.5) { s.done = true; s.ok = false; } },
    draw(s) {
      const d = s.d, c = Math.cos(s.th), n = Math.sin(s.th); x.fillStyle = '#dfe8f5'; x.beginPath(); x.moveTo(s.xt, s.yt); x.lineTo(s.xb, GY); x.lineTo(s.xt, GY); x.fill(); x.strokeStyle = '#9fb2cc'; x.lineWidth = 3; line(s.xt, s.yt, s.xb, GY);
      x.strokeStyle = '#ffc247'; x.lineWidth = 2; x.beginPath(); x.arc(s.xb, GY, 50, Math.PI, Math.PI + s.th); x.stroke(); txt(d.ang + '\u00B0', s.xb - 70, GY - 10, '#ffc247');
      txt('Incog ' + d.m + ' kg', s.xt + 20, s.yt - 40, '#fff', 'bold 12px sans-serif'); txt('\u03BCs = ' + d.mus + '   \u03BCk = ' + d.muk, s.xt + 60, s.yt - 22, '#ffc247', '12px sans-serif');
      if (s.v == null) txt('a = ?', s.xt + 150, s.yt + 10, '#5ef0ff'); const sp = s.s; return { x: s.xt + sp * c, y: s.yt + sp * n, rot: s.th * .5 };
    } },
  /* Spring launcher: constant force F over distance s. Incog times his jump from the speed YOU enter. */
  launch: { trig: -300, after: 100, mar: 1,
    init(o, d, v, acc) { const ls = o - 300, le = ls + d.s * U, xi = o + 120, ve = v == null ? 1 : v; return Object.assign(base(o, d, v, acc), { ls, le, xi, ix: xi, cx: ls, vm: 0, a: d.F / d.m, tj: v == null ? 1e9 : d.s / (ve / 2) + ((xi - le) / U) / ve - .373, iy: GY, ivy: 0, ivx: 0, air: false, hit: false, tg: { x: xi, y: GY } }); },
    step(s, dt) {
      if (s.done || s.v == null) return; s.t += dt;
      if (s.cx < s.le) { s.vm += s.a * dt; s.cx = Math.min(s.le, s.cx + s.vm * U * dt); } else { s.cx = Math.min(s.o + 300, s.cx + s.vm * U * dt); if (s.cx >= s.o + 300) s.vm = 0; }
      if (!s.air && !s.hit && s.t >= s.tj) { s.air = true; s.ivy = -560; }
      if (s.air || s.hit) { s.ivy += 1500 * dt; s.iy += s.ivy * dt; s.ix += s.ivx * dt; if (s.iy >= GY) { s.iy = GY; s.air = false; s.ivy = 0; if (s.hit) { s.done = true; s.ok = false; } } }
      if (!s.hit && Math.abs(s.cx - s.ix) < 38 && s.iy > GY - 40) { s.hit = true; s.air = false; s.ivy = -300; s.ivx = 260; }
      if (!s.hit && s.cx >= s.o + 300 && s.vm === 0 && !s.air) { s.done = true; s.ok = true; }
    },
    draw(s) {
      const o = s.o, d = s.d, comp = s.cx < s.le ? (s.cx - s.ls) / (s.le - s.ls) : 1; x.fillStyle = '#566'; x.fillRect(s.ls - 40, GY - 2, 440 + 40, 4);
      x.fillStyle = '#3b4670'; x.fillRect(s.ls - 60, GY - 70, 30, 70); x.strokeStyle = '#c9d2ee'; x.lineWidth = 3; x.beginPath(); x.moveTo(s.ls - 30, GY - 36); for (let i = 0; i < 10; i++) x.lineTo(s.ls - 30 + (s.cx - s.ls + 4) * (i + 1) / 10, GY - 36 + (i % 2 ? 12 : -12)); x.stroke();
      x.fillStyle = '#7d8bb5'; x.fillRect(s.cx, GY - 56, 56, 56); x.strokeStyle = '#4a5578'; x.strokeRect(s.cx, GY - 56, 56, 56); txt(d.m + ' kg', s.cx + 28, GY - 24, '#fff', 'bold 12px sans-serif');
      txt('F = ' + d.F + ' N over ' + d.s + ' m', s.ls + (s.le - s.ls) / 2, GY + 28, '#ffc247', '12px sans-serif'); line(s.ls, GY + 8, s.le, GY + 8); x.fillStyle = '#5b6070'; x.fillRect(o + 324, GY - 80, 44, 80); txt('STOPPER', o + 346, GY - 88, '#fff', 'bold 11px sans-serif');
      if (s.v == null) txt('v = ?', s.xi, GY - 90, '#5ef0ff'); return { x: s.ix, y: s.iy, rot: s.hit ? s.t * 8 : 0 };
    } },
  /* Falling container: Incog defuses a charge under it and must leave in the safe window, timed from the impact speed you enter. */
  drop: { trig: -260, after: 140, mar: 1,
    init(o, d, v, acc) { const tf = Math.sqrt(2 * d.h / G); return Object.assign(base(o, d, v, acc), { tf, ts: v == null ? 1e9 : v / G - .9, k: 300 / d.h, ix: o, run: false, left: null, land: null, tg: { x: o, y: GY } }); },
    step(s, dt) {
      if (s.done || s.v == null) return; s.t += dt;
      if (!s.run && s.t >= s.ts) { s.run = true; s.left = s.t; } if (s.run && s.ix < s.o + 130) s.ix += 170 * dt;
      if (s.t >= s.tf && s.land === null) s.land = s.t;
      if (s.land !== null && s.t - s.land > .9) { s.done = true; s.ok = Math.abs(s.ix - s.o) >= 64 && s.left !== null && s.left >= s.tf - 1.25; }
    },
    draw(s) {
      const o = s.o, d = s.d, fall = Math.min(300, .5 * G * s.t * s.t * s.k * (s.v == null ? 0 : 1)), by = GY - 300 + fall, boom = s.done && !s.ok && s.left !== null && s.left < s.tf - 1.25;
      x.fillStyle = '#3b4670'; x.fillRect(o - 120, 10, 240, 12); x.fillRect(o + 100, 10, 14, GY - 10); if (!(s.v != null && s.t > .02)) { x.strokeStyle = '#ffe9a8'; x.lineWidth = 3; line(o, 22, o, by - 70); } else { x.strokeStyle = '#ffe9a8'; x.lineWidth = 2; line(o - 2, 22, o + 6, 50); line(o + 2, 22, o - 6, 46); }
      x.fillStyle = '#8a6a4a'; x.fillRect(o - 48, by - 70, 96, 70); x.strokeStyle = '#4a3a24'; x.lineWidth = 3; x.strokeRect(o - 48, by - 70, 96, 70); line(o - 48, by - 35, o + 48, by - 35); txt('CONTAINER ' + d.m + ' kg', o, by - 40, '#fff', 'bold 11px sans-serif');
      x.strokeStyle = '#ffc247'; x.lineWidth = 2; line(o - 90, GY, o - 90, GY - 300); line(o - 98, GY - 300, o - 82, GY - 300); txt(d.h + ' m', o - 90, GY - 150, '#ffc247', '12px sans-serif');
      x.fillStyle = '#3a3f50'; x.fillRect(o - 16, GY - 12, 32, 12); x.fillStyle = Math.floor(s.t * 4) % 2 ? '#ff3a2a' : '#5a1a14'; x.beginPath(); x.arc(o, GY - 16, 5, 0, 7); x.fill(); txt('CHARGE', o, GY + 20, '#ff7a45', 'bold 11px sans-serif');
      if (boom) { glow(o, GY - 20, 90, 'rgba(255,170,60,.9)'); } if (s.v == null) txt('v = ?  (leave 0.9 s before it lands)', o, GY - 330, '#5ef0ff', '12px sans-serif');
      return { x: s.ix, y: GY, pose: s.run ? '' : 'push', run: s.run && s.ix < s.o + 130 };
    } },
  /* Flywheel driven by constant torque; its kinetic energy charges an energy store rated for the value you enter. */
  flyE: { trig: -260, after: 100, mar: 1.05,
    init(o, d, v, acc) { return Object.assign(base(o, d, v, acc), { R: v == null ? 0 : v, w: 0, ang: 0, st: 0, tg: { x: o - 130, y: GY } }); },
    step(s, dt) {
      if (s.done || s.v == null) return; s.t += dt; const d = s.d; s.st = Math.min(d.t, s.st + dt * 2); s.w = d.tq / d.I * s.st; s.ang += s.w * dt * 2;
      if (s.st >= d.t) { s.hold = (s.hold || 0) + dt; if (s.hold > .9) { s.done = true; s.ok = s.R >= .5 * d.I * s.w * s.w * .995; } }
    },
    draw(s) {
      const o = s.o, d = s.d, cy = GY - 100, KE = .5 * d.I * s.w * s.w, over = s.v != null && KE > s.R;
      x.fillStyle = '#3b4670'; x.fillRect(o - 70, GY - 20, 140, 20); x.fillRect(o - 8, cy, 16, GY - cy - 20);
      x.save(); x.translate(o, cy); x.rotate(s.ang); x.fillStyle = '#5b6a99'; x.beginPath(); x.arc(0, 0, 68, 0, 7); x.fill(); x.fillStyle = '#2a3260'; x.beginPath(); x.arc(0, 0, 52, 0, 7); x.fill(); x.strokeStyle = '#c9d2ee'; x.lineWidth = 6; for (let i = 0; i < 6; i++) { x.rotate(Math.PI / 3); line(0, 0, 52, 0); } x.fillStyle = '#ffc247'; x.beginPath(); x.arc(58, 0, 6, 0, 7); x.fill(); x.restore();
      txt('WHEEL I = ' + d.I + ' kg\u00B7m\u00B2', o, cy - 82, '#fff', 'bold 12px sans-serif'); txt('motor torque ' + d.tq + ' N\u00B7m for ' + d.t + ' s', o, GY + 28, '#ffc247', '12px sans-serif');
      const bx = o + 130, by = GY - 90; x.fillStyle = over ? '#8a2a20' : '#2a3a5a'; x.fillRect(bx, by, 110, 90); x.strokeStyle = '#9fb2cc'; x.lineWidth = 3; x.strokeRect(bx, by, 110, 90); line(o + 70, cy, bx, by + 30);
      txt('ENERGY STORE', bx + 55, by - 8, '#fff', 'bold 11px sans-serif'); txt(s.v == null ? 'rating = ?' : 'rated ' + s.R.toFixed(0) + ' J', bx + 55, by + 20, '#5ef0ff', 'bold 12px sans-serif');
      x.fillStyle = '#10182c'; x.fillRect(bx + 10, by + 40, 90, 14); x.fillStyle = over ? '#ff5a3c' : '#9be26b'; x.fillRect(bx + 10, by + 40, 90 * cl(s.R ? KE / s.R : 0), 14); if (s.v != null) txt('\u03C9 = ' + s.w.toFixed(1) + ' rad/s', bx + 55, by + 76, '#ffc247', '11px sans-serif'); if (over && s.st >= d.t) txt('OVERLOAD!', bx + 55, by - 24, '#ff5a3c', 'bold 13px sans-serif');
      return { x: o - 130, y: GY, pose: 'push', f: 1 };
    } }
};

/* ===================== Levels 4 and 5: all-new situations ===================== */
Object.assign(SCENES, {
  /* Cannon: projectile motion. Your launch speed decides where the crate lands. */
  proj: { trig: -300, after: 90, mar: 1,
    init(o, d, v, acc) { const SC = Math.min(12, 440 / d.x), cx = o - 250, my = GY - d.h * SC; return Object.assign(base(o, d, v, acc), { SC, cx, my, v0: v == null ? 0 : v, bx: cx + 14, by: my, land: null, tg: { path: [{ x: cx - 150, y: GY }, { x: cx - 50, y: my + 34 }] } }); },
    step(s, dt) {
      if (s.done || s.v == null) return; s.t += dt; if (s.t < .6) return; const T = s.t - .6, a = rad(s.d.ang), xm = s.v0 * Math.cos(a) * T, ym = s.v0 * Math.sin(a) * T - .5 * G * T * T;
      if (s.land === null) { s.bx = s.cx + 14 + xm * s.SC; s.by = s.my - ym * s.SC; if (s.by >= GY) { s.by = GY; s.land = xm; s.tl = s.t; } }
      else if (s.t - s.tl > .9) { s.done = true; s.ok = Math.abs(s.land - s.d.x) <= 2.5; }
    },
    draw(s) {
      const d = s.d, SC = s.SC, a = rad(d.ang), cx = s.cx, my = s.my, rx = cx + 14 + d.x * SC;
      x.fillStyle = '#6a5a4a'; x.fillRect(cx - 170, my + 34, 200, GY - my - 34); x.fillStyle = '#8a7660'; x.fillRect(cx - 170, my + 34, 200, 7);
      x.fillStyle = 'rgba(70,150,230,.6)'; x.fillRect(cx + 30, GY + 4, rx - cx + 150, 46); x.fillStyle = '#6a5a4a'; x.fillRect(rx + 90, GY - 16, 150, 70);
      x.fillStyle = '#b5894a'; x.fillRect(rx - 30, GY - 10, 60, 14); x.strokeStyle = '#6a4a22'; x.lineWidth = 2; x.strokeRect(rx - 30, GY - 10, 60, 14); txt('RAFT', rx, GY + 22, '#fff', 'bold 11px sans-serif');
      x.save(); x.translate(cx + 14, my); x.fillStyle = '#5b6070'; x.beginPath(); x.arc(0, 8, 14, 0, 7); x.fill(); x.rotate(-a); x.fillStyle = '#3b4670'; x.fillRect(-6, -8, 44, 16); x.restore();
      x.strokeStyle = '#ffc247'; x.lineWidth = 2; x.beginPath(); x.arc(cx + 14, my, 46, -a, 0); x.stroke(); txt(d.ang + '\u00B0', cx + 74, my - 6, '#ffc247');
      x.setLineDash([5, 5]); line(cx + 14, GY + 64, rx, GY + 64); line(cx + 14, my, cx + 14, GY + 64); line(rx, GY, rx, GY + 64); x.setLineDash([]); txt('x = ' + d.x + ' m', (cx + 14 + rx) / 2, GY + 78, '#ffc247', 'bold 13px sans-serif');
      line(cx - 30, my, cx - 30, GY); line(cx - 38, my, cx - 22, my); line(cx - 38, GY, cx - 22, GY); txt('h = ' + d.h + ' m', cx - 62, (my + GY) / 2, '#ffc247', 'bold 12px sans-serif');
      if (s.v == null) txt('v = ?', cx + 90, my - 40, '#5ef0ff'); else { txt('v = ' + s.v0.toFixed(2) + ' m/s', cx + 90, my - 40, '#5ef0ff'); }
      x.fillStyle = '#c28a4a'; x.fillRect(s.bx - 7, s.by - 14, 14, 14); x.strokeStyle = '#5a3a1a'; x.strokeRect(s.bx - 7, s.by - 14, 14, 14);
      if (s.land !== null && Math.abs(s.land - d.x) > 2.5) { x.strokeStyle = '#bfe6ff'; x.lineWidth = 3; x.beginPath(); x.ellipse(s.bx, GY + 8, 26, 7, 0, 0, 7); x.stroke(); txt('SPLASH!', s.bx, GY - 16, '#ff7a45'); }
      return { x: cx - 50, y: my + 34, pose: 'push', f: 1 };
    } },
  /* Vine swing: pendulum motion. The rope rating you pick must beat the tension at the bottom. */
  swing: { trig: -280, after: 150, mar: 1.05,
    init(o, d, v, acc) { const Lp = d.L * 40, py = GY - Lp - 52, th0 = rad(d.th0), lx = o - Lp * Math.sin(th0), ly = py + Lp * Math.cos(th0) + 48; return Object.assign(base(o, d, v, acc), { Lp, px: o, py, th: -th0, w: 0, R: v == null ? 1e9 : v, T: 0, Tmax: 0, broken: false, fx: 0, fy: 0, fvx: 0, fvy: 0, lx, ly, tg: { path: [{ x: lx - 50, y: GY }, { x: lx, y: ly }] } }); },
    step(s, dt) {
      if (s.done || s.v == null) return; s.t += dt; if (s.t < .5) return; const d = s.d;
      if (!s.broken) { const pw = s.w; s.w += -G / d.L * Math.sin(s.th) * dt; s.th += s.w * dt; s.T = d.m * (G * Math.cos(s.th) + d.L * s.w * s.w); s.Tmax = Math.max(s.Tmax, s.T);
        if (s.T > s.R) { s.broken = true; s.fx = s.px + s.Lp * Math.sin(s.th); s.fy = s.py + s.Lp * Math.cos(s.th) + 48; s.fvx = d.L * s.w * Math.cos(s.th) * 40; s.fvy = -d.L * s.w * Math.sin(s.th) * 40; }
        else if (pw > 0 && s.w <= 0 && s.th > 0) { s.done = true; s.ok = s.th >= rad(d.th0) * .92; } }
      else { s.fvy += 1500 * dt; s.fx += s.fvx * dt; s.fy += s.fvy * dt; if (s.fy >= GY) { s.fy = GY; s.done = true; s.ok = false; } }
    },
    draw(s) {
      const d = s.d, o = s.o, bx = s.px + s.Lp * Math.sin(s.th), by = s.py + s.Lp * Math.cos(s.th), rl = 2 * s.px - s.lx;
      x.fillStyle = '#4a4036'; x.fillRect(s.lx - 130, s.ly, 130, GY - s.ly); x.fillRect(rl, s.ly, 130, GY - s.ly); x.fillStyle = '#6a5a46'; x.fillRect(s.lx - 130, s.ly, 130, 7); x.fillRect(rl, s.ly, 130, 7);
      x.fillStyle = '#3b4670'; x.fillRect(o - 60, s.py - 10, 120, 12); x.fillRect(o - 6, s.py - 70, 12, 60);
      x.strokeStyle = '#ffe9a8'; x.lineWidth = 3; if (!s.broken) line(s.px, s.py, bx, by); else { line(s.px, s.py, s.px + 14, s.py + 70); }
      x.strokeStyle = '#ffc247'; x.lineWidth = 2; x.beginPath(); x.arc(s.px, s.py, 50, Math.PI / 2 - rad(d.th0), Math.PI / 2); x.stroke(); txt(d.th0 + '\u00B0', s.px - 40, s.py + 66, '#ffc247');
      txt('rope ' + d.L + ' m', s.px + 80, s.py + 40, '#ffc247', '12px sans-serif'); if (d.sf) txt('safety factor ' + d.sf, s.px + 80, s.py + 56, '#ffc247', '12px sans-serif'); txt('Incog ' + d.m + ' kg', o, s.py - 80, '#fff', 'bold 12px sans-serif'); txt('chasm ' + f1(2 * d.L * Math.sin(rad(d.th0)), 1) + ' m', o, GY - 6, '#ffc247', '12px sans-serif');
      txt(s.v == null ? 'rope rating = ?' : s.broken ? 'SNAP!' : 'T = ' + s.T.toFixed(0) + ' N', o, s.py + 100, s.broken ? '#ff7a45' : '#5ef0ff', 'bold 13px sans-serif');
      return s.broken ? { x: s.fx, y: s.fy, pose: '', rot: s.t * 4 } : { x: bx, y: by + 48, pose: 'hang' };
    } },
  /* Spring buffer: Hooke's law. A stiff enough spring must stop the crate before the solid stop. */
  spring: { trig: -300, after: 120, mar: 1.05,
    init(o, d, v, acc) { const wall = o + 190, xs = wall - 90, cx = xs - 50 - d.dist * 60; return Object.assign(base(o, d, v, acc), { k: v == null ? 0 : v, wall, xs, cx, vm: d.v0, umax: 0, tg: { x: cx - 60, y: GY } }); },
    step(s, dt) {
      if (s.done || s.v == null) return; s.t += dt; const d = s.d, dd = dt * .4, front = s.cx + 50;
      if (front < s.xs && s.vm > 0) { s.vm = Math.max(0, s.vm - d.mu * G * dd); s.cx += s.vm * 60 * dd; if (s.vm <= 0) { s.done = true; s.ok = false; } }
      else { const u = Math.max(0, (front - s.xs) / 60); s.vm += -s.k * u / d.m * dd; s.cx += s.vm * 60 * dd; s.umax = Math.max(s.umax, (s.cx + 50 - s.xs) / 60);
        if (s.umax >= d.lim) { s.done = true; s.ok = false; } else if (s.vm < 0 && s.cx + 50 < s.xs - 80) { s.done = true; s.ok = true; } }
    },
    draw(s) {
      const d = s.d, xs = s.xs, front = s.cx + 50, xe = Math.max(xs, front), yy = GY - 26, x0 = xs - 50 - d.dist * 60;
      x.fillStyle = '#566'; x.fillRect(s.o - 420, GY - 2, 700, 4); x.fillStyle = '#7a5a3a'; x.fillRect(x0 - 10, GY - 4, xs - x0 + 10, 7); txt('rough track \u03BC = ' + d.mu + ' for ' + d.dist + ' m', (x0 + xs) / 2, GY + 22, '#ffc247', '12px sans-serif');
      x.fillStyle = '#4a5578'; x.fillRect(s.wall, GY - 90, 60, 90); x.fillStyle = '#e8b923'; for (let i = 0; i < 90; i += 20) x.fillRect(s.wall + 4, GY - 90 + i, 52, 8);
      x.strokeStyle = '#c9d2ee'; x.lineWidth = 3; x.beginPath(); x.moveTo(s.wall, yy); for (let i = 1; i <= 14; i++) x.lineTo(s.wall - (s.wall - xe) * i / 14, yy + (i % 2 ? -11 : 11)); x.stroke();
      x.strokeStyle = '#ff5a3c'; x.lineWidth = 3; x.setLineDash([5, 4]); line(xs + d.lim * 60, GY - 70, xs + d.lim * 60, GY); x.setLineDash([]); txt('solid stop', xs + d.lim * 60, GY - 76, '#ff7a45', 'bold 11px sans-serif'); txt('max compression ' + d.lim + ' m', xs + 20, GY + 40, '#ffc247', '12px sans-serif');
      x.fillStyle = '#8a93b8'; x.fillRect(s.cx, GY - 50, 50, 50); x.strokeStyle = '#4a5578'; x.lineWidth = 2; x.strokeRect(s.cx, GY - 50, 50, 50); txt(d.m + ' kg', s.cx + 25, GY - 22, '#fff', 'bold 12px sans-serif'); txt('starts at ' + d.v0 + ' m/s', s.cx + 25, GY - 60, '#ffc247', '12px sans-serif');
      txt(s.v == null ? 'k = ?' : 'k = ' + s.k.toFixed(0) + ' N/m', s.wall - 40, GY - 110, '#5ef0ff', 'bold 13px sans-serif'); if (s.v != null) txt('compression ' + s.umax.toFixed(2) + ' m', s.wall - 40, GY - 94, '#9be26b', '11px sans-serif');
      return { x: s.cx - 60, y: GY, pose: 'push', f: 1 };
    } },
  /* Vertical loop: circular motion. The cart must stay on the track at the top. */
  loop: { trig: -300, after: 170, mar: 1.03,
    init(o, d, v, acc) { const R = d.r * 20; return Object.assign(base(o, d, v, acc), { R, cx: o, cy: GY - R, vv: v == null ? 0 : (d.k ? v * Math.sqrt(d.k / d.m) : v), stg: 0, x: o - 340, th: 0, fx: 0, fy: 0, fvx: 0, fvy: 0, tg: { x: o - 340, y: GY } }); },
    step(s, dt) {
      if (s.done || s.v == null) return; s.t += dt; const SC = 20, r = s.d.r;
      if (s.stg === 0) { s.x += s.vv * SC * dt; if (s.x >= s.cx) { s.stg = 1; s.th = 0; } }
      else if (s.stg === 1) { const v2 = s.vv * s.vv - 2 * G * r * (1 - Math.cos(s.th)), n = v2 / r + G * Math.cos(s.th);
        if (v2 <= 0 || n < 0) { s.stg = 3; const v = Math.sqrt(Math.max(0, v2)); s.fx = s.cx + s.R * Math.sin(s.th); s.fy = s.cy + s.R * Math.cos(s.th); s.fvx = v * SC * Math.cos(s.th); s.fvy = -v * SC * Math.sin(s.th); }
        else { s.th += Math.sqrt(v2) / r * dt; if (s.th >= 2 * Math.PI) { s.stg = 2; s.x = s.cx; } } }
      else if (s.stg === 2) { s.x += s.vv * SC * dt; if (s.x >= s.cx + 330) { s.done = true; s.ok = true; } }
      else { s.fvy += G * SC * dt; s.fx += s.fvx * dt; s.fy += s.fvy * dt; if (s.fy >= GY - 6) { s.done = true; s.ok = false; } }
    },
    draw(s) {
      const d = s.d; x.strokeStyle = '#566'; x.lineWidth = 4; line(s.o - 420, GY, s.o + 420, GY); x.strokeStyle = '#7d8bb5'; x.lineWidth = 8; x.beginPath(); x.arc(s.cx, s.cy, s.R, 0, 7); x.stroke(); x.strokeStyle = '#3b4670'; x.lineWidth = 3; x.beginPath(); x.arc(s.cx, s.cy, s.R + 6, 0, 7); x.stroke();
      let px = s.x, py = GY, rot = 0; if (s.stg === 1) { px = s.cx + s.R * Math.sin(s.th); py = s.cy + s.R * Math.cos(s.th); rot = -s.th; } else if (s.stg === 3) { px = s.fx; py = s.fy; rot = s.t * 3; }
      x.save(); x.translate(px, py); x.rotate(rot); x.fillStyle = '#d4553a'; x.fillRect(-32, -14, 64, 14); x.fillStyle = '#222'; x.beginPath(); x.arc(-18, 0, 6, 0, 7); x.arc(18, 0, 6, 0, 7); x.fill(); x.restore();
      txt('loop radius r = ' + d.r + ' m', s.cx, s.cy - 6, '#ffc247', 'bold 13px sans-serif'); txt('cart + Incog ' + d.m + ' kg', s.cx, s.cy + 14, '#fff', '12px sans-serif');
      txt(s.v == null ? (d.k ? 'spring compression x = ?' : 'entry speed v = ?') : (d.k ? 'x = ' + s.v.toFixed(3) + ' m  \u2192  v = ' + s.vv.toFixed(1) + ' m/s' : 'v = ' + s.vv.toFixed(1) + ' m/s'), s.o - 340, GY - 80, '#5ef0ff', 'bold 13px sans-serif'); if (d.k) txt('launch spring k = ' + d.k + ' N/m', s.o - 340, GY - 64, '#ffc247', '11px sans-serif'); if (s.stg === 3) txt('LEFT THE TRACK!', s.cx, s.cy - 60, '#ff7a45', 'bold 14px sans-serif');
      return { x: px, y: py, rot, pose: '' };
    } },
  /* Ballistic pendulum: momentum then energy. The dart must swing the block up to the switch. */
  ballistic: { trig: -300, after: 130, mar: 1.03,
    init(o, d, v, acc) { const Lp = d.L * 80, px = o + 60, py = GY - Lp - 70; return Object.assign(base(o, d, v, acc), { Lp, px, py, vb: v == null ? 0 : v, th: 0, w: 0, hit: false, bx: o - 250, peak: 0, tg: { x: o - 300, y: GY } }); },
    step(s, dt) {
      if (s.done || s.v == null) return; s.t += dt; const d = s.d;
      if (!s.hit) { if (s.t > .4) s.bx += 1100 * dt; if (s.bx >= s.px - 22) { s.hit = true; s.w = d.m * s.vb / (d.m + d.M) / d.L; } }
      else { s.w += -G / d.L * Math.sin(s.th) * dt; s.th += s.w * dt; const h = d.L * (1 - Math.cos(s.th)); s.peak = Math.max(s.peak, h); if (h >= d.ht) s.sw = true;
        if (s.sw || (s.w < 0 && s.th > 0)) { s.fin = (s.fin || 0) + dt; if (s.fin > .7) { s.done = true; s.ok = !!s.sw; } } }
    },
    draw(s) {
      const d = s.d, bx = s.px + s.Lp * Math.sin(s.th), by = s.py + s.Lp * Math.cos(s.th), ph = Math.acos(1 - d.ht / d.L), sx = s.px + s.Lp * Math.sin(ph), sy = s.py + s.Lp * Math.cos(ph);
      x.fillStyle = '#3b4670'; x.fillRect(s.px - 80, s.py - 10, 160, 12); x.strokeStyle = '#ffe9a8'; x.lineWidth = 3; line(s.px, s.py, bx, by - 20);
      x.fillStyle = '#7d8bb5'; x.fillRect(bx - 28, by - 20, 56, 40); x.strokeStyle = '#4a5578'; x.strokeRect(bx - 28, by - 20, 56, 40); txt(d.M + ' kg', bx, by + 4, '#fff', 'bold 12px sans-serif');
      x.fillStyle = s.sw ? '#9be26b' : '#ff5a3c'; x.fillRect(sx + 26, sy - 12, 22, 24); txt('SWITCH', sx + 38, sy - 18, '#fff', 'bold 10px sans-serif');
      x.strokeStyle = '#ffc247'; x.lineWidth = 2; line(s.px + s.Lp + 80, GY - 70, s.px + s.Lp + 80, GY - 70 - d.ht * 80); line(s.px + s.Lp + 72, GY - 70, s.px + s.Lp + 88, GY - 70); line(s.px + s.Lp + 72, GY - 70 - d.ht * 80, s.px + s.Lp + 88, GY - 70 - d.ht * 80); txt(d.ht + ' m', s.px + s.Lp + 112, GY - 70 - d.ht * 40, '#ffc247', 'bold 12px sans-serif');
      x.fillStyle = '#3a3f50'; x.fillRect(s.o - 280, GY - 78, 50, 18); x.fillRect(s.o - 262, GY - 60, 14, 60); if (!s.hit) { x.fillStyle = '#ffc247'; x.fillRect(s.bx, GY - 72, 12, 6); } txt('dart ' + d.m * 1000 + ' g', s.o - 255, GY - 92, '#fff', '11px sans-serif'); txt(s.v == null ? 'dart speed = ?' : 'dart ' + s.vb.toFixed(0) + ' m/s', s.o - 200, GY - 110, '#5ef0ff', 'bold 12px sans-serif');
      return { x: s.o - 300, y: GY, pose: 'push', f: 1 };
    } },
  /* Rescue chase: constant acceleration vs constant speed. */
  chase: { trig: -300, after: 140, mar: 1.04,
    init(o, d, v, acc) { return Object.assign(base(o, d, v, acc), { a: v == null ? 0 : v, st: 0, x0: o - 330, tg: { x: o - 330, y: GY } }); },
    step(s, dt) { if (s.done || s.v == null) return; s.t += dt; s.st = Math.min(s.d.T, s.st + dt * 3); if (s.st >= s.d.T) { s.hold = (s.hold || 0) + dt; if (s.hold > .7) { s.done = true; s.ok = .5 * s.a * s.d.T ** 2 >= s.d.gap + s.d.vk * s.d.T + .5 * (s.d.ak || 0) * s.d.T ** 2 - .3; } } },
    draw(s) {
      const d = s.d, K = 2.2, D = d.gap + d.vk * d.T + .5 * (d.ak || 0) * d.T * d.T, car = .5 * s.a * s.st * s.st, tr = d.gap + d.vk * s.st + .5 * (d.ak || 0) * s.st * s.st, cx = s.x0 + car * K, tx = s.x0 + tr * K, rx = s.x0 + D * K;
      x.fillStyle = '#3a3f50'; x.fillRect(s.x0 - 60, GY - 6, D * K + 140, 6); x.strokeStyle = '#ffffff88'; x.lineWidth = 2; x.setLineDash([14, 12]); line(s.x0 - 60, GY - 3, rx + 80, GY - 3); x.setLineDash([]);
      x.fillStyle = '#e8b923'; for (let i = 0; i < 4; i++) x.fillRect(rx - 6 + i * 8, GY - 40, 5, 40); txt('LEVEL CROSSING', rx + 10, GY - 50, '#ffc247', 'bold 11px sans-serif'); txt('closes in ' + d.T + ' s', rx + 10, GY - 64, '#ff7a45', 'bold 11px sans-serif');
      x.fillStyle = '#b5523b'; x.fillRect(tx - 30, GY - 36, 60, 30); x.fillStyle = '#222'; x.beginPath(); x.arc(tx - 16, GY - 6, 6, 0, 7); x.arc(tx + 16, GY - 6, 6, 0, 7); x.fill(); txt('CART ' + d.vk + ' m/s' + (d.ak ? ' + ' + d.ak + ' m/s\u00B2' : ''), tx, GY - 44, '#fff', 'bold 11px sans-serif');
      x.fillStyle = '#3a7bff'; x.fillRect(cx - 34, GY - 24, 68, 18); x.fillStyle = '#222'; x.beginPath(); x.arc(cx - 20, GY - 6, 6, 0, 7); x.arc(cx + 20, GY - 6, 6, 0, 7); x.fill();
      x.strokeStyle = '#ffc247'; x.lineWidth = 2; line(s.x0, GY + 22, s.x0 + d.gap * K, GY + 22); txt(d.gap + ' m head start', s.x0 + d.gap * K / 2, GY + 38, '#ffc247', '11px sans-serif'); txt(s.v == null ? 'a = ?' : 'a = ' + s.a.toFixed(2) + ' m/s\u00B2', s.x0, GY - 60, '#5ef0ff', 'bold 13px sans-serif');
      return { x: cx, y: GY - 12, pose: '' };
    } },
  /* River crossing (top-down map): vector addition. Head upstream so the current cancels the drift. */
  boat: { trig: -280, after: 140, mar: 1,
    init(o, d, v, acc) { return Object.assign(base(o, d, v, acc), { th: v == null ? 0 : v, st: 0, dr: 0, cyy: 0, tg: { x: o - 220, y: GY } }); },
    step(s, dt) { if (s.done || s.v == null) return; s.t += dt; const d = s.d, Tc = d.w / (d.vb * Math.cos(rad(s.th))); s.st = Math.min(Tc, s.st + dt * 4); s.dr = (d.vc - d.vb * Math.sin(rad(s.th))) * s.st; s.cyy = d.vb * Math.cos(rad(s.th)) * s.st; if (s.st >= Tc) { s.hold = (s.hold || 0) + dt; if (s.hold > .9) { s.done = true; s.ok = Math.abs(s.dr + (d.off || 0)) <= d.dock; } } },
    draw(s) {
      const d = s.d, o = s.o, c0 = o - 100, c1 = GY - 270, W2 = 320, H2 = 210, SC = 1.5, ry = c1 + 45, rb = ry + d.w * SC, bx0 = c0 + W2 / 2, by0 = rb;
      x.fillStyle = 'rgba(8,12,34,.9)'; x.fillRect(c0, c1, W2, H2); x.strokeStyle = '#5ef0ff'; x.lineWidth = 2; x.strokeRect(c0, c1, W2, H2); txt('MAP VIEW (top-down)', c0 + W2 / 2, c1 + 14, '#5ef0ff', 'bold 11px sans-serif');
      x.fillStyle = '#4a7a42'; x.fillRect(c0 + 2, c1 + 20, W2 - 4, ry - c1 - 20); x.fillRect(c0 + 2, rb, W2 - 4, c1 + H2 - rb - 2); x.fillStyle = '#2a6aa8'; x.fillRect(c0 + 2, ry, W2 - 4, d.w * SC);
      x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 1.5; for (let i = 0; i < 4; i++) { const yy = ry + 18 + i * 30; line(c0 + 20 + (s.t * 20 + i * 40) % 200, yy, c0 + 60 + (s.t * 20 + i * 40) % 200, yy); }
      arw(c0 + 20, ry + 10, c0 + 60, ry + 10, '#fff', ''); txt('current ' + d.vc + ' m/s', c0 + 100, ry + 14, '#fff', '10px sans-serif'); x.fillStyle = '#e8b923'; x.fillRect(bx0 - (d.off || 0) * SC - d.dock * SC, ry - 6, 2 * d.dock * SC, 8); txt('DOCK ' + (d.off || 0) + ' m upstream', bx0 - (d.off || 0) * SC, ry - 10, '#ffc247', 'bold 10px sans-serif');
      const bx = bx0 + s.dr * SC, by = by0 - s.cyy * SC; x.save(); x.translate(bx, by); x.rotate(Math.atan2(d.vc - d.vb * Math.sin(rad(s.th)), -(d.vb * Math.cos(rad(s.th) || 1))) + Math.PI / 2 + Math.PI); x.fillStyle = '#ffc247'; x.beginPath(); x.moveTo(0, -12); x.lineTo(7, 8); x.lineTo(-7, 8); x.closePath(); x.fill(); x.restore();
      txt('river ' + d.w + ' m', c0 + W2 - 50, ry + d.w * SC / 2, '#fff', 'bold 11px sans-serif'); txt(s.v == null ? 'heading \u03B8 = ?  (upstream from straight across)' : 'heading ' + s.th.toFixed(1) + '\u00B0 \u2022 boat ' + d.vb + ' m/s', c0 + W2 / 2, c1 + H2 - 8, '#5ef0ff', '11px sans-serif');
      if (s.v != null && s.st > 0) txt('drift ' + s.dr.toFixed(1) + ' m', bx + 30, by, '#ffc247', '11px sans-serif');
      return { x: o - 220, y: GY, pose: 'push', f: 1 };
    } },
  /* Spring platform: simple harmonic motion. Jump at the crest, timed from the period you calculate. */
  shm: { trig: -270, after: 160, mar: 1,
    init(o, d, v, acc) { const T = 2 * Math.PI * Math.sqrt((d.m + d.mi) / (d.m * G / d.sag)); return Object.assign(base(o, d, v, acc), { Tt: T, ye: GY - 110, A: 70, jt: v == null ? 1e9 : v / 4, jumped: false, ix: o, iy: GY - 110, ivx: 0, ivy: 0, tg: { path: [{ x: o - 80, y: GY }, { x: o, y: GY - 110 }] } }); },
    step(s, dt) {
      if (s.done || s.v == null) return; s.t += dt; const w = 2 * Math.PI / s.Tt, py = s.ye - s.A * Math.sin(w * s.t), ly = s.ye - s.A;
      if (!s.jumped) { s.iy = py; s.ix = s.o; if (s.t >= s.jt) { s.jumped = true; s.ivx = 260; s.ivy = -134; } }
      else { const pyv = s.ivy; s.ivy += 1500 * dt; s.ix += s.ivx * dt; s.iy += s.ivy * dt; if (s.ix >= s.o + 50 && s.ivy > 0 && s.iy >= ly - 4 && s.iy <= ly + 6) { s.iy = ly; s.done = true; s.ok = true; } else if (s.ix >= s.o + 50 && s.iy > ly + 6 && s.ix < s.o + 70) { s.done = true; s.ok = false; s.hitwall = true; } else if (s.iy >= GY) { s.iy = GY; s.done = true; s.ok = false; } }
    },
    draw(s) {
      const d = s.d, o = s.o, w = 2 * Math.PI / s.Tt, py = s.v == null || s.jumped ? (s.jumped ? s.ye - s.A * Math.sin(w * Math.min(s.t, s.jt)) : s.ye) : s.ye - s.A * Math.sin(w * s.t), ly = s.ye - s.A;
      x.fillStyle = '#4a4036'; x.fillRect(o + 50, ly, 150, GY - ly); x.fillStyle = '#6a5a46'; x.fillRect(o + 50, ly, 150, 7); txt('LEDGE', o + 125, ly - 8, '#fff', 'bold 11px sans-serif');
      x.strokeStyle = '#c9d2ee'; x.lineWidth = 3; x.beginPath(); x.moveTo(o, GY); for (let i = 1; i <= 16; i++) x.lineTo(o + (i % 2 ? -14 : 14), GY + (py - GY) * i / 16); x.stroke();
      x.fillStyle = '#7d8bb5'; x.fillRect(o - 52, py, 104, 10); x.fillStyle = '#3b4670'; x.fillRect(o - 60, GY - 6, 120, 6);
      x.strokeStyle = '#ffc247'; x.lineWidth = 2; line(o - 90, s.ye, o - 90, s.ye + 28); line(o - 98, s.ye, o - 82, s.ye); line(o - 98, s.ye + 28, o - 82, s.ye + 28); txt('empty platform sags ' + d.sag * 100 + ' cm', o - 150, s.ye + 18, '#ffc247', 'bold 11px sans-serif'); txt('platform ' + d.m + ' kg, then Incog ' + d.mi + ' kg steps on', o - 170, s.ye + 34, '#ffc247', '10px sans-serif');
      txt(s.v == null ? 'period T = ?' : 'T = ' + s.v.toFixed(3) + ' s', o - 110, s.ye - 60, '#5ef0ff', 'bold 13px sans-serif'); txt('jump when the platform is highest', o - 60, s.ye - 44, '#ffc247', '10px sans-serif');
      return { x: s.jumped ? s.ix : o, y: s.jumped ? s.iy : py, pose: '' };
    } }
});

/* ---- "machine" scenes: your effort/power must reach what the machine needs to lift or hold the load ---- */
const MS = {
  pulley(s, k) { const d = s.d, o = s.o, rise = k * 110, ly = GY - 150 - rise;
    x.fillStyle = '#3b4670'; x.fillRect(o - 70, 56, 140, 14); for (let i = 0; i < 3; i++) { x.fillStyle = '#c9d2ee'; x.beginPath(); x.arc(o - 40 + i * 40, 86, 15, 0, 7); x.fill(); x.fillStyle = '#2a3260'; x.beginPath(); x.arc(o - 40 + i * 40, 86, 4, 0, 7); x.fill(); }
    x.fillStyle = '#7d8bb5'; x.fillRect(o - 70, ly, 140, 18); for (let i = 0; i < 3; i++) { x.fillStyle = '#c9d2ee'; x.beginPath(); x.arc(o - 40 + i * 40, ly + 30, 15, 0, 7); x.fill(); }
    x.strokeStyle = '#ffe9a8'; x.lineWidth = 2; for (let i = 0; i < 3; i++) { line(o - 55 + i * 40, 86, o - 55 + i * 40, ly + 30); line(o - 25 + i * 40, 86, o - 25 + i * 40, ly + 30); } line(o + 55, 86, o + 130, GY - 40);
    x.fillStyle = '#8a93b8'; x.fillRect(o - 50, ly + 46, 100, GY - ly - 46); x.strokeStyle = '#4a5578'; x.lineWidth = 3; x.strokeRect(o - 50, ly + 46, 100, GY - ly - 46); txt('GATE ' + d.W + ' N', o, GY - 40 - rise / 2 + 20, '#fff', 'bold 12px sans-serif');
    txt(d.n + ' rope segments' + (d.Wb ? ', lower block ' + d.Wb + ' N' : ''), o - 150, 90, '#ffc247', 'bold 12px sans-serif'); txt('efficiency ' + d.eta * 100 + '%', o - 150, 106, '#ffc247', '12px sans-serif'); arw(o + 150, GY - 90, o + 150, GY - 40, '#5ef0ff', s.v == null ? 'F = ?' : 'F = ' + s.E.toFixed(0) + ' N');
    return { x: o + 140, y: GY, pose: 'push', f: -1 }; },
  screw(s, k) { const d = s.d, o = s.o, rise = k * 90, ty = GY - 70 - rise;
    x.fillStyle = '#5b6070'; x.fillRect(o - 50, GY - 34, 100, 34); x.fillStyle = '#c9d2ee'; x.fillRect(o - 8, ty, 16, GY - 34 - ty); x.strokeStyle = '#6c7aa8'; x.lineWidth = 2; for (let y = ty + 4; y < GY - 34; y += 8) line(o - 8, y, o + 8, y + 4);
    x.fillStyle = '#7d8bb5'; x.fillRect(o - 70, ty - 12, 140, 12); x.fillStyle = '#4a6b8a'; x.fillRect(o - 66, ty - 54, 132, 42); x.fillStyle = '#9ec3e8'; x.fillRect(o - 30, ty - 66, 60, 14); x.fillStyle = '#111'; x.beginPath(); x.arc(o - 38, ty - 12, 9, 0, 7); x.arc(o + 38, ty - 12, 9, 0, 7); x.fill(); txt('CAR ' + d.W + ' N', o, ty - 30, '#fff', 'bold 12px sans-serif');
    x.save(); x.translate(o, GY - 17); x.rotate(k * 14); x.strokeStyle = '#c28a4a'; x.lineWidth = 7; line(-64, 0, 64, 0); x.restore(); txt('handle radius ' + d.R + ' m', o - 120, GY - 52, '#ffc247', '12px sans-serif'); txt('lead ' + d.lead * 1000 + ' mm, mean thread radius ' + d.rm * 1000 + ' mm, thread \u03BC = ' + d.mu, o - 170, GY - 68, '#ffc247', '11px sans-serif'); txt(s.v == null ? 'F = ?' : 'F = ' + s.E.toFixed(1) + ' N', o - 130, GY - 100, '#5ef0ff', 'bold 13px sans-serif');
    return { x: o - 110, y: GY, pose: 'push', f: 1 }; },
  hydraulic(s, k) { const d = s.d, o = s.o, rise = k * 80, sd = k * 60;
    x.fillStyle = '#3b4670'; x.fillRect(o - 140, GY - 40, 280, 40); x.fillStyle = 'rgba(80,170,255,.55)'; x.fillRect(o - 118, GY - 36 + 0, 236, 30); x.fillStyle = '#5b6a99'; x.fillRect(o - 140, GY - 130, 8, 94); x.fillRect(o - 90, GY - 130, 8, 94); x.fillRect(o + 20, GY - 130, 8, 94); x.fillRect(o + 124, GY - 130, 8, 94);
    x.fillStyle = '#c9d2ee'; x.fillRect(o - 132, GY - 96 + sd, 42, 10); x.fillRect(o - 132, GY - 150 + sd, 8, 56); x.fillRect(o - 30 + 52, GY - 100 - rise, 100, 12);
    x.fillStyle = '#4a6b8a'; x.fillRect(o + 30, GY - 160 - rise, 92, 40); x.fillStyle = '#111'; x.beginPath(); x.arc(o + 48, GY - 120 - rise, 8, 0, 7); x.arc(o + 104, GY - 120 - rise, 8, 0, 7); x.fill(); txt('CAR ' + d.W + ' N', o + 76, GY - 172 - rise, '#fff', 'bold 12px sans-serif');
    txt('small piston \u00D8 ' + d.d1 + ' mm', o - 111, GY - 160, '#ffc247', '11px sans-serif'); if (d.lr) txt('driven by a lever ' + d.lr + ':1, efficiency ' + d.eta * 100 + '%', o - 100, GY + 40, '#ffc247', '11px sans-serif'); txt('large piston \u00D8 ' + d.d2 + ' mm', o + 76, GY + 22, '#ffc247', '11px sans-serif'); arw(o - 111, GY - 200, o - 111, GY - 160 + sd, '#5ef0ff', s.v == null ? 'F = ?' : 'F = ' + s.E.toFixed(0) + ' N');
    return { x: o - 170, y: GY, pose: 'push', f: 1 }; },
  capstan(s, k) { const d = s.d, o = s.o, slip = s.ok2 ? 0 : Math.min(1, s.t / 2) * 110;
    x.fillStyle = '#4a4036'; x.fillRect(o - 90, GY - 4, 180, 4); x.fillStyle = '#7a8099'; x.fillRect(o - 22, GY - 130, 44, 130); x.strokeStyle = '#d9c28a'; x.lineWidth = 5; for (let i = 0; i < 3; i++) { x.beginPath(); x.ellipse(o, GY - 100 + i * 22, 24, 7, 0, 0, 7); x.stroke(); }
    x.lineWidth = 4; line(o + 24, GY - 78 + 0, o + 150 + slip, GY - 54); line(o - 24, GY - 56, o - 120, GY - 40); x.fillStyle = '#4a6b8a'; x.fillRect(o + 150 + slip, GY - 92, 130, 60); x.fillStyle = '#9ec3e8'; x.fillRect(o + 200 + slip, GY - 120, 40, 28); txt('SHIP', o + 215 + slip, GY - 100, '#fff', 'bold 11px sans-serif'); txt('water drag: Cd ' + d.cd + ', area ' + d.area + ' m\u00B2, current ' + d.vc + ' m/s', o + 90, GY - 150, '#ffc247', '11px sans-serif');
    txt(d.turns + ' turns, \u03BC = ' + d.mu, o, GY - 144, '#ffc247', 'bold 12px sans-serif'); txt(s.v == null ? 'holding force F = ?' : 'F = ' + s.E.toFixed(1) + ' N', o - 130, GY - 62, '#5ef0ff', 'bold 12px sans-serif'); if (!s.ok2 && s.v != null && s.t > .3) txt('SLIPPING!', o, GY - 160, '#ff7a45', 'bold 14px sans-serif');
    return { x: o - 150, y: GY, pose: 'push', f: 1 }; },
  winch(s, k) { const d = s.d, o = s.o, rise = k * 150, cy = GY - 60 - rise;
    x.fillStyle = '#3b4670'; x.fillRect(o - 60, 40, 120, 14); x.fillStyle = '#6c7aa8'; x.fillRect(o + 70, GY - 70, 70, 70); x.strokeStyle = '#c9d2ee'; x.lineWidth = 4; x.beginPath(); x.arc(o + 105, GY - 40, 20, 0, 7); x.stroke(); txt('MOTOR', o + 105, GY - 80, '#fff', 'bold 11px sans-serif');
    x.strokeStyle = '#ffe9a8'; x.lineWidth = 3; line(o, 54, o, cy); line(o + 8, 54, o + 105, GY - 60); x.fillStyle = '#8a6a4a'; x.fillRect(o - 36, cy, 72, 56); x.strokeStyle = '#4a3a24'; x.strokeRect(o - 36, cy, 72, 56); txt('CRATE ' + d.m + ' kg', o, cy + 32, '#fff', 'bold 11px sans-serif');
    x.strokeStyle = '#ffc247'; x.lineWidth = 2; line(o - 90, GY - 60, o - 90, GY - 210); txt('lift ' + d.h + ' m in ' + d.t + ' s, from rest', o - 128, GY - 140, '#ffc247', 'bold 11px sans-serif'); txt('steady acceleration', o - 128, GY - 156, '#ffc247', '11px sans-serif'); txt('motor efficiency ' + d.eta * 100 + '%', o - 128, GY - 124, '#ffc247', '11px sans-serif'); txt(s.v == null ? 'motor power P = ?' : 'P = ' + s.E.toFixed(0) + ' W', o + 105, GY + 20, '#5ef0ff', 'bold 12px sans-serif');
    return { x: o + 60, y: GY, pose: 'push', f: 1 }; }
};
Object.assign(SCENES, { machine: { trig: -280, after: 140, mar: 1.05,
  init(o, d, v, acc) { return Object.assign(base(o, d, v, acc), { E: v == null ? 0 : v, k: 0, ok2: true, tg: { x: o - 120, y: GY } }); },
  step(s, dt) { if (s.done || s.v == null) return; s.t += dt; const ok = s.E >= s.d.need * .999; s.ok2 = ok;
    if (ok) { s.k = Math.min(1, s.k + dt / 2.4); if (s.k >= 1) { s.hold = (s.hold || 0) + dt; if (s.hold > .7) { s.done = true; s.ok = true; } } } else { s.k = Math.min(.3 * s.E / s.d.need, s.k + dt / 5); if (s.t > 2.8) { s.done = true; s.ok = false; } } },
  draw(s) { return MS[s.d.skin](s, s.k); } } });

/* ---- "gauge" scenes: choose a design value; the world then tests it ---- */
const GS = {
  rail(s, k) { const d = s.d, o = s.o, gp = s.val * 3, dl = d.need * 3 * k, buck = dl > gp + .5, T = d.T0 + (d.T1 - d.T0) * k;
    x.fillStyle = '#4a3a2a'; for (let i = -270; i < 270; i += 26) x.fillRect(o + i, GY - 12, 12, 12);
    x.strokeStyle = '#c9d2ee'; x.lineWidth = 6; if (!buck) { const lx = o - gp / 2 + dl / 2, rx = o + gp / 2 - dl / 2; line(o - 270, GY - 18, lx, GY - 18); line(rx, GY - 18, o + 270, GY - 18); }
    else { x.beginPath(); x.moveTo(o - 270, GY - 18); x.lineTo(o - 80, GY - 18); x.quadraticCurveTo(o, GY - 90, o + 80, GY - 18); x.lineTo(o + 270, GY - 18); x.stroke(); txt('BUCKLED!', o, GY - 100, '#ff7a45', 'bold 14px sans-serif'); }
    x.fillStyle = '#fff'; x.fillRect(o + 150, GY - 190, 14, 110); x.fillStyle = '#ff4a3c'; x.fillRect(o + 150, GY - 80 - 110 * k, 14, 110 * k); txt(T.toFixed(0) + '\u00B0C', o + 157, GY - 198, '#fff', 'bold 11px sans-serif');
    txt('rails ' + d.L1 + ' m and ' + d.L2 + ' m, both fixed at the far ends', o - 120, GY - 60, '#ffc247', '12px sans-serif'); txt('steel \u03B1 = 12\u00D710\u207B\u2076 /\u00B0C, ' + d.T0 + '\u00B0C \u2192 ' + d.T1 + '\u00B0C', o - 120, GY - 44, '#ffc247', '12px sans-serif'); txt(s.v == null ? 'gap = ? mm' : 'gap ' + s.val.toFixed(1) + ' mm', o, GY + 22, '#5ef0ff', 'bold 13px sans-serif');
    return { x: o - 200, y: GY, pose: 'push', f: 1 }; },
  stretch(s, k) { const d = s.d, o = s.o, ext = d.need * 6, py = 170 + ext * k, sw = 170 + s.val * 6;
    x.fillStyle = '#3b4670'; x.fillRect(o - 70, 56, 140, 14); x.strokeStyle = '#c9d2ee'; x.lineWidth = 4; line(o, 70, o, py); x.fillStyle = '#8a93b8'; x.fillRect(o - 60, py, 120, 16); x.fillStyle = '#7d6a4a'; x.fillRect(o - 36, py - 44, 72, 44); txt(d.F / 1000 + ' kN', o, py - 18, '#fff', 'bold 12px sans-serif');
    const hit = s.v != null && k > .98 && Math.abs(s.val - d.need) <= d.need * .04; x.fillStyle = hit ? '#9be26b' : '#ff5a3c'; x.fillRect(o + 70, sw, 50, 10); txt('LIMIT SWITCH', o + 95, sw - 6, '#fff', '10px sans-serif');
    txt('steel ' + d.L + ' m \u00D8 ' + d.dia + ' mm (E = 200 GPa) + aluminium ' + d.L2 + ' m \u00D8 ' + d.dia2 + ' mm (E = 70 GPa)', o - 200, 100, '#ffc247', '11px sans-serif'); txt(s.v == null ? 'stretch \u0394L = ? mm' : 'switch at ' + s.val.toFixed(2) + ' mm', o - 130, 118, '#5ef0ff', 'bold 12px sans-serif'); if (s.v != null && k > .98) txt(hit ? 'ALIGNED' : 'MISSED', o, py + 40, hit ? '#9be26b' : '#ff7a45', 'bold 13px sans-serif');
    return { x: o - 150, y: GY, pose: 'push', f: 1 }; },
  circuit(s, k) { const d = s.d, o = s.o, I = d.V / ((s.v == null ? 0 : s.val) + d.Rm), blown = s.v != null && I > d.fuse * 1.0005 && k > .35, x0 = o - 130, x1 = o + 130, y0 = GY - 250, y1 = GY - 110;
    x.strokeStyle = '#c9d2ee'; x.lineWidth = 4; x.beginPath(); x.rect(x0, y0, x1 - x0, y1 - y0); x.stroke(); x.fillStyle = '#0a0f24'; x.fillRect(x0 - 16, (y0 + y1) / 2 - 24, 32, 48); x.fillStyle = '#ffc247'; x.fillRect(x0 - 10, (y0 + y1) / 2 - 20, 20, 40); txt(d.V + ' V', x0 - 40, (y0 + y1) / 2 + 4, '#fff', 'bold 12px sans-serif');
    x.fillStyle = '#7d6a4a'; x.fillRect(o - 30, y0 - 10, 60, 20); txt(s.v == null ? 'R = ?' : s.val.toFixed(1) + ' \u03A9', o, y0 - 18, '#5ef0ff', 'bold 12px sans-serif'); x.fillStyle = '#3a7bff'; x.beginPath(); x.arc(x1, (y0 + y1) / 2, 22, 0, 7); x.fill(); txt('M\u2016M\u2016M', x1, (y0 + y1) / 2 + 4, '#fff', 'bold 10px sans-serif'); txt('3 motors in parallel: ' + d.mot.join(' \u03A9, ') + ' \u03A9', x1 - 60, y1 + 58, '#ffc247', '11px sans-serif');
    x.fillStyle = blown ? '#ff4a3c' : '#9be26b'; x.fillRect(o - 22, y1 - 8, 44, 16); txt('FUSE ' + d.fuse + ' A', o, y1 + 22, '#fff', '11px sans-serif'); if (blown) { glow(o, y1, 60, 'rgba(255,160,60,.9)'); txt('FUSE BLOWN!', o, y1 + 40, '#ff7a45', 'bold 13px sans-serif'); }
    if (s.v != null && !blown) for (let i = 0; i < 14; i++) { const u = ((i / 14) + s.t * I * .06) % 1, per = 2 * ((x1 - x0) + (y1 - y0)); let dd = u * per, px, py; if (dd < x1 - x0) { px = x0 + dd; py = y0; } else if ((dd -= x1 - x0) < y1 - y0) { px = x1; py = y0 + dd; } else if ((dd -= y1 - y0) < x1 - x0) { px = x1 - dd; py = y1; } else { dd -= x1 - x0; px = x0; py = y1 - dd; } x.fillStyle = '#ffe27a'; x.beginPath(); x.arc(px, py, 3, 0, 7); x.fill(); }
    txt(s.v == null ? 'current I = ?' : 'I = ' + (blown ? 0 : I).toFixed(2) + ' A', o, (y0 + y1) / 2, '#5ef0ff', 'bold 13px sans-serif'); return { x: o - 190, y: GY, pose: 'push', f: 1 }; },
  dam(s, k) { const d = s.d, o = s.o, hp = d.h * 40, open = s.good === false ? k * 46 : 0, gx = o - 30;
    x.fillStyle = 'rgba(70,150,230,.6)'; x.fillRect(o - 250, GY - hp, 220, hp); x.fillStyle = '#4a5578'; x.fillRect(gx - 8, GY - hp - 30, 8, hp + 30); x.fillRect(gx + 26 + 46, GY - hp - 30, 30, hp + 30);
    x.fillStyle = '#8a93b8'; x.fillRect(gx + open, GY - hp, 16, hp); x.strokeStyle = '#4a5578'; x.lineWidth = 2; x.strokeRect(gx + open, GY - hp, 16, hp); if (open > 6) { x.fillStyle = 'rgba(70,150,230,.7)'; x.fillRect(gx + 16 + open, GY - 40, 140 * k, 40); txt('FLOOD!', gx + 90, GY - 56, '#ff7a45', 'bold 14px sans-serif'); }
    for (let i = 1; i <= 5; i++) { const dep = hp * i / 5; arw(gx - 4 - dep * .9, GY - hp + dep, gx - 4, GY - hp + dep, '#ffc247', ''); } txt('p = \u03C1 g h', gx - 90, GY - hp - 8, '#ffc247', 'bold 12px sans-serif');
    x.strokeStyle = '#c9d2ee'; x.lineWidth = 8; line(gx + 16 + open, GY - hp + 12, gx + 80, GY - hp + 12); x.fillStyle = '#6c7aa8'; x.fillRect(gx + 80, GY - hp - 4, 50, hp + 4); x.fillStyle = '#ffc247'; x.beginPath(); x.arc(gx + 8, GY - 4, 7, 0, 7); x.fill(); txt('hinge', gx + 8, GY + 14, '#ffc247', '10px sans-serif'); txt(s.v == null ? 'strut at the top = ? kN' : 'strut ' + s.val.toFixed(0) + ' kN', gx + 105, GY - hp - 12, '#5ef0ff', 'bold 12px sans-serif');
    x.strokeStyle = '#ffc247'; x.lineWidth = 2; line(o - 262, GY - hp, o - 262, GY); line(o - 270, GY - hp, o - 254, GY - hp); txt('depth ' + d.h + ' m', o - 296, GY - hp / 2, '#ffc247', 'bold 12px sans-serif'); txt('gate hinged at the bottom, width ' + d.w + ' m (into the screen), water 1000 kg/m\u00B3', o - 150, GY + 24, '#ffc247', '11px sans-serif');
    return { x: o + 190, y: GY, pose: 'push', f: -1 }; },
  plank(s, k) { const d = s.d, o = s.o, gpx = d.need * 8, lx = o - 120, rx = lx + gpx, top = GY - 100, pl = s.val * 8, fall = s.good === false && k > .4;
    x.fillStyle = '#4a4036'; x.fillRect(lx - 150, top, 150, GY - top); x.fillRect(rx, top, 170, GY - top); x.fillStyle = '#6a5a46'; x.fillRect(lx - 150, top, 150, 7); x.fillRect(rx, top, 170, 7);
    if (s.v != null) { x.save(); if (fall) { x.translate(lx, top); x.rotate(Math.min(1.2, (k - .4) * 3)); x.translate(-lx, -top); } x.fillStyle = '#c28a4a'; x.fillRect(lx, top - 8, pl, 8); x.strokeStyle = '#5a3a1a'; x.strokeRect(lx, top - 8, pl, 8); x.restore(); }
    x.fillStyle = '#ff5a3c'; x.fillRect(rx + 30, top - 40, 4, 40); x.fillRect(rx + 34, top - 40, 22, 14); txt('MARKER P', rx + 40, top - 46, '#fff', 'bold 10px sans-serif'); txt(s.v == null ? 'plank length = ?' : 'plank ' + s.val.toFixed(1) + ' m', o, GY + 22, '#5ef0ff', 'bold 13px sans-serif');
    const cx = o - 330, cy = GY - 330, cw = 280, ch = 150, gx0 = cx + 16, base = cy + 132, sc = 3.2, X2 = gx0 + d.d12 * sc, XF = X2 + d.need * sc, hF = d.need * Math.tan(rad(d.be)) * sc;
    x.fillStyle = 'rgba(8,12,34,.9)'; x.fillRect(cx, cy, cw, ch); x.strokeStyle = '#5ef0ff'; x.lineWidth = 1.5; x.strokeRect(cx, cy, cw, ch); txt('SURVEY (side view)', cx + 70, cy + 12, '#5ef0ff', 'bold 10px sans-serif');
    x.strokeStyle = '#9fb2cc'; x.lineWidth = 2; line(gx0 - 8, base, XF + 14, base); x.strokeStyle = '#ff5a3c'; x.lineWidth = 3; line(XF, base, XF, base - hF); x.fillStyle = '#ff5a3c'; x.fillRect(XF, base - hF, 16, 9);
    x.strokeStyle = '#ffc247'; x.lineWidth = 1.5; line(gx0, base, XF, base - hF); line(X2, base, XF, base - hF); x.fillStyle = '#fff'; x.beginPath(); x.arc(gx0, base, 3, 0, 7); x.arc(X2, base, 3, 0, 7); x.fill();
    txt('P1', gx0, base + 12, '#fff', 'bold 10px sans-serif'); txt('P2', X2, base + 12, '#fff', 'bold 10px sans-serif'); txt(d.al + '\u00B0', gx0 + 36, base - 5, '#9be26b', '10px sans-serif'); txt(d.be + '\u00B0', X2 + 28, base - 5, '#9be26b', '10px sans-serif'); txt('P1P2 = ' + d.d12 + ' m', (gx0 + X2) / 2, base + 24, '#ffc247', '10px sans-serif');
    txt('flag height unknown. gap from P2 = ?', cx + 140, cy + 28, '#fff', '9px sans-serif'); txt('angles of elevation to the flag', cx + 140, cy + 40, '#fff', '9px sans-serif');
    return { x: lx - 60, y: top, pose: 'push', f: 1 }; },
  raft(s, k) { const d = s.d, o = s.o, wy = GY - 30, draught = s.v == null ? ((d.mr + (d.mi || 0)) / (1000 * d.A)) : (d.mr + (d.mi || 0) + s.val) / (1000 * d.A), sink = draught > d.th - (d.fb || 0), dp = Math.min(draught * 120, 60) * k + (sink ? 70 * k : 0), top = wy + dp - 36;
    x.fillStyle = '#6a5a4a'; x.fillRect(o - 330, wy - 30, 120, GY - wy + 30); x.fillStyle = '#b5894a'; x.fillRect(o - 90, top, 240, 36); x.strokeStyle = '#6a4a22'; x.lineWidth = 3; x.strokeRect(o - 90, top, 240, 36);
    if (s.v != null) for (let i = 0; i < Math.min(5, Math.ceil(s.val / 300)); i++) { x.fillStyle = '#8a6a4a'; x.fillRect(o - 70 + i * 40, top - 38, 34, 38); x.strokeStyle = '#4a3a24'; x.lineWidth = 2; x.strokeRect(o - 70 + i * 40, top - 38, 34, 38); }
    x.fillStyle = 'rgba(70,150,230,.62)'; x.fillRect(o - 210, wy, 520, 80); x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 2; for (let i = 0; i < 6; i++) line(o - 190 + i * 90, wy + 6 + (i % 2) * 6, o - 150 + i * 90, wy + 6 + (i % 2) * 6);
    txt('raft ' + d.l + ' m \u00D7 ' + d.b + ' m \u00D7 ' + d.th + ' m, ' + d.mr + ' kg', o + 30, wy + 60, '#fff', 'bold 11px sans-serif'); txt('fresh water 1000 kg/m\u00B3' + (d.mi ? ', Incog ' + d.mi + ' kg aboard, keep ' + d.fb * 100 + ' cm freeboard' : ''), o + 30, wy + 76, '#fff', '10px sans-serif');
    txt(s.v == null ? 'largest load = ? kg' : 'load ' + s.val.toFixed(0) + ' kg', o + 30, top - 60, '#5ef0ff', 'bold 13px sans-serif'); if (sink && k > .5) txt('SWAMPED!', o + 30, top - 78, '#ff7a45', 'bold 14px sans-serif');
    return { x: o - 240, y: wy - 30, pose: 'push', f: 1 }; }
};
Object.assign(SCENES, { gauge: { trig: -280, after: 140, mar: 1,
  init(o, d, v, acc) { return Object.assign(base(o, d, v, acc), { val: v == null ? 0 : v, k: 0, good: undefined, tg: { x: o - 200, y: GY } }); },
  step(s, dt) { if (s.done || s.v == null) return; s.t += dt; s.k = Math.min(1, s.t / 2.4); const n = s.d.need, m = s.d.mode, e = m === 'le' ? s.val <= n * 1.0005 : m === 'eq' ? Math.abs(s.val - n) <= n * .04 : s.val >= n * .9995; s.good = e; if (s.t > 3.4) { s.done = true; s.ok = e; } },
  draw(s) { return GS[s.d.skin](s, s.k); } } });

