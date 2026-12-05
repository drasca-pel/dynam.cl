"""Generates Dynamora's sprite sheets (run: python3 tools/make_sprites.py).
Replace any PNG in assets/ with hand-painted art of the same layout and the game uses it automatically.
  incog.png : 8 columns x 2 rows of 64x80 frames (feet at y=76):
     0-1 idle | 2-7 run | 8 jump | 9 fall | 10 hang | 11-12 climb | 13-14 push | 15 spare
  props.png : 8 cells of 96x128: pine, cactus, crystal, lamp, boulder, sign, barrel, stalagmite
  tex_<env>.png : 128x128 seamless ground textures (station, mountain, site, cavern, canyon, volcano)"""
import math, random
from PIL import Image, ImageDraw, ImageFilter, ImageOps, ImageChops
random.seed(11); S = 4
def lerp(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))
def vgrad(w, h, c1, c2):
    im = Image.new('RGB', (w, h)); d = ImageDraw.Draw(im)
    for y in range(h): d.line([(0, y), (w, y)], fill=lerp(c1, c2, y / max(1, h - 1)))
    return im
def shape(im, fn, c1, c2, ow=2, outline=(10, 16, 48), hi=True):
    w, h = im.size; m = Image.new('L', (w, h), 0); fn(ImageDraw.Draw(m))
    o = m.filter(ImageFilter.MaxFilter(ow * S // 2 * 2 + 1))
    im.paste(Image.new('RGBA', (w, h), outline + (255,)), (0, 0), o)
    im.paste(vgrad(w, h, c1, c2).convert('RGBA'), (0, 0), m)
    if hi:  # soft highlight on the upper-left edge
        sh = ImageChops.offset(m, S, S); edge = ImageChops.subtract(m, sh).filter(ImageFilter.GaussianBlur(S * .6))
        im.paste(Image.new('RGBA', (w, h), (255, 255, 255, 120)), (0, 0), edge)
    return m
# ---------------- Incog ----------------
def incog(p, pal=None, acc=None):
    W, H = 64, 80; im = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0)); s = S; cx = 32 * s; bob = p.get('bob', 0) * s; lean = p.get('lean', 0) * s
    LC1, LC2, BC1, BC2, HC1, HC2 = pal or PAL['incog']
    def limb(x0, y0, a1, a2, L1, L2, wid):
        x1 = x0 + math.sin(math.radians(a1)) * L1 * s; y1 = y0 + math.cos(math.radians(a1)) * L1 * s
        x2 = x1 + math.sin(math.radians(a2)) * L2 * s; y2 = y1 + math.cos(math.radians(a2)) * L2 * s
        def f(d):
            d.line([(x0, y0), (x1, y1), (x2, y2)], fill=255, width=int(wid * s), joint='curve')
            for px, py in ((x0, y0), (x1, y1), (x2, y2)): d.ellipse([px - wid * s / 2, py - wid * s / 2, px + wid * s / 2, py + wid * s / 2], fill=255)
        shape(im, f, LC1, LC2)
    hip = (cx + lean * .4, 55 * s + bob); sh = (cx + lean, 36 * s + bob)
    a = p.get('arms', (0, 0)); l = p.get('legs', (0, 0)); lb = p.get('bend', (0, 0))
    limb(sh[0], sh[1], a[1] + 180, a[1] + 180 + p.get('elb', 0), 9, 9, 6)
    limb(hip[0], hip[1], l[1], l[1] - lb[1], 11, 11, 7)
    shape(im, lambda d: d.rounded_rectangle([cx - 13 * s + lean, 30 * s + bob, cx + 13 * s + lean, 58 * s + bob], radius=9 * s, fill=255), BC1, BC2)
    shape(im, lambda d: d.ellipse([cx - 4 * s + lean, 38 * s + bob, cx + 4 * s + lean, 46 * s + bob], fill=255), (255, 230, 140), (255, 160, 50), ow=1, hi=False)
    shape(im, lambda d: d.rounded_rectangle([cx - 13 * s + lean * 1.2, 7 * s + bob, cx + 13 * s + lean * 1.2, 31 * s + bob], radius=9 * s, fill=255), HC1, HC2)
    shape(im, lambda d: d.rounded_rectangle([cx - 1 * s + lean * 1.2, 14 * s + bob, cx + 11 * s + lean * 1.2, 25 * s + bob], radius=4 * s, fill=255), (14, 20, 56), (6, 10, 30), ow=1, hi=False)
    d = ImageDraw.Draw(im); d.ellipse([cx + 5 * s + lean * 1.2, 17 * s + bob, cx + 9 * s + lean * 1.2, 21 * s + bob], fill=(255, 194, 71, 255)); d.ellipse([cx + 1 * s + lean * 1.2, 15.5 * s + bob, cx + 3.2 * s + lean * 1.2, 17.7 * s + bob], fill=(255, 255, 255, 200))
    d.line([(cx + lean * 1.2, 7 * s + bob), (cx + 2 * s + lean * 1.2, 1.5 * s + bob)], fill=(10, 16, 48, 255), width=int(1.6 * s)); d.ellipse([cx + .6 * s + lean * 1.2, -.2 * s + bob, cx + 3.6 * s + lean * 1.2, 2.8 * s + bob], fill=(255, 194, 71, 255))
    if acc: acc(im, cx + lean * 1.2, bob, s)
    limb(hip[0], hip[1], l[0], l[0] - lb[0], 11, 11, 7)
    limb(sh[0], sh[1], a[0] + 180, a[0] + 180 + p.get('elb', 0), 9, 9, 6)
    return im.resize((W, H), Image.LANCZOS)
