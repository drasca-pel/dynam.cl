/* Level environments: layered parallax backgrounds, themed ground, foreground haze and ambient particles. */
const hs = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const tl = (cam, sp, T, fn) => { const o = cam * sp, k0 = Math.floor(o / T); for (let k = k0 - 1; k <= k0 + Math.ceil(W / T) + 1; k++) fn(k * T - o, k); };
const skyG = (a, b) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, W, H); };
const glow = (cx, cy, r, c) => { const g = x.createRadialGradient(cx, cy, 2, cx, cy, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); };
const groundG = (cam, a, b, edge) => {
  const g = x.createLinearGradient(0, GY - 80, 0, H); g.addColorStop(0, a); g.addColorStop(1, b);
  const path = () => { x.beginPath(); x.moveTo(cam - 8, H); for (let wx = cam - 8; wx <= cam + W + 8; wx += 6) x.lineTo(wx, gg(wx)); x.lineTo(cam + W + 8, H); x.closePath(); };
  path(); x.fillStyle = g; x.fill();
  if (imgOk('tex_' + L.env)) { const pt = x.createPattern(IMG['tex_' + L.env], 'repeat'); if (pt) { path(); x.globalAlpha = .65; x.fillStyle = pt; x.fill(); x.globalAlpha = 1; } }
  x.strokeStyle = edge; x.lineWidth = 4; x.beginPath(); for (let wx = cam - 8; wx <= cam + W + 8; wx += 6) wx === cam - 8 ? x.moveTo(wx, gg(wx)) : x.lineTo(wx, gg(wx)); x.stroke();
};
const poly = (pts, c) => { x.fillStyle = c; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill(); };
const wxs = (cam, step, fn) => { for (let wx = Math.floor(cam / step) * step, i = Math.floor(cam / step); wx < cam + W + step; wx += step, i++) fn(wx, i); };
const dots = (n, fn) => { for (let i = 0; i < n; i++) fn(i, hs(i), hs(i + 50), hs(i + 99)); };