frames = []
frames += [dict(arms=(16, -16), legs=(7, -7)), dict(bob=-1.2, arms=(26, -26), legs=(7, -7))]
for k in range(6):
    ph = k / 6 * 2 * math.pi; frames.append(dict(bob=-abs(math.sin(ph)) * 2.4, legs=(math.sin(ph) * 48, -math.sin(ph) * 48), bend=(max(0, -math.sin(ph)) * 60, max(0, math.sin(ph)) * 60), arms=(-math.sin(ph) * 55, math.sin(ph) * 55), elb=25, lean=2))
frames += [dict(legs=(35, -15), bend=(55, 30), arms=(150, -150), bob=-3), dict(legs=(14, -14), arms=(-100, 100), bob=0)]
frames += [dict(arms=(170, -170), legs=(5, -5), bob=0)]
frames += [dict(arms=(170, 120), legs=(25, -45), bend=(40, 10)), dict(arms=(120, 170), legs=(-45, 25), bend=(10, 40))]
frames += [dict(arms=(85, 75), legs=(30, -30), bend=(10, 15), lean=4), dict(arms=(80, 90), legs=(24, -34), bend=(14, 10), lean=5), dict(arms=(16, -16), legs=(7, -7))]
PAL = {
 'incog': ((58,123,255),(30,44,120),(130,250,255),(58,123,255),(150,255,255),(70,150,255)),
 'archimedes': ((200,170,120),(120,90,60),(250,240,210),(214,190,140),(240,210,170),(200,160,120)),
 'galileo': ((140,50,50),(70,20,24),(220,90,80),(150,40,44),(240,200,170),(200,150,120)),
 'newton': ((40,50,90),(16,20,44),(80,100,170),(34,44,100),(240,205,175),(205,160,125)),
 'lovelace': ((120,70,150),(54,30,76),(190,120,220),(110,60,150),(245,215,190),(210,170,145)),
 'curie': ((190,200,215),(110,120,140),(250,252,255),(200,210,225),(245,215,190),(210,170,145)),
 'tesla': ((50,56,70),(18,20,28),(90,100,125),(44,50,66),(240,210,185),(205,165,135)),
 'einstein': ((100,110,125),(50,56,68),(170,180,195),(110,120,140),(245,215,190),(210,170,145)),
 'ultra': ((255,200,60),(150,90,10),(255,235,130),(255,170,40),(255,240,170),(255,190,60)),
}
def ell(im, x0, y0, x1, y1, c1, c2, ow=2, hi=True): shape(im, lambda d: d.ellipse([x0, y0, x1, y1], fill=255), c1, c2, ow=ow, hi=hi)
def A_arch(im, cx, bob, s):
    for k in range(7):
        a = math.radians(200 + k * 23); px = cx + math.cos(a) * 14 * s; py = bob + (18 + math.sin(a) * 12) * s; ell(im, px - 3 * s, py - 2 * s, px + 3 * s, py + 2 * s, (130,210,90), (50,130,50), 1, False)
    ell(im, cx - 9 * s, bob + 24 * s, cx + 12 * s, bob + 36 * s, (255,255,255), (220,225,235), 1, False)