const ENVS = {
  station: { title: 'THE FLOOD STATION',
    bg(cam, t) {
      skyG('#06121c', '#143642');
      tl(cam, .15, 200, (sx, k) => { x.fillStyle = k % 2 ? '#102a35' : '#123140'; x.fillRect(sx, 30, 200, GY - 30); x.fillStyle = '#0b1c25'; x.fillRect(sx, 30, 4, GY - 30); x.fillRect(sx, GY - 150, 200, 5);
        if (k % 3 === 0) { x.fillStyle = '#0b1c25'; x.beginPath(); x.arc(sx + 100, GY - 210, 36, 0, 7); x.fill(); glow(sx + 100, GY - 210, 60, 'rgba(60,140,255,.35)'); x.fillStyle = 'rgba(70,150,255,.55)'; x.beginPath(); x.arc(sx + 100, GY - 210, 27, 0, 7); x.fill(); } });
      tl(cam, .35, 320, (sx, k) => { const g = x.createLinearGradient(0, 70, 0, 92); g.addColorStop(0, '#6b7a8c'); g.addColorStop(.5, '#9fb0c2'); g.addColorStop(1, '#4b596a'); x.fillStyle = g; x.fillRect(sx, 70, 320, 22); x.fillStyle = '#3d4958'; x.fillRect(sx + 156, 66, 8, 30);
        x.fillStyle = '#5b6a7c'; x.fillRect(sx + 60, 92, 14, GY - 100); x.strokeStyle = '#d4553a'; x.lineWidth = 4; x.beginPath(); x.arc(sx + 67, GY - 130, 14, 0, 7); x.stroke(); line(sx + 53, GY - 130, sx + 81, GY - 130); line(sx + 67, GY - 144, sx + 67, GY - 116); });
      tl(cam, .55, 260, (sx, k) => { x.strokeStyle = '#2a3a48'; x.lineWidth = 2; line(sx + 80, 0, sx + 80, 34); x.fillStyle = '#ffd98a'; x.beginPath(); x.arc(sx + 80, 40, 7, 0, 7); x.fill(); glow(sx + 80, 40, 80, 'rgba(255,220,140,.3)'); });
      x.fillStyle = '#050d14'; x.fillRect(0, 0, W, 24);
    },
    ground(cam) { groundG(cam, '#22343f', '#0a141b', '#9fb2c0'); x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 2; wxs(cam, 80, wx => line(wx, GY + 4, wx - 20, H));
      wxs(cam, 200, (wx, i) => { x.fillStyle = 'rgba(70,150,255,.3)'; x.beginPath(); x.ellipse(wx + hs(i) * 120, GY + 14, 36, 5, 0, 0, 7); x.fill(); }); },
    fg(cam, t) { const g = x.createLinearGradient(0, GY - 50, 0, GY); g.addColorStop(0, 'rgba(120,170,200,0)'); g.addColorStop(1, 'rgba(120,170,200,.14)'); x.fillStyle = g; x.fillRect(cam, GY - 50, W, 50); },
    amb(t) { dots(14, (i, a, b) => { const sx = a * W, sy = (t * 170 + b * H) % H; x.strokeStyle = 'rgba(140,200,255,.45)'; x.lineWidth = 2; line(sx, sy, sx, sy + 9); }); } },
  mountain: { title: 'THE MOUNTAIN PASS',
    bg(cam, t) {
      skyG('#1d2a5c', '#f2a76b'); glow(560, GY - 40, 280, 'rgba(255,200,120,.6)'); dots(30, (i, a, b) => { x.fillStyle = 'rgba(255,255,255,' + (.2 + .4 * hs(i + t * .5 | 0)) + ')'; x.fillRect(a * W, b * 140, 2, 2); });
      tl(cam, .08, 420, (sx, k) => { poly([[sx, GY], [sx + 100, GY - 180 - hs(k) * 60], [sx + 210, GY - 90], [sx + 320, GY - 220 - hs(k + 3) * 50], [sx + 420, GY]], '#4a4f8a'); poly([[sx + 100, GY - 180 - hs(k) * 60], [sx + 84, GY - 148 - hs(k) * 60], [sx + 118, GY - 150 - hs(k) * 60]], 'rgba(255,255,255,.7)'); });
      tl(cam, .22, 360, (sx, k) => poly([[sx, GY], [sx + 90, GY - 120 - hs(k + 9) * 50], [sx + 190, GY - 60], [sx + 280, GY - 140 - hs(k + 5) * 40], [sx + 360, GY]], '#323868'));
      for (let i = 0; i < 4; i++) { const cx = ((i * 260 - cam * .12 - t * 8) % 1100 + 1100) % 1100 - 150; x.fillStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.ellipse(cx, 70 + i * 24, 80, 16, 0, 0, 7); x.ellipse(cx + 44, 62 + i * 24, 46, 14, 0, 0, 7); x.fill(); }
      tl(cam, .5, 90, (sx, k) => { const h = 70 + hs(k) * 50; x.fillStyle = '#4b2f1a'; x.fillRect(sx + 40, GY - 16, 8, 16); for (let j = 0; j < 3; j++) poly([[sx + 44, GY - h + j * 22], [sx + 44 - 26 + j * 4, GY - 16 - (2 - j) * 4 - (h - 70) * 0 - 14 + 0], [sx + 44 + 26 - j * 4, GY - 16 - (2 - j) * 4 - 14]], j % 2 ? '#14381f' : '#0f2d1a'); });
    },
    ground(cam) { groundG(cam, '#355a3a', '#12210f', '#8bd07a'); x.strokeStyle = '#8bd07a'; x.lineWidth = 2; wxs(cam, 12, (wx, i) => line(wx, GY, wx + 2, GY - 4 - hs(i) * 7));
      wxs(cam, 150, (wx, i) => { x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(wx + hs(i + 4) * 90, GY + 2, 22, 4, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(wx + 60, GY + 26 + hs(i) * 30, 10, 5, 0, 0, 7); x.fill(); }); },
    fg(cam, t) { const g = x.createLinearGradient(0, GY - 70, 0, GY); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.1)'); x.fillStyle = g; x.fillRect(cam, GY - 70, W, 70); },
    amb(t) { dots(45, (i, a, b, c) => { x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect((a * W + Math.sin(t + i) * 22 + W) % W, (t * (24 + c * 30) + b * H) % H, 2 + c * 2, 2 + c * 2); }); } },
  site: { title: 'THE CONSTRUCTION SITE',
    bg(cam, t) {
      skyG('#2a2f3d', '#d08a55'); glow(600, GY - 60, 290, 'rgba(255,170,90,.55)');
      tl(cam, .1, 64, (sx, k) => { const h = 70 + hs(k) * 130; x.fillStyle = '#1c2030'; x.fillRect(sx, GY - h, 48, h); for (let r = 0; r < h / 16 - 1; r++) for (let c = 0; c < 3; c++) if (hs(k * 13 + r * 3 + c) > .62) { x.fillStyle = '#ffcf7a'; x.fillRect(sx + 6 + c * 14, GY - h + 8 + r * 16, 8, 8); } });
      tl(cam, .3, 520, (sx, k) => { x.strokeStyle = '#e0a630'; x.lineWidth = 3; for (let y = GY - 320; y < GY; y += 20) { line(sx + 100, y, sx + 124, y); line(sx + 100, y, sx + 124, y + 20); } line(sx + 100, GY - 320, sx + 100, GY); line(sx + 124, GY - 320, sx + 124, GY);
        line(sx + 10, GY - 320, sx + 300, GY - 320); line(sx + 112, GY - 350, sx + 10, GY - 320); line(sx + 112, GY - 350, sx + 300, GY - 320); x.fillStyle = '#555'; x.fillRect(sx + 100, GY - 332, 30, 14); x.fillRect(sx + 6, GY - 316, 24, 18);
        const sw = Math.sin(t * .9 + k) * 8; x.strokeStyle = '#999'; x.lineWidth = 2; line(sx + 240, GY - 320, sx + 240 + sw, GY - 220); x.fillStyle = '#e0a630'; x.fillRect(sx + 232 + sw, GY - 222, 16, 10); });
      tl(cam, .55, 180, (sx, k) => { x.strokeStyle = '#3a3f4b'; x.lineWidth = 3; line(sx, GY - 210, sx, GY); line(sx + 90, GY - 210, sx + 90, GY); for (let y = GY - 210; y < GY; y += 52) { line(sx, y, sx + 90, y); line(sx, y, sx + 90, y + 52); } x.fillStyle = '#6a5a3a'; x.fillRect(sx - 4, GY - 212, 98, 5); });
    },
    ground(cam) { groundG(cam, '#3b3d44', '#17181c', '#e8b923'); wxs(cam, 24, (wx, i) => { x.fillStyle = i % 2 ? '#e8b923' : '#17181c'; x.fillRect(wx, GY, 12, 7); });
      wxs(cam, 60, (wx, i) => { x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(wx + hs(i) * 40, GY + 16 + hs(i + 3) * 60, 18, 3); x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(wx + 20, GY + 30 + hs(i) * 40, 6, 3, 0, 0, 7); x.fill(); }); },
    fg(cam, t) { const g = x.createLinearGradient(0, GY - 40, 0, GY); g.addColorStop(0, 'rgba(210,160,110,0)'); g.addColorStop(1, 'rgba(210,160,110,.12)'); x.fillStyle = g; x.fillRect(cam, GY - 40, W, 40); },
    amb(t) { dots(30, (i, a, b, c) => { x.fillStyle = 'rgba(230,200,150,.35)'; x.fillRect((a * W + t * (10 + c * 25)) % W, (b * H * .8 + Math.sin(t + i) * 8), 2, 2); }); } },
  cavern: { title: 'THE CRYSTAL CAVERN',
    bg(cam, t) {
      skyG('#0b0718', '#2a1747'); tl(cam, .2, 140, (sx, k) => poly([[sx, 0], [sx + 76, 0], [sx + 38, 50 + hs(k) * 110]], '#1a1230')); tl(cam, .45, 190, (sx, k) => poly([[sx, 0], [sx + 100, 0], [sx + 50, 70 + hs(k + 5) * 130]], '#120c24'));
      tl(cam, .35, 260, (sx, k) => { const cx = sx + hs(k) * 180; glow(cx, GY - 50, 80, 'rgba(122,92,255,.38)'); for (let j = 0; j < 3; j++) poly([[cx + j * 16 - 20, GY], [cx + j * 16 - 12, GY - 70 - hs(k + j) * 60], [cx + j * 16 - 2, GY]], j % 2 ? '#8e7bff' : '#6a4fe0'); });
      tl(cam, .6, 300, (sx, k) => { const cx = sx + 150; glow(cx, GY - 24, 50, 'rgba(60,220,200,.3)'); poly([[cx - 10, GY], [cx, GY - 46], [cx + 10, GY]], '#3fe0d0'); });
    },
    ground(cam) { groundG(cam, '#2a2040', '#0b0818', '#6b55c4'); wxs(cam, 70, (wx, i) => { x.fillStyle = 'rgba(150,120,255,.5)'; x.fillRect(wx + hs(i) * 50, GY + 14 + hs(i + 2) * 70, 3, 3); x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(wx + 30, GY + 24 + hs(i) * 40, 12, 4, 0, 0, 7); x.fill(); }); },
    fg(cam, t) { },
    amb(t) { dots(34, (i, a, b, c) => { x.fillStyle = 'rgba(' + (c > .5 ? '120,230,255' : '190,150,255') + ',' + (.25 + .35 * Math.abs(Math.sin(t * 1.4 + i))) + ')'; x.beginPath(); x.arc((a * W + Math.sin(t * .6 + i) * 30 + W) % W, (b * H - t * (6 + c * 10) + H * 3) % H, 2, 0, 7); x.fill(); });
      const g = x.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .9); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,10,.5)'); x.fillStyle = g; x.fillRect(0, 0, W, H); } },
  canyon: { title: 'THE RED CANYON',
    bg(cam, t) {
      skyG('#5a2a4a', '#ffb35a'); glow(560, GY - 70, 300, 'rgba(255,200,110,.6)'); x.fillStyle = '#ffe2a0'; x.beginPath(); x.arc(560, GY - 80, 46, 0, 7); x.fill();
      tl(cam, .1, 500, (sx, k) => { poly([[sx + 30, GY], [sx + 70, GY - 130 - hs(k) * 60], [sx + 250, GY - 130 - hs(k) * 60], [sx + 300, GY]], '#9a4640'); x.fillStyle = 'rgba(255,200,150,.12)'; for (let j = 1; j < 4; j++) x.fillRect(sx + 56, GY - 130 - hs(k) * 60 + j * 28, 210, 4); });
      tl(cam, .26, 400, (sx, k) => poly([[sx + 40, GY], [sx + 80, GY - 90 - hs(k + 4) * 50], [sx + 200, GY - 90 - hs(k + 4) * 50], [sx + 250, GY]], '#722f33'));
      tl(cam, .5, 280, (sx, k) => { poly([[sx + 100, GY], [sx + 112, GY - 100 - hs(k) * 40], [sx + 150, GY - 100 - hs(k) * 40], [sx + 168, GY]], '#4a1f26'); const cx = sx + 220; x.fillStyle = '#22402a'; x.fillRect(cx, GY - 56, 9, 56); x.fillRect(cx - 14, GY - 38, 8, 22); x.fillRect(cx - 14, GY - 38, 22, 7); x.fillRect(cx + 15, GY - 44, 8, 22); x.fillRect(cx + 6, GY - 44, 17, 7); });
    },
    ground(cam) { groundG(cam, '#b5733f', '#4a2a1a', '#e8b06a'); x.strokeStyle = 'rgba(255,220,170,.18)'; x.lineWidth = 2; wxs(cam, 60, (wx, i) => { x.beginPath(); x.moveTo(wx, GY + 12 + hs(i) * 50); x.quadraticCurveTo(wx + 30, GY + 6 + hs(i) * 50, wx + 60, GY + 12 + hs(i) * 50); x.stroke(); }); },
    fg(cam, t) { const g = x.createLinearGradient(0, GY - 50, 0, GY); g.addColorStop(0, 'rgba(255,190,120,0)'); g.addColorStop(1, 'rgba(255,190,120,.14)'); x.fillStyle = g; x.fillRect(cam, GY - 50, W, 50); },
    amb(t) { dots(18, (i, a, b, c) => { x.strokeStyle = 'rgba(255,225,180,.16)'; x.lineWidth = 2; const sx = ((a * W + t * (160 + c * 140)) % (W + 120)) - 60; line(sx, b * H * .9, sx + 40, b * H * .9); }); } },
  volcano: { title: 'THE VOLCANO RIDGE',
    bg(cam, t) {
      skyG('#14060a', '#7a1d12'); glow(460, GY - 240, 320, 'rgba(255,90,30,.5)');
      tl(cam, .08, 900, (sx, k) => { poly([[sx, GY], [sx + 340, GY - 250], [sx + 400, GY - 262], [sx + 520, GY - 250], [sx + 880, GY]], '#1c0a0d'); glow(sx + 460, GY - 255, 70, 'rgba(255,120,40,.7)'); x.fillStyle = 'rgba(40,20,22,.7)'; for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(sx + 460 + Math.sin(t * .4 + j) * 16, GY - 290 - j * 30, 26 + j * 12, 0, 7); x.fill(); } x.strokeStyle = '#ff7a2a'; x.lineWidth = 3; line(sx + 440, GY - 252, sx + 400, GY - 150); line(sx + 470, GY - 252, sx + 520, GY - 120); });
      tl(cam, .3, 260, (sx, k) => poly([[sx, GY], [sx + 40, GY - 90 - hs(k) * 70], [sx + 70, GY - 50], [sx + 110, GY - 120 - hs(k + 2) * 40], [sx + 170, GY]], '#1a0b0e'));
      tl(cam, .5, 200, (sx, k) => { x.fillStyle = 'rgba(255,100,30,' + (.55 + .25 * Math.sin(t * 2 + k)) + ')'; x.beginPath(); x.moveTo(sx, GY - 6); for (let i = 0; i <= 200; i += 20) x.lineTo(sx + i, GY - 8 + Math.sin(t * 2 + i * .1 + k) * 3); x.lineTo(sx + 200, GY); x.lineTo(sx, GY); x.fill(); });
    },
    ground(cam) { groundG(cam, '#1e1416', '#08050a', '#ff6a2a'); x.strokeStyle = 'rgba(255,110,40,.7)'; x.lineWidth = 2; wxs(cam, 90, (wx, i) => { x.beginPath(); x.moveTo(wx, GY + 8); x.lineTo(wx + 16, GY + 24 + hs(i) * 14); x.lineTo(wx + 8, GY + 46 + hs(i + 1) * 20); x.lineTo(wx + 30, GY + 70 + hs(i + 2) * 20); x.stroke(); }); },
    fg(cam, t) { const g = x.createLinearGradient(0, GY - 50, 0, GY); g.addColorStop(0, 'rgba(255,90,30,0)'); g.addColorStop(1, 'rgba(255,90,30,.18)'); x.fillStyle = g; x.fillRect(cam, GY - 50, W, 50); },
    amb(t) { dots(40, (i, a, b, c) => { const warm = c > .35; x.fillStyle = warm ? 'rgba(255,' + (120 + c * 100 | 0) + ',40,.8)' : 'rgba(170,160,160,.35)'; x.fillRect((a * W + Math.sin(t + i) * 18 + W) % W, warm ? H - ((t * (30 + c * 50) + b * H) % H) : (t * 20 + b * H) % H, 2, 2); }); } }
};

Object.assign(ENVS.station, { water: ['#0e4a5c', '#0a2a38'], bridge: { deck: '#6b7a8c', beam: '#3d4958', rail: '#c7d3de', pier: '#4b596a' }, props: [3, 6, 4, 5] });
Object.assign(ENVS.mountain, { water: ['#6bbcf0', '#2a6aa0'], bridge: { deck: '#9a6a3a', beam: '#5a3a1a', rail: '#d9b27a', pier: '#6a6e7a' }, props: [0, 0, 4, 5, 0] });
Object.assign(ENVS.site, { water: ['#8a6a44', '#4a3622'], bridge: { deck: '#d9a82e', beam: '#2a2f3a', rail: '#e8b923', pier: '#555a66' }, props: [6, 5, 3, 4] });
Object.assign(ENVS.cavern, { water: ['#5a4cff', '#1a1470'], bridge: { deck: '#6a5aa8', beam: '#2a2050', rail: '#9fe6ff', pier: '#3a2f6a' }, props: [2, 7, 2, 4] });
Object.assign(ENVS.canyon, { water: ['#b86a3a', '#6a3220'], bridge: { deck: '#b07a40', beam: '#6a4420', rail: '#e8c890', pier: '#7a3a30' }, props: [1, 4, 1, 5] });
Object.assign(ENVS.volcano, { lava: true, water: ['#ff9a2a', '#b02a08'], bridge: { deck: '#2a2630', beam: '#16121a', rail: '#ff7a2a', pier: '#26202a' }, props: [4, 7, 4, 5] });