def A_gal(im, cx, bob, s):
    ell(im, cx - 15 * s, bob + 1 * s, cx + 15 * s, bob + 13 * s, (220,70,70), (140,30,34)); ell(im, cx - 1 * s, bob - 3 * s, cx + 3 * s, bob + 2 * s, (220,70,70), (140,30,34), 1, False)
    ell(im, cx - 6 * s, bob + 24 * s, cx + 10 * s, bob + 34 * s, (70,50,40), (40,28,22), 1, False)
def A_newt(im, cx, bob, s):
    for dx in (-15, 15): ell(im, cx + (dx - 7) * s, bob + 8 * s, cx + (dx + 7) * s, bob + 34 * s, (255,255,255), (210,215,230))
    ell(im, cx - 15 * s, bob + 1 * s, cx + 15 * s, bob + 15 * s, (255,255,255), (215,220,235))
def A_ada(im, cx, bob, s):
    ell(im, cx - 14 * s, bob + 2 * s, cx + 14 * s, bob + 14 * s, (70,40,60), (36,20,34)); ell(im, cx - 12 * s, bob - 6 * s, cx - 2 * s, bob + 4 * s, (70,40,60), (36,20,34))
    shape(im, lambda d: d.rectangle([cx - 12 * s, bob + 30 * s, cx + 12 * s, bob + 33 * s], fill=255), (255,120,170), (190,60,110), ow=1, hi=False)
def A_curie(im, cx, bob, s):
    ell(im, cx - 14 * s, bob + 2 * s, cx + 14 * s, bob + 14 * s, (130,90,60), (74,48,30)); ell(im, cx - 8 * s, bob - 5 * s, cx + 2 * s, bob + 5 * s, (130,90,60), (74,48,30))
    shape(im, lambda d: d.rounded_rectangle([cx - 12 * s, bob + 10 * s, cx + 12 * s, bob + 13 * s], radius=s, fill=255), (120,230,160), (40,150,90), ow=1, hi=False)
def A_tesla(im, cx, bob, s):
    ell(im, cx - 14 * s, bob + 1 * s, cx + 14 * s, bob + 13 * s, (30,30,40), (10,10,16)); ell(im, cx - 3 * s, bob + 23 * s, cx + 13 * s, bob + 28 * s, (40,34,30), (14,12,10), 1, False)
    d = ImageDraw.Draw(im)
    for sx, sy in ((-22, 10), (22, 6), (-20, 30)): d.line([(cx + sx * s, bob + sy * s), (cx + (sx + 5) * s, bob + (sy + 6) * s), (cx + (sx - 1) * s, bob + (sy + 10) * s)], fill=(120,230,255,255), width=int(1.4 * s))
def A_ein(im, cx, bob, s):
    for k in range(9):
        a = math.radians(180 + k * 22.5); px = cx + math.cos(a) * 14 * s; py = bob + (14 + math.sin(a) * 13) * s; ell(im, px - 5 * s, py - 5 * s, px + 5 * s, py + 5 * s, (255,255,255), (215,220,235), 1, False)
    ell(im, cx - 3 * s, bob + 23 * s, cx + 14 * s, bob + 29 * s, (240,240,240), (190,195,205), 1, False)
def A_ultra(im, cx, bob, s):
    pts = [(cx-12*s,bob+8*s),(cx-10*s,bob-4*s),(cx-5*s,bob+4*s),(cx,bob-8*s),(cx+5*s,bob+4*s),(cx+10*s,bob-4*s),(cx+12*s,bob+8*s)]
    shape(im, lambda d: d.polygon(pts, fill=255), (255,240,140), (255,170,30))