function river(a, t, E) {
  const xl = a + .12 * CW, xr = a + .88 * CW, W2 = xr - xl, w = E.water, b = E.bridge, dy = u => GY - 26 * Math.sin(Math.PI * u);
  const g = x.createLinearGradient(0, GY + 8, 0, GY + 84); g.addColorStop(0, w[0]); g.addColorStop(1, w[1]); x.fillStyle = g; x.fillRect(xl - 6, GY + 16, W2 + 12, 70);
  if (E.lava) glow((xl + xr) / 2, GY + 24, 200, 'rgba(255,110,30,.5)');
  x.strokeStyle = E.lava ? 'rgba(255,230,140,.75)' : 'rgba(255,255,255,.4)'; x.lineWidth = 2;
  for (let r = 0; r < 4; r++) { x.beginPath(); for (let i = 0; i <= W2; i += 8) { const yy = GY + 22 + r * 14 + Math.sin(t * 2 + i * .05 + r) * 3; i ? x.lineTo(xl + i, yy) : x.moveTo(xl, yy); } x.stroke(); }
  x.fillStyle = b.pier; x.fillRect(xl - 16, GY - 4, 24, 90); x.fillRect(xr - 8, GY - 4, 24, 90);
  x.strokeStyle = b.beam; x.lineWidth = 6; for (let k = 1; k <= 5; k++) { const u = .12 + k * .76 / 6, bx = a + u * CW; line(bx, dy(u) + 8, (xl + xr) / 2 + (bx - (xl + xr) / 2) * .3, GY + 34); }
  x.beginPath(); for (let u = 0; u <= 1.001; u += .02) x.lineTo(a + u * CW, dy(u)); for (let u = 1; u >= -.001; u -= .02) x.lineTo(a + u * CW, dy(u) + 14); x.closePath(); x.fillStyle = b.deck; x.fill();
  x.strokeStyle = b.beam; x.lineWidth = 2; for (let u = 0; u < 1; u += .03) { const px = a + u * CW; line(px, dy(u), px, dy(u) + 14); }
  x.strokeStyle = b.rail; x.lineWidth = 3; x.beginPath(); for (let u = 0; u <= 1.001; u += .02) { const px = a + u * CW, py = dy(u) - 34; u === 0 ? x.moveTo(px, py) : x.lineTo(px, py); } x.stroke();
  for (let u = 0; u <= 1.001; u += .05) { const px = a + u * CW; line(px, dy(u), px, dy(u) - 34); }
}
function worldDeco(cam, t) {
  const E = ENVS[L.env];
  for (let j = 0; j < L.quests.length; j++) { const a = ORG(j) + 620; if (a > cam + W + 40 || a + CW < cam - 40) continue; if ((li * 2 + j) % 3 === 1) river(a, t, E); }
  if (!imgOk('props')) return; const list = E.props;
  for (let wx = Math.floor((cam - 120) / 130) * 130, i = Math.floor((cam - 120) / 130); wx < cam + W + 120; wx += 130, i++) {
    const px = wx + hs(i) * 90; if (hs(i + 31) < .3) continue; let bad = false; const c = corr(px);
    for (let j = -1; j < L.quests.length; j++) if (px > ORG(j) - 420 + (j < 0 ? 520 : 0) && px < ORG(j) + 520 + (j < 0 ? 0 : 60)) bad = true;
    if (bad || (c && c[2] === 1)) continue;
    const k = list[(hs(i + 7) * list.length) | 0]; x.drawImage(IMG.props, k * 96, 0, 96, 128, px - 38, gg(px) - 98, 77, 102);
  }
}