ACC = {'incog': None, 'archimedes': A_arch, 'galileo': A_gal, 'newton': A_newt, 'lovelace': A_ada, 'curie': A_curie, 'tesla': A_tesla, 'einstein': A_ein, 'ultra': A_ultra}
for cid in PAL:
    sheet = Image.new('RGBA', (64 * 8, 80 * 2), (0, 0, 0, 0))
    for i, fr in enumerate(frames): sheet.paste(incog(fr, PAL[cid], ACC[cid]), ((i % 8) * 64, (i // 8) * 80))
    sheet.save('assets/char_%s.png' % cid)
    if cid == 'incog': sheet.save('assets/incog.png')
# ---------------- props ----------------
def prop(kind):
    W, H = 96, 128; im = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0)); s = S; bx = 48 * s; by = 122 * s
    if kind == 0:
        shape(im, lambda d: d.rectangle([bx - 6 * s, by - 26 * s, bx + 6 * s, by], fill=255), (120, 80, 40), (70, 44, 20))
        for i, (w, y) in enumerate(((38, 92), (32, 64), (24, 38))):
            shape(im, lambda d, w=w, y=y: d.polygon([(bx - w * s, y * s), (bx + w * s, y * s), (bx, (y - 40) * s)], fill=255), (60, 160, 90) if i % 2 else (44, 130, 74), (14, 70, 40))
        shape(im, lambda d: d.polygon([(bx - 9 * s, 14 * s), (bx + 9 * s, 14 * s), (bx, -4 * s + 6 * s)], fill=255), (255, 255, 255), (210, 225, 245), ow=1, hi=False)
    elif kind == 1:
        g1, g2 = (90, 190, 100), (30, 110, 60)
        shape(im, lambda d: d.rounded_rectangle([bx - 9 * s, 30 * s, bx + 9 * s, by], radius=9 * s, fill=255), g1, g2)
        shape(im, lambda d: (d.rounded_rectangle([bx - 32 * s, 62 * s, bx - 18 * s, 90 * s], radius=7 * s, fill=255), d.rectangle([bx - 32 * s, 84 * s, bx - 6 * s, 96 * s], fill=255)), g1, g2)
        shape(im, lambda d: (d.rounded_rectangle([bx + 18 * s, 50 * s, bx + 32 * s, 80 * s], radius=7 * s, fill=255), d.rectangle([bx + 6 * s, 74 * s, bx + 32 * s, 86 * s], fill=255)), g1, g2)
    elif kind == 2:
        for dx, hh, c in ((-20, 70, ((140, 120, 255), (80, 60, 220))), (0, 100, ((170, 150, 255), (100, 80, 240))), (20, 56, ((90, 230, 240), (40, 150, 200)))):
            shape(im, lambda d, dx=dx, hh=hh: d.polygon([(bx + (dx - 11) * s, by), (bx + (dx - 8) * s, (122 - hh + 12) * s), (bx + dx * s, (122 - hh) * s), (bx + (dx + 8) * s, (122 - hh + 12) * s), (bx + (dx + 11) * s, by)], fill=255), c[0], c[1])
    elif kind == 3:
        shape(im, lambda d: (d.rectangle([bx - 3 * s, 30 * s, bx + 3 * s, by], fill=255), d.rectangle([bx - 12 * s, by - 8 * s, bx + 12 * s, by], fill=255)), (90, 100, 120), (40, 48, 64))
        shape(im, lambda d: d.rounded_rectangle([bx - 10 * s, 14 * s, bx + 10 * s, 34 * s], radius=6 * s, fill=255), (255, 240, 180), (255, 190, 90), hi=False)
        gl = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(gl).ellipse([bx - 34 * s, -4 * s, bx + 34 * s, 56 * s], fill=(255, 215, 130, 70)); gl = gl.filter(ImageFilter.GaussianBlur(10 * s)); im = Image.alpha_composite(gl, im)
    elif kind == 4:
        pts = [(-34, 0), (-30, -26), (-12, -46), (14, -44), (32, -22), (36, 0)]
        shape(im, lambda d: d.polygon([(bx + px * s, by + py * s) for px, py in pts], fill=255), (150, 156, 170), (74, 78, 92))
        d = ImageDraw.Draw(im); d.line([(bx - 10 * s, by - 40 * s), (bx - 2 * s, by - 20 * s), (bx - 14 * s, by - 6 * s)], fill=(50, 54, 66, 255), width=2 * s)
    elif kind == 5:
        shape(im, lambda d: d.rectangle([bx - 3 * s, 50 * s, bx + 3 * s, by], fill=255), (130, 90, 50), (80, 50, 24))
        shape(im, lambda d: d.rounded_rectangle([bx - 28 * s, 22 * s, bx + 28 * s, 62 * s], radius=5 * s, fill=255), (255, 214, 80), (240, 160, 30))
        d = ImageDraw.Draw(im); d.polygon([(bx - 6 * s, 28 * s), (bx + 6 * s, 28 * s), (bx + 3 * s, 48 * s), (bx - 3 * s, 48 * s)], fill=(30, 30, 40, 255)); d.ellipse([bx - 3 * s, 52 * s, bx + 3 * s, 58 * s], fill=(30, 30, 40, 255))
    elif kind == 6:
        shape(im, lambda d: d.rounded_rectangle([bx - 20 * s, 66 * s, bx + 20 * s, by], radius=8 * s, fill=255), (200, 90, 60), (120, 44, 30))
        d = ImageDraw.Draw(im)
        for y in (78, 96, 112): d.rectangle([bx - 20 * s, y * s, bx + 20 * s, (y + 3) * s], fill=(70, 76, 90, 255))
        d.ellipse([bx - 20 * s, 62 * s, bx + 20 * s, 74 * s], fill=(150, 70, 48, 255), outline=(60, 24, 18, 255), width=2)
    else:
        for dx, hh in ((-14, 60), (6, 96), (24, 44)):
            shape(im, lambda d, dx=dx, hh=hh: d.polygon([(bx + (dx - 12) * s, by), (bx + dx * s, (122 - hh) * s), (bx + (dx + 12) * s, by)], fill=255), (120, 110, 150), (50, 42, 72))
    return im.resize((W, H), Image.LANCZOS)
atlas = Image.new('RGBA', (96 * 8, 128), (0, 0, 0, 0))
for k in range(8): atlas.paste(prop(k), (k * 96, 0))
atlas.save('assets/props.png')
# ---------------- seamless ground textures ----------------
def layer(blur, amp, n=128):
    t = Image.effect_noise((n, n), amp); m = Image.new('L', (n * 3, n * 3))
    for i in range(3):
        for j in range(3): m.paste(t, (i * n, j * n))
    return m.filter(ImageFilter.GaussianBlur(blur)).crop((n, n, n * 2, n * 2))
def tex(name, dark, mid, light, extra=None):
    a = layer(9, 140); b = layer(3, 110); c = ImageChops.add(a, b, scale=2); c = ImageOps.autocontrast(c, cutoff=2)
    im = ImageOps.colorize(c, dark, light, mid=mid).convert('RGBA')
    if extra: extra(ImageDraw.Draw(im), im)
    im.save('assets/tex_%s.png' % name)
def seams(d, im):
    for p in (0, 64):
        d.line([(p, 0), (p, 127)], fill=(8, 18, 26, 255), width=3); d.line([(0, p), (127, p)], fill=(8, 18, 26, 255), width=3); d.line([(p + 3, 0), (p + 3, 127)], fill=(120, 150, 165, 70), width=1)
def grass(d, im):
    for _ in range(140): x, y = random.randint(0, 127), random.randint(0, 127); d.line([(x, y), (x + random.randint(-2, 2), y - random.randint(3, 8))], fill=(130, 210, 110, 150), width=1)
def gravel(d, im):
    for _ in range(90): x, y = random.randint(0, 120), random.randint(0, 120); r = random.randint(2, 5); c = random.randint(70, 150); d.ellipse([x, y, x + r * 2, y + r], fill=(c, c, c + 8, 255), outline=(20, 20, 24, 255))
def veins(d, im):
    for _ in range(14): x, y = random.randint(8, 110), random.randint(8, 110); d.line([(x, y), (x + random.randint(-14, 14), y + random.randint(6, 20))], fill=(150, 120, 255, 140), width=1)
    for _ in range(40): x, y = random.randint(0, 127), random.randint(0, 127); d.ellipse([x, y, x + 3, y + 3], fill=(140, 240, 255, 180))
def strata(d, im):
    for y in range(6, 128, 18): d.rectangle([0, y, 127, y + random.randint(2, 5)], fill=(255, 215, 160, 40))
    for y in range(10, 128, 22): d.rectangle([0, y, 127, y + 3], fill=(60, 30, 20, 60))
def cracks(d, im):
    for _ in range(7):
        x, y = random.randint(8, 100), random.randint(8, 100); pts = [(x, y)]
        for _ in range(4): x += random.randint(-12, 12); y += random.randint(6, 16); pts.append((max(2, min(125, x)), max(2, min(125, y))))
        d.line(pts, fill=(255, 110, 40, 255), width=2); d.line(pts, fill=(255, 220, 120, 255), width=1)
tex('station', (14, 26, 34), (34, 52, 62), (70, 96, 108), seams); tex('mountain', (30, 70, 40), (52, 104, 58), (96, 160, 84), grass)
tex('site', (30, 31, 36), (62, 64, 72), (110, 112, 120), gravel); tex('cavern', (14, 10, 30), (40, 30, 70), (90, 70, 150), veins)
tex('canyon', (92, 50, 30), (170, 108, 62), (226, 164, 100), strata); tex('volcano', (8, 6, 10), (30, 22, 26), (62, 46, 50), cracks)
print('ok')
