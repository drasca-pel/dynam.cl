/* A level = 5 DIFFERENT questions. Builders below (mk.<scene>.<variant>) each ask for a different unknown.
   `mar` = safety factor applied to a correct answer so the simulation visibly succeeds. */
const G = 10; // m/s^2
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
const Q = (type, data, ask, label, unit, answer, hint, mar = 1) => ({ type, data, ask, label, unit, answer, hint, mar });
const W_ = (title, story, q, sol) => Object.assign(q, { title, story, sol });
const f = (n, p = 1) => (+n).toFixed(p).replace(/\.0+$/, ''), sd = a => Math.sin(rad(a)), cd = a => Math.cos(rad(a));
const mk = {
  rope: {
    S: (W, ang, load) => Q('rope', { m: W / G, ang, strut: true, load }, 'Find the compression in each roof member', 'C', 'N', d => d.m * G / (2 * Math.sin(rad(d.ang))), '2C sin\u03B8 = load', 1.05),
    T2: (m, a1, a2, load) => Q('rope', { m, ang: a1, ang2: a2, one: true, load }, 'Find the tension in cable 1 to check the bridge', 'T\u2081', 'N', d => d.m * G * Math.cos(rad(d.ang2)) / Math.sin(rad(d.ang + d.ang2)), 'Balance horizontal and vertical forces at the junction', 1.05),
    T: (m, ang) => Q('rope', { m, ang }, 'Find the tension T in each rope', 'T', 'N', d => d.m * G / (2 * Math.sin(rad(d.ang))), '2T sin\u03B8 = mg', 1.05),
    M: (R, ang) => Q('rope', { R, ang, mode: 'M' }, 'Find the heaviest load M the ropes can carry', 'M', 'kg', d => 2 * d.R * Math.sin(rad(d.ang)) / G, '2T sin\u03B8 = Mg, with T = rope limit', .97),
    A: (m, R) => Q('rope', { m, R, mode: 'A' }, 'Find the smallest rope angle \u03B8 that keeps them safe', '\u03B8', '\u00B0', d => deg(Math.asin(d.m * G / (2 * d.R))), 'sin\u03B8 = mg / 2T', 1.08)
  },
  lever: {
    F: (m, dl, dr) => Q('lever', { m, dl, dr }, 'Find the least push F', 'F', 'N', d => d.m * G * d.dl / d.dr, 'F \u00D7 d\u2081 = mg \u00D7 d\u2082 (moments)', 1.25),
    M: (F, dl, dr) => Q('lever', { F, dl, dr, mode: 'M' }, 'Find the heaviest rock M this push can lift', 'M', 'kg', d => d.F * d.dr / (G * d.dl), 'F \u00D7 d\u2081 = Mg \u00D7 d\u2082 (moments)', .8)
  },
  brick: {
    P: (m, mu) => Q('brick', { m, mu }, 'Find the least push P to move the brick', 'P', 'N', d => d.mu * d.m * G, 'F = \u03BC N, N = mg', 1.25),
    Mu: (P, m) => Q('brick', { P, m, mode: 'Mu' }, 'Find the largest friction coefficient \u03BC you can overcome', '\u03BC', '', d => d.P / (d.m * G), 'P = \u03BC mg', .8)
  },
  run: {
    V: (s, t) => Q('run', { s, t }, 'Find the least steady speed v', 'v', 'm/s', d => d.s / d.t, 'v = distance / time', 1.04),
    S: (v, t) => Q('run', { v, t, mode: 'S' }, 'Find the farthest door distance s he can reach', 's', 'm', d => d.v * d.t, 's = v \u00D7 t', .96)
  },
  door: { F: (M, arm, obj, lock) => Q('door', { M, arm, obj, lock }, 'Find the least force on the lever to unlock the door', 'F', 'N', d => d.M / d.arm, 'Moment = force \u00D7 arm', 1.25) },
  tow: { a: (m, W, res, ropes) => Q('tow', { m, W, res, ropes }, 'Find the vehicle acceleration needed to drag it out', 'a', 'm/s\u00B2', d => (d.ropes.reduce((s, r) => s + r.F * Math.cos(rad(r.ang)), 0) - d.res) / d.m, 'Net force = \u03A3F cos\u03B8 \u2212 resistance, then F = ma', 1) },
  ladder: { F: (Wl, Wp, L, x, ang, mu) => Q('ladder', { Wl, Wp, L, x, ang, mu }, 'Find the extra holding force at the foot to stop the ladder slipping', 'F', 'N', d => (d.Wl * d.L / 2 + d.Wp * d.x) * Math.cos(rad(d.ang)) / (d.L * Math.sin(rad(d.ang))) - d.mu * (d.Wl + d.Wp), 'Moments about the foot give the wall reaction; friction must match it', 1) },
  beam: { RA: (L, loads) => Q('beam', { L, loads }, 'Find the force the left jack must give to keep the bridge level', 'R', 'N', d => d.loads.reduce((a, l) => a + l[0] * (d.L - l[1]), 0) / d.L, 'Take moments about the right support', 1) },
  ramp: { F: (m, ang, mu) => Q('ramp', { m, ang, mu }, 'Find the push that keeps the cart climbing at constant speed', 'F', 'N', d => d.m * G * (Math.sin(rad(d.ang)) + d.mu * Math.cos(rad(d.ang))), 'F = mg sin\u03B8 + \u03BC mg cos\u03B8', 1) },
  spin: { T: (I, w, t) => Q('spin', { I, w, t }, 'Find the torque to spin the flywheel up in time', '\u03C4', 'N\u00B7m', d => d.I * d.w / d.t, '\u03C4 = I\u03B1 and \u03B1 = \u03C9 / t', 1) },
  heli: { T: (m, a, h) => Q('heli', { m, a, h }, 'Find the cable tension to lift Incog', 'T', 'N', d => d.m * (G + d.a), 'T \u2212 mg = ma', 1) },
  kin: {
    slide: (m, mu, P) => Q('kin', { m, mu, P }, 'Find the crate acceleration to block the enemy in time', 'a', 'm/s\u00B2', d => (d.P - d.mu * d.m * G) / d.m, 'P \u2212 \u03BCmg = ma', 1),
    lower: (m, T) => Q('kin', { m, T, axis: 'v' }, 'Find how fast the section accelerates down', 'a', 'm/s\u00B2', d => (d.m * G - d.T) / d.m, 'mg \u2212 T = ma', 1)
  },
  brake: { F: (m, v, d) => Q('brake', { m, v, d }, 'Find the braking force to stop the cart before the barrier', 'F', 'N', d => d.m * d.v * d.v / (2 * d.d), 'v\u00B2 = 2as, then F = ma', 1.05) },
  pull: {
    TV: (W, ang, obj, haz) => Q('pull', { R: W, ang, vert: true, obj, haz, mode: 'T' }, 'Find the least cable tension to lift the gate', 'T', 'N', d => d.R / Math.sin(rad(d.ang)), 'T sin\u03B8 = W', 1.05),
    H: (F, ang, R, obj, haz) => Q('pull', { F, ang, R, obj, haz }, 'Find the horizontal pull Fx on the gate', 'Fx', 'N', d => d.F * Math.cos(rad(d.ang)), 'Fx = F cos\u03B8', 1),
    T: (R, ang, obj, haz) => Q('pull', { R, ang, obj, haz, mode: 'T' }, 'Find the least rope tension T', 'T', 'N', d => d.R / Math.cos(rad(d.ang)), 'T cos\u03B8 = required force', 1.05)
  },
  slope: {
    V: (m, h, ang) => Q('slope', { m, h, ang }, 'Find the boulder speed v at the bottom', 'v', 'm/s', d => Math.sqrt(2 * G * d.h), 'mgh = \u00BDmv\u00B2', 1),
    H: (m, v) => Q('slope', { m, v, mode: 'H' }, 'Find the release height h that gives this bottom speed', 'h', 'm', d => d.v * d.v / (2 * G), 'mgh = \u00BDmv\u00B2', 1)
  }
};
const LEVELS = [
 { name: "Survival Missions II", topic: "Missions 11\u201320", sky: ["#0d3b4f", "#2c8c8f"], quests: [
  W_('Mission 11 \u2013 The Two-Character Rescue', 'A vehicle is stuck in a ditch. Two pullers drag it out with angled ropes.', mk.tow.a(200, 2000, 300, [{ F: 500, ang: 30, who: 'Rescuer 1' }, { F: 400, ang: 60, who: 'Rescuer 2' }]),
    d => { const fx = 500 * cd(30) + 400 * cd(60), fy = 500 * sd(30) + 400 * sd(60); return [`Horizontal parts: 500 cos30\u00B0 = ${f(500 * cd(30))} N and 400 cos60\u00B0 = ${f(400 * cd(60))} N, total ${f(fx)} N`, `Vertical parts: 500 sin30\u00B0 = ${f(500 * sd(30))} N and 400 sin60\u00B0 = ${f(400 * sd(60))} N, total ${f(fy)} N (less than the 2000 N weight, so the vehicle is not lifted)`, `Resultant of the two pulls = \u221A(${f(fx)}\u00B2 + ${f(fy)}\u00B2) = ${f(Math.hypot(fx, fy))} N`, `Net horizontal force = ${f(fx)} \u2212 300 = ${f(fx - 300)} N`, `Acceleration = ${f(fx - 300)} / 200 = ${f((fx - 300) / 200, 2)} m/s\u00B2`]; }),
  W_('Mission 12 \u2013 The Dangerous Ladder', 'Incog climbs a 5 m ladder. Keep its foot from sliding out!', mk.ladder.F(200, 700, 5, 3, 60, .3),
    d => { const nw = (200 * 2.5 + 700 * 3) * cd(60) / (5 * sd(60)); return [`Moments about the foot: Nw \u00D7 5 sin60\u00B0 = 200 \u00D7 2.5 cos60\u00B0 + 700 \u00D7 3 cos60\u00B0`, `Wall reaction Nw = ${f((200 * 2.5 + 700 * 3) * cd(60))} / ${f(5 * sd(60), 3)} = ${f(nw)} N`, `Floor reaction N = 200 + 700 = 900 N`, `Friction needed = Nw = ${f(nw)} N, but the floor gives only 0.30 \u00D7 900 = 270 N, so the ladder WILL slip`, `Extra holding force at the foot = ${f(nw)} \u2212 270 = ${f(nw - 270)} N`]; }),
  W_('Mission 13 \u2013 The Emergency Water Pump', 'Turn the pump handle to open the sluice gate and drain the station.', mk.door.F(80, .4, 'SLUICE GATE', 'pump needs'),
    d => [`Moment = force \u00D7 handle length`, `F = 80 / 0.4 = ${f(80 / .4)} N`, `With only 150 N: moment = 150 \u00D7 0.4 = ${f(150 * .4)} N\u00B7m, less than 80 N\u00B7m, so one push of 150 N cannot do it`]),
  W_('Mission 14 \u2013 The Collapsing Warehouse Roof', 'Two 45\u00B0 members carry a 3,000 N load at the apex. Will they hold?', mk.rope.S(3000, 45, 'Roof load'),
    d => [`Vertical balance at the apex: 2C sin45\u00B0 = 3000`, `C = 3000 / (2 sin45\u00B0) = ${f(3000 / (2 * sd(45)))} N in each member`, `The members push against the load, so they are in COMPRESSION`, `Limit 2200 N and ${f(3000 / (2 * sd(45)))} N < 2200 N, so the roof is safe (margin ${f(2200 - 3000 / (2 * sd(45)))} N)`]),
  W_('Mission 15 \u2013 The High-Speed Escape Vehicle', 'A 1,200 kg car at 25 m/s, an obstacle 50 m ahead. Brake in time!', mk.brake.F(1200, 25, 50),
    d => [`Initial momentum = 1200 \u00D7 25 = ${f(1200 * 25)} kg\u00B7m/s`, `Initial kinetic energy = \u00BD \u00D7 1200 \u00D7 25\u00B2 = ${f(.5 * 1200 * 625)} J`, `With 5000 N: a = ${f(5000 / 1200, 2)} m/s\u00B2, time = ${f(25 / (5000 / 1200), 1)} s, distance = ${f(625 / (2 * 5000 / 1200), 1)} m, which is more than 50 m, so it hits the obstacle`, `Needed: a = v\u00B2 / 2s = 625 / 100 = ${f(6.25, 2)} m/s\u00B2, so F = ma = ${f(1200 * 6.25)} N`]),
  W_('Mission 16 \u2013 The Missing Bridge Support', 'Incog and a crate sit on a 6 m bridge. Set the left jack so it stays level.', mk.beam.RA(6, [[1000, 2], [2000, 4]]),
    d => { const ra = (1000 * 4 + 2000 * 2) / 6; return [`Moments about the right support: R_A \u00D7 6 = 1000 \u00D7 4 + 2000 \u00D7 2`, `R_A = ${f(8000)} / 6 = ${f(ra)} N`, `R_B = 3000 \u2212 ${f(ra)} = ${f(3000 - ra)} N`, `Bending moment under Incog (2 m) = ${f(ra * 2)} N\u00B7m`, `Bending moment under the crate (4 m) = ${f(ra)} \u00D7 4 \u2212 1000 \u00D7 2 = ${f(ra * 4 - 2000)} N\u00B7m \u2013 this is the maximum`]; }),
  W_('Mission 17 \u2013 The Suspended Iron Ball', 'A 1,500 N iron ball hangs from two cables at 30\u00B0 and 60\u00B0.', mk.rope.T2(150, 30, 60, 'Iron ball'),
    d => [`Horizontal: T1 cos30\u00B0 = T2 cos60\u00B0`, `Vertical: T1 sin30\u00B0 + T2 sin60\u00B0 = 1500`, `Since 30\u00B0 + 60\u00B0 = 90\u00B0: T1 = 1500 cos60\u00B0 = ${f(1500 * cd(60))} N`, `T2 = 1500 cos30\u00B0 = ${f(1500 * cd(30))} N`]),
  W_('Mission 18 \u2013 The Heavy Industrial Cart', 'Push the 150 kg cart up a rough 20\u00B0 ramp at constant speed.', mk.ramp.F(150, 20, .25),
    d => [`Weight component down the slope = mg sin20\u00B0 = ${f(1500 * sd(20))} N`, `Normal reaction = mg cos20\u00B0 = ${f(1500 * cd(20))} N`, `Friction = 0.25 \u00D7 ${f(1500 * cd(20))} = ${f(.25 * 1500 * cd(20))} N`, `Constant velocity: F = ${f(1500 * sd(20))} + ${f(.25 * 1500 * cd(20))} = ${f(1500 * sd(20) + .25 * 1500 * cd(20))} N`]),
  W_('Mission 19 \u2013 The Giant Rotating Wheel', 'Spin the 20 kg\u00B7m\u00B2 wheel from rest to 10 rad/s in 5 s.', mk.spin.T(20, 10, 5),
    d => [`Angular acceleration \u03B1 = 10 / 5 = ${f(2)} rad/s\u00B2`, `Torque \u03C4 = I\u03B1 = 20 \u00D7 2 = ${f(40)} N\u00B7m`, `Final angular momentum = I\u03C9 = 20 \u00D7 10 = ${f(200)} kg\u00B7m\u00B2/s`]),
  W_('Mission 20 \u2013 The Floating Platform', 'Two cables hold the platform above a pit. Incog is about to step on.', Object.assign(mk.rope.T(370, 89.9), { data: { m: 370, ang: 89.9, load: 'Platform + Incog' } }),
    d => [`Total weight = (300 + 70) \u00D7 10 = ${f(3700)} N`, `To stay still the cables carry ${f(3700)} N together, so each carries ${f(1850)} N`, `Cable system limit 5000 N, so the safety margin = 5000 \u2212 3700 = ${f(1300)} N`])
 ] },
 { name: "Survival Missions I", topic: "Missions 1\u201310", sky: ["#14215e", "#7a3fa0"], quests: [
  W_('Mission 1 \u2013 The Floodgate Escape', 'Water is rising! Lift the 1,200 N gate to open the escape passage.', mk.pull.TV(1200, 60, 'FLOODGATE 1200 N', '#3a7bff'),
    d => [`Vertical part of the pull: Ty = T sin60\u00B0`, `At his maximum T = 1600 N: Ty = ${f(1600 * sd(60))} N`, `Resultant vertical force = ${f(1600 * sd(60))} \u2212 1200 = ${f(1600 * sd(60) - 1200)} N upward, so the gate can accelerate upwards (a = ${f((1600 * sd(60) - 1200) / 120, 2)} m/s\u00B2)`, `Minimum tension: T sin60\u00B0 = 1200, so T = ${f(1200 / sd(60))} N`]),
  W_('Mission 2 \u2013 The Falling Boulder', 'A 250 kg boulder thunders down a 30\u00B0 slope. Time your jump!', mk.slope.V(250, 20, 30),
    d => [`Force down the slope = mg sin30\u00B0 = 250 \u00D7 10 \u00D7 0.5 = ${f(250 * G * sd(30))} N`, `Acceleration = ${f(250 * G * sd(30))} / 250 = ${f(G * sd(30))} m/s\u00B2`, `Speed after 4 s: v = at = ${f(G * sd(30) * 4)} m/s`, `Distance in 4 s: s = \u00BDat\u00B2 = ${f(.5 * G * sd(30) * 16)} m`, `Incog needs ${f(40 / 7, 2)} s to run 40 m at 7 m/s, but the boulder covers 40 m in 4 s \u2013 he must dodge, not outrun it`]),
  W_('Mission 3 \u2013 The Broken Suspension Bridge', 'Cables at 40\u00B0 and 50\u00B0 hold a 500 N supply box. Is the bridge safe?', mk.rope.T2(50, 40, 50, 'Supply box'),
    d => [`Horizontal balance: T1 cos40\u00B0 = T2 cos50\u00B0`, `Vertical balance: T1 sin40\u00B0 + T2 sin50\u00B0 = 500`, `Since 40\u00B0 + 50\u00B0 = 90\u00B0: T1 = 500 cos50\u00B0 = ${f(500 * cd(50))} N`, `T2 = 500 cos40\u00B0 = ${f(500 * cd(40))} N`, `Cable 1 limit is 400 N and ${f(500 * cd(50))} N < 400 N, so the bridge is safe`]),
  W_('Mission 4 \u2013 The Giant Mechanical Door', 'Trapped in the lab! Turn the 1.5 m lever to unlock the door.', mk.door.F(250, 1.5),
    d => [`Moment of his 200 N push = 200 \u00D7 1.5 = ${f(200 * 1.5)} N\u00B7m`, `The lock needs 250 N\u00B7m and ${f(300)} > 250, so 200 N does unlock it`, `Minimum force: F \u00D7 1.5 = 250, so F = ${f(250 / 1.5)} N`]),
  W_('Mission 5 \u2013 The Rescue Helicopter', 'The helicopter must lift Incog 15 m, accelerating at 2 m/s\u00B2.', mk.heli.T(80, 2, 15),
    d => [`Weight = mg = 80 \u00D7 10 = ${f(80 * G)} N`, `T \u2212 mg = ma, so T = 80(10 + 2) = ${f(80 * (G + 2))} N`, `Resultant force = ma = ${f(80 * 2)} N upward`, `Work by the cable over 15 m = T \u00D7 s = ${f(80 * (G + 2) * 15)} J`]),
  W_('Mission 6 \u2013 The Slippery Escape', 'Push the 100 kg crate across the wet floor to block the enemy!', mk.kin.slide(100, .15, 250),
    d => [`Normal reaction N = mg = ${f(100 * G)} N`, `Friction = \u03BCN = 0.15 \u00D7 1000 = ${f(.15 * 100 * G)} N`, `Resultant = 250 \u2212 150 = ${f(250 - 150)} N`, `Acceleration = 100 / 100 = ${f(100 / 100)} m/s\u00B2`, `Speed after 5 s = at = ${f(5)} m/s`]),
  W_('Mission 7 \u2013 The Collapsing Platform', 'Two 45\u00B0 cables hold the platform and Incog (1,000 N total).', Object.assign(mk.rope.T(100, 45), { data: { m: 100, ang: 45, load: 'Platform' } }),
    d => [`Total weight = 650 + 350 = 1000 N`, `Vertical balance: 2T sin45\u00B0 = 1000`, `T = 1000 / (2 sin45\u00B0) = ${f(1000 / (2 * sd(45)))} N in each cable`, `Limit is 800 N and ${f(1000 / (2 * sd(45)))} N < 800 N, so it is safe`]),
  W_('Mission 8 \u2013 The Runaway Mine Cart', 'A 120 kg cart rushes at 8 m/s. Brake it before the barrier 10 m away!', mk.brake.F(120, 8, 10),
    d => [`Initial momentum = mv = 120 \u00D7 8 = ${f(120 * 8)} kg\u00B7m/s`, `With his 240 N brake: a = 240 / 120 = ${f(240 / 120)} m/s\u00B2, time to stop = 8 / 2 = ${f(8 / 2)} s`, `Stopping distance = v\u00B2 / 2a = 64 / 4 = ${f(64 / 4)} m, which is more than 10 m, so 240 N is not enough`, `Needed: a = v\u00B2 / 2s = 64 / 20 = ${f(64 / 20)} m/s\u00B2, so F = ma = ${f(120 * 64 / 20)} N`]),
  W_('Mission 9 \u2013 The Heavy Treasure Chest', 'Lift the 900 N chest with a 2 m crowbar pivoted 0.4 m from the chest.', mk.lever.F(90, .4, 1.6),
    d => [`Arm on the chest side = 0.4 m, effort arm = 2 \u2212 0.4 = ${f(1.6)} m`, `Moments about the pivot: F \u00D7 1.6 = 900 \u00D7 0.4`, `F = ${f(900 * .4 / 1.6)} N`]),
  W_('Mission 10 \u2013 The Falling Bridge Section', 'A 500 kg section is lowered with 4,000 N of cable tension.', mk.kin.lower(500, 4000),
    d => [`Weight = 500 \u00D7 10 = ${f(5000)} N`, `Resultant downward force = 5000 \u2212 4000 = ${f(1000)} N`, `Acceleration = 1000 / 500 = ${f(2)} m/s\u00B2`, `Speed after 3 s = at = ${f(6)} m/s`])
 ] },
 { name: "Practice – Forces & Equilibrium", topic: "Forces & equilibrium", sky: ["#14215e", "#7a3fa0"],
   quests: [
    W_('Mission 1 \u2013 The Floodgate', 'Floodwater is rushing in. Close the gate before it reaches the village!', mk.pull.H(1000, 35, 800, 'FLOODGATE', '#3a7bff')),
    W_('Mission 2 \u2013 The Two-Rope Escape', 'Incog hangs above a dark pit by two ropes. Will they hold?', mk.rope.T(60, 30)),
    W_('Mission 3 \u2013 The Sliding Container', 'The warehouse is collapsing. Push the container clear!', mk.brick.P(30, .4)),
    W_('Mission 4 \u2013 The Flood Dash', 'The exit door is closing. Run through before it seals!', mk.run.V(60, 8)),
    W_('Mission 5 \u2013 The Falling Rock', 'A boulder thunders down the slope. Time your jump!', mk.slope.V(20, 5))] },
 { name: "Practice – Know the Limits", topic: "Limits & unknowns", sky: ["#0d3b4f", "#2c8c8f"],
   quests: [
    W_('Mission 6 \u2013 The Broken Bridge', 'Pull the rescue platform across the gap with the tree rope.', mk.pull.T(450, 40, 'PLATFORM', '#5a3a2a')),
    W_('Mission 7 \u2013 The Rescue Rope', 'These ropes are rated 1200 N. How much can Incog safely carry?', mk.rope.M(1200, 30)),
    W_('Mission 8 \u2013 The Heavy Lever', 'A fallen rock blocks the tunnel. Lift it with the plank!', mk.lever.M(300, 2, 3)),
    W_('Mission 9 \u2013 The Closing Shutter', 'Incog runs 5 m/s. How far away can the shutter be?', mk.run.S(5, 9)),
    W_('Mission 10 \u2013 The Mountain Slide', 'A rock must hit 8 m/s at the bottom. Where do you release it?', mk.slope.H(10, 8))] },
 { name: "Practice – Survival Missions", topic: "Mixed mechanics", sky: ["#4a1d3a", "#c2603f"],
   quests: [
    W_('Mission 11 \u2013 The Iron Door', 'Poison gas is filling the room. Force the security door open!', mk.pull.H(500, 25, 400, 'IRON DOOR', '#7bd34a')),
    W_('Mission 12 \u2013 The Cliff Ropes', 'Ropes rated 1000 N hold Incog over a gorge. What angle is safe?', mk.rope.A(60, 1000)),
    W_('Mission 13 \u2013 The Quarry Plank', 'Launch the boulder off the plank with your push.', mk.lever.F(80, 3, 2)),
    W_('Mission 14 \u2013 The Icy Crate', 'The crate must slide. What friction can Incog beat?', mk.brick.Mu(100, 25)),
    W_('Mission 15 \u2013 The Avalanche', 'Release the rock so it arrives at exactly 6 m/s.', mk.slope.H(5, 6))] },
 { name: "Practice – Race Against Time", topic: "Mixed mechanics", sky: ["#101a3a", "#37508f"],
   quests: [
    W_('Mission 16 \u2013 The Door Mechanism', 'The mechanism needs 500 N horizontally to activate. Pull!', mk.pull.H(700, 40, 500, 'MECHANISM', '#c28a4a')),
    W_('Mission 17 \u2013 The Gorge Crossing', 'Hang from ropes rated 1500 N. Find the safe angle.', mk.rope.A(90, 1500)),
    W_('Mission 18 \u2013 The Mine Lever', 'Lift the heaviest rock your push can manage.', mk.lever.M(250, 3, 3)),
    W_('Mission 19 \u2013 The Collapsing Corridor', 'Running at 6 m/s, how far can you get before it seals?', mk.run.S(6, 10)),
    W_('Mission 20 \u2013 The Ridge Boulder', 'How fast will the boulder be at the bottom?', mk.slope.V(30, 1.8))] },
 { name: "Practice – Boulder Ridge", topic: "Mixed mechanics", sky: ["#2b1655", "#d0507a"],
   quests: [
    W_('Mission 21 \u2013 The Suspended Platform', 'Find the tension in each rope before stepping on.', mk.rope.T(90, 30)),
    W_('Mission 22 \u2013 The Tunnel Plank', 'Push down just hard enough to free the rock.', mk.lever.F(60, 2, 3)),
    W_('Mission 23 \u2013 The Frozen Crate', 'How slippery a floor can your 200 N push beat?', mk.brick.Mu(200, 40)),
    W_('Mission 24 \u2013 The Final Dash', 'The last door is sealing. Run!', mk.run.V(90, 6)),
    W_('Mission 25 \u2013 The Summit Rock', 'Release the boulder to reach 10 m/s.', mk.slope.H(10, 10))] }
];
[LEVELS[0], LEVELS[1]] = [LEVELS[1], LEVELS[0]];

Object.assign(mk, {
  arm: { T: (L, loads, sup) => Q('arm', { L, loads, sup }, 'Find the cable tension that keeps the crane arm level', 'T', 'N', d => d.loads.reduce((a, l) => a + l[0] * l[1], 0) / (d.sup.x * Math.sin(rad(d.sup.ang))), 'Moments about the wall hinge: T sin\u03B8 \u00D7 distance = load moments', 1) },
  collide: { v: (m1, v1, m2, v2) => Q('collide', { m1, v1, m2, v2 }, 'Find the speed of the stuck-together balls so Incog can catch them', 'v', 'm/s', d => (d.m1 * d.v1 + d.m2 * d.v2) / (d.m1 + d.m2), 'Momentum before = momentum after', 1) },
  balance: { x: (rects, name) => Q('balance', { rects, name, ledge: 3 }, 'Find where the support must go so the plate balances', 'x\u0304', 'mm', d => { const A = d.rects.reduce((a, r) => a + (r[1] - r[0]) * (r[3] - r[2]), 0); return d.rects.reduce((a, r) => a + (r[1] - r[0]) * (r[3] - r[2]) * (r[0] + r[1]) / 2, 0) / A; }, 'x\u0304 = \u03A3(A x) / \u03A3A', 1) },
  bending: {
    rect: (b, h, span) => Q('bending', { shape: { t: 'rect', b, h }, span, I: b * h ** 3 / 12 / 1e6 }, 'Find the second moment of area to set the beam camber', 'I', '\u00D710\u2076 mm\u2074', d => d.I, 'I = b h\u00B3 / 12 about the centroidal axis', 1),
    hollow: (D, dd, span) => Q('bending', { shape: { t: 'hollow', D, dd }, span, I: Math.PI * (D ** 4 - dd ** 4) / 64 / 1e6 }, 'Find the second moment of area to set the shaft support', 'I', '\u00D710\u2076 mm\u2074', d => d.I, 'I = \u03C0(D\u2074 \u2212 d\u2074) / 64', 1)
  },
  atwood: { a: (m1, m2, n1, n2) => Q('atwood', { m1, m2, n1, n2 }, 'Find the acceleration so the heavy side comes down', 'a', 'm/s\u00B2', d => (d.m1 - d.m2) * G / (d.m1 + d.m2), 'a = (m1 \u2212 m2) g / (m1 + m2)', 1) },
  couple: { D: (F, Mreq, d0) => Q('couple', { F, Mreq, d0, mode: 'D' }, 'Find the handle separation that doubles the turning effect', 'd', 'm', d => d.Mreq / d.F, 'Moment of a couple = F \u00D7 perpendicular distance', 1.25) },
  hammer: { F: (m, vk, dt, S) => Q('hammer', { m, vk, dt, S }, 'Find the average impact force to break the lock', 'F', 'N', d => d.m * d.vk / d.dt, 'F = change in momentum / time', 1) }
});
LEVELS.splice(2, 0, { name: "Survival Missions III", topic: "Missions 21\u201330", sky: ["#4a1d3a", "#c2603f"], quests: [
  W_('Mission 21 \u2013 The Narrow Escape Tunnel', 'A 50 kg ball is released from the top of a 10 m high frictionless slope.', mk.slope.V(50, 10),
    d => [`Potential energy at the top = mgh = 50 \u00D7 10 \u00D7 10 = ${f(5000)} J`, `Energy is conserved, so kinetic energy at the bottom = ${f(5000)} J`, `\u00BDmv\u00B2 = 5000, so v = \u221A(2 \u00D7 5000 / 50) = ${f(Math.sqrt(200), 2)} m/s`]),
  W_('Mission 22 \u2013 The Broken Crane Arm', 'An 8 m crane arm carries a 2,000 N load. A cable at 6 m holds it level.', mk.arm.T(8, [[600, 4], [2000, 8]], { kind: 'cable', x: 6, ang: 30 }),
    d => [`Clockwise moment about the wall = 600 \u00D7 4 + 2000 \u00D7 8 = ${f(2400 + 16000)} N\u00B7m`, `Cable moment = T sin30\u00B0 \u00D7 6 = 3T`, `3T = 18400, so T = ${f(18400 / 3)} N`, `Horizontal part of the tension = T cos30\u00B0 = ${f(18400 / 3 * cd(30))} N`]),
  W_('Mission 23 \u2013 The Football Collision', 'Two balls collide head-on and stick together. Catch them with a net!', mk.collide.v(.5, 12, .8, -4),
    d => [`Momentum before = 0.5 \u00D7 12 + 0.8 \u00D7 (\u22124) = ${f(6)} \u2212 ${f(3.2)} = ${f(2.8)} kg\u00B7m/s`, `After: (0.5 + 0.8) v = 2.8`, `v = ${f(2.8 / 1.3, 2)} m/s in the direction of the first ball`, `Momentum after = 1.3 \u00D7 ${f(2.8 / 1.3, 2)} = ${f(2.8)} kg\u00B7m/s (same as before)`]),
  W_('Mission 24 \u2013 The L-Shaped Escape Platform', 'Balance the L-shaped plate on a narrow support.', mk.balance.x([[0, 120, 0, 20], [0, 20, 20, 120]], 'L-shaped plate'),
    d => [`Horizontal plate: A1 = 120 \u00D7 20 = ${f(2400)} mm\u00B2, centroid x1 = 60, y1 = 10`, `Vertical plate: A2 = 20 \u00D7 100 = ${f(2000)} mm\u00B2, centroid x2 = 10, y2 = 70`, `x\u0304 = (2400 \u00D7 60 + 2000 \u00D7 10) / 4400 = ${f((2400 * 60 + 2000 * 10) / 4400, 2)} mm`, `\u0233 = (2400 \u00D7 10 + 2000 \u00D7 70) / 4400 = ${f((2400 * 10 + 2000 * 70) / 4400, 2)} mm`]),
  W_('Mission 25 \u2013 The Broken Support Beam', 'A heavy machine sits on a 100 \u00D7 200 mm timber beam. Set its camber.', mk.bending.rect(100, 200, 4),
    d => [`Upright (b = 100, h = 200): I = bh\u00B3/12 = 100 \u00D7 200\u00B3 / 12 = ${f(100 * 200 ** 3 / 12 / 1e6, 2)} \u00D7 10\u2076 mm\u2074`, `Turned sideways (b = 200, h = 100): I = 200 \u00D7 100\u00B3 / 12 = ${f(200 * 100 ** 3 / 12 / 1e6, 2)} \u00D7 10\u2076 mm\u2074`, `The upright beam is ${f(200 ** 2 / 100 ** 2)} times stiffer, so it resists bending better`]),
  W_('Mission 26 \u2013 The Giant Sliding Gate', 'Push a 400 kg gate up a rough 15\u00B0 track at constant speed.', mk.ramp.F(400, 15, .2),
    d => [`Normal reaction = mg cos15\u00B0 = ${f(4000 * cd(15))} N`, `Friction = 0.20 \u00D7 ${f(4000 * cd(15))} = ${f(.2 * 4000 * cd(15))} N`, `Weight along the track = mg sin15\u00B0 = ${f(4000 * sd(15))} N`, `F = ${f(4000 * sd(15))} + ${f(.2 * 4000 * cd(15))} = ${f(4000 * sd(15) + .2 * 4000 * cd(15))} N`]),
  W_('Mission 27 \u2013 The Counterweight Trap', 'A 500 kg platform hangs over Incog, balanced by a 300 kg counterweight.', mk.atwood.a(500, 300, 'Platform', 'Counterweight'),
    d => [`Driving force = (500 \u2212 300) \u00D7 10 = ${f(2000)} N`, `Acceleration = 2000 / (500 + 300) = ${f(2.5)} m/s\u00B2`, `Tension: T \u2212 300 \u00D7 10 = 300 \u00D7 2.5, so T = ${f(300 * 12.5)} N`, `Speed after 4 s = at = ${f(2.5 * 4)} m/s`]),
  W_('Mission 28 \u2013 The Giant Waterwheel Handle', 'Two equal opposite 100 N forces turn a valve wheel. Double the turning effect.', mk.couple.D(100, 160, .8),
    d => [`Moment of the couple = F \u00D7 d = 100 \u00D7 0.8 = ${f(80)} N\u00B7m`, `Double the effect: 160 N\u00B7m = 100 \u00D7 d`, `d = ${f(1.6)} m`]),
  W_('Mission 29 \u2013 The Collapsing Concrete Slab', 'Incog stands on a 4 m slab with a crate. Find the left support force.', mk.beam.RA(4, [[700, 1], [8000, 2], [1500, 3]]),
    d => [`Moments about the right support: R_A \u00D7 4 = 700 \u00D7 3 + 8000 \u00D7 2 + 1500 \u00D7 1`, `R_A = ${f(2100 + 16000 + 1500)} / 4 = ${f(4900)} N`, `R_B = 10200 \u2212 4900 = ${f(5300)} N`, `Maximum bending moment (at the centre) = 4900 \u00D7 2 \u2212 700 \u00D7 1 = ${f(9100)} N\u00B7m`]),
  W_('Mission 30 \u2013 The High-Speed Hammer', 'Smash the lock with a 4 kg hammer that stops in 0.025 s.', mk.hammer.F(4, 10, .025, 1500),
    d => [`Initial momentum = 4 \u00D7 10 = ${f(40)} kg\u00B7m/s`, `Change in momentum = ${f(40)} kg\u00B7m/s (to rest)`, `Average force = 40 / 0.025 = ${f(1600)} N`, `Initial kinetic energy = \u00BD \u00D7 4 \u00D7 10\u00B2 = ${f(200)} J`])
] });
LEVELS.forEach((lv, i) => { lv.env = ['station', 'mountain', 'site', 'cavern', 'canyon', 'volcano', 'cavern', 'canyon'][i % 8]; });

LEVELS.length = 3; // the old practice levels are retired
const PI = Math.PI;
Object.assign(mk, {
  slide: { a: (m, ang, mus, muk) => Q('slide', { m, ang, mus, muk }, 'Find how fast Incog accelerates down the slope', 'a', 'm/s\u00B2', d => G * (Math.sin(rad(d.ang)) - d.muk * Math.cos(rad(d.ang))), 'ma = mg sin\u03B8 \u2212 \u03BCk mg cos\u03B8', 1) },
  lift: { T: (m, mp, v0, a) => Q('lift', { m, mp, v0, a }, 'Find the cable tension that stops the cage exactly at the exit floor', 'T', 'N', d => (d.m + d.mp) * (G - d.a), 'T \u2212 Mg = Ma with a pointing down', 1) },
  launch: { v: (m, F, s) => Q('launch', { m, F, s }, 'Find the crate speed leaving the launcher so Incog can jump it', 'v', 'm/s', d => Math.sqrt(2 * d.F * d.s / d.m), 'Work done = F \u00D7 s = \u00BDmv\u00B2', 1) },
  drop: { v: (m, h) => Q('drop', { m, h }, 'Find the impact speed to time Incog\u2019s escape', 'v', 'm/s', d => Math.sqrt(2 * G * d.h), 'v\u00B2 = 2gh (fall time = v / g)', 1) },
  flyE: { E: (I, tq, t) => Q('flyE', { I, tq, t }, 'Find the energy the wheel stores so the store can be rated', 'E', 'J', d => .5 * d.I * (d.tq / d.I * d.t) ** 2, '\u03B1 = \u03C4/I, \u03C9 = \u03B1t, E = \u00BDI\u03C9\u00B2', 1.05) }
});
Object.assign(mk.couple, { F: (d, Mreq, F0) => Q('couple', { d, Mreq, F0, mode: 'F' }, 'Find the force each hand must apply to turn the wheel', 'F', 'N', d => d.Mreq / d.d, 'Moment of a couple = F \u00D7 distance', 1.25) });
Object.assign(mk.arm, {
  cw: (Wb, xb, xc, L, label) => Q('arm', { L, loads: [[Wb, xb]], sup: { kind: 'cw', x: xc }, label }, 'Find the counterweight that balances the drawbridge', 'W', 'N', d => d.loads[0][0] * d.loads[0][1] / d.sup.x, 'Moments about the hinge must balance', 1),
  wall: (L, loads, label) => Q('arm', { L, loads, sup: { kind: 'wall' }, label }, 'Find the moment the wall support must resist', 'M', 'N\u00B7m', d => d.loads.reduce((a, l) => a + l[0] * l[1], 0), 'Moment = force \u00D7 distance, summed', 1)
});
Object.assign(mk.rope, { T2b: (m, a1, a2, load) => Q('rope', { m, ang: a1, ang2: a2, one: true, which: 1, load }, 'Find the tension in cable 2 to check its 15,000 N limit', 'T\u2082', 'N', d => d.m * G * Math.cos(rad(d.ang)) / Math.sin(rad(d.ang + d.ang2)), 'Balance horizontal and vertical forces at the junction', 1.05) });
const withData = (q, o) => (Object.assign(q.data, o), q);

/* ---------- Levels 4 and 5: twenty different situations, each used once, multi-step and hard ---------- */
Object.assign(mk, {
  proj: { v: (x_, h, ang) => Q('proj', { x: x_, h, ang }, 'Find the launch speed that lands the crate on the raft', 'v', 'm/s', d => { const a = rad(d.ang); return Math.sqrt(G * d.x * d.x / (2 * Math.cos(a) ** 2 * (d.x * Math.tan(a) + d.h))); }, 'Horizontal: x = v cos\u03B8 \u00B7 t. Vertical: \u2212h = v sin\u03B8 \u00B7 t \u2212 \u00BDgt\u00B2. Eliminate t', 1) },
  swing: { T: (m, L_, th0, sf) => Q('swing', { m, L: L_, th0, sf }, 'Find the rope rating to buy (peak tension \u00D7 safety factor)', 'T', 'N', d => d.sf * d.m * G * (3 - 2 * Math.cos(rad(d.th0))), 'Energy gives v\u00B2 = 2gL(1 \u2212 cos\u03B8). At the bottom T \u2212 mg = mv\u00B2/L. Then apply the safety factor', 1.05) },
  spring: { k: (m, v0, mu, dist, lim) => Q('spring', { m, v0, mu, dist, lim }, 'Find the spring constant that stops the crate before the solid stop', 'k', 'N/m', d => d.m * (d.v0 * d.v0 - 2 * d.mu * G * d.dist) / (d.lim * d.lim), 'Friction first slows the crate (v\u00B2 = v\u2080\u00B2 \u2212 2\u03BCgs). Then \u00BDmv\u00B2 = \u00BDkx\u00B2', 1.05) },
  loop: { x: (r, m, k) => Q('loop', { r, m, k }, 'Find the spring compression that launches the cart through the loop', 'x', 'm', d => Math.sqrt(5 * G * d.r) / Math.sqrt(d.k / d.m), 'Top of the loop: v\u00B2 = gr, so v\u00B2 = 5gr at the bottom. Spring: \u00BDkx\u00B2 = \u00BDmv\u00B2', 1.03) },
  ballistic: { v: (m, M, L_, ht) => Q('ballistic', { m, M, L: L_, ht }, 'Find the dart speed that swings the block up to the switch', 'v', 'm/s', d => (d.m + d.M) / d.m * Math.sqrt(2 * G * d.ht), 'The switch is at height h = L(1 \u2212 cos\u03B8). Energy in the swing, then momentum in the collision', 1.03) },
  chase: { a: (gap, vk, ak, T) => Q('chase', { gap, vk, ak, T }, 'Find the acceleration so the car catches the cart at the crossing', 'a', 'm/s\u00B2', d => 2 * (d.gap + d.vk * d.T + .5 * d.ak * d.T * d.T) / (d.T * d.T), 'Both vehicles obey s = ut + \u00BDat\u00B2, and the cart is accelerating too', 1.04) },
  tackle: { F: (W, Wb, n, eta) => Q('machine', { skin: 'pulley', W, Wb, n, eta, need: (W + Wb) / (n * eta) }, 'Find the pull needed to raise the gate', 'F', 'N', d => (d.W + d.Wb) / (d.n * d.eta), 'The lower block is lifted too: effort = (load + block) \u00F7 (n \u00D7 efficiency)', 1.05) },
  winch: { P: (m, h, t, eta) => Q('machine', { skin: 'winch', m, h, t, eta, need: m * (G + 2 * h / (t * t)) * (2 * h / t) / eta }, 'Find the peak motor power needed to lift the crate on time', 'P', 'W', d => d.m * (G + 2 * d.h / (d.t * d.t)) * (2 * d.h / d.t) / d.eta, 'a = 2h/t\u00B2, v = at at the end, F = m(g + a), P = Fv \u00F7 efficiency', 1.05) },
  drum: { v: (L_, ang, k, name) => Q('slope', { m: 80, h: L_ * Math.sin(rad(ang)), ang, k, name }, 'Find the ball speed at the bottom to time your jump', 'v', 'm/s', d => Math.sqrt(2 * G * d.h / (1 + d.k)), 'h = L sin\u03B8. Energy: mgh = \u00BDmv\u00B2 + \u00BDI\u03C9\u00B2 with I = (2/5)mr\u00B2 for a solid sphere', 1) },
  raft: { m: (l_, b, th, mr, mi, fb) => Q('gauge', { skin: 'raft', l: l_, b, th, mr, mi, fb, A: l_ * b, mode: 'le', need: 1000 * l_ * b * (th - fb) - mr - mi }, 'Find the largest cargo load the raft can carry', 'm', 'kg', d => d.need, 'Keep the freeboard: buoyancy at the allowed draught = raft + Incog + cargo weight', .97) },
  hyd: { F: (W, d1, d2, lr, eta) => Q('machine', { skin: 'hydraulic', W, d1, d2, lr, eta, need: W * (d1 / d2) ** 2 / (lr * eta) }, 'Find the force on the lever needed to lift the car', 'F', 'N', d => d.W * (d.d1 / d.d2) ** 2 / (d.lr * d.eta), 'Pascal: F\u2081/A\u2081 = W/A\u2082. Then the lever ratio and the efficiency', 1.05) },
  jack: { F: (W, lead, rm, mu, R) => { const eff = (a, b) => Math.tan(Math.atan(a / (2 * Math.PI * b))) / Math.tan(Math.atan(a / (2 * Math.PI * b)) + Math.atan(mu)); return Q('machine', { skin: 'screw', W, lead, rm, mu, R, need: W * lead / (2 * Math.PI * R * eff(lead, rm)) }, 'Find the handle force needed to raise the car', 'F', 'N', d => d.need, 'tan\u03BB = lead/(2\u03C0r), tan\u03C6 = \u03BC, efficiency = tan\u03BB / tan(\u03BB+\u03C6), effort \u00D7 2\u03C0R = W \u00D7 lead \u00F7 \u03B7', 1.05); } },
  capstan: { F: (rho, cd, A, vc, mu, turns) => { const T2 = .5 * rho * cd * A * vc * vc; return Q('machine', { skin: 'capstan', T2, cd, area: A, vc, mu, turns, need: T2 * Math.exp(-mu * turns * 2 * Math.PI) }, 'Find the holding force that stops the rope slipping', 'F', 'N', d => d.need, 'Drag = \u00BD\u03C1C\u1D05Av\u00B2, then the capstan equation T_load = T_hold e^(\u03BC\u03B8)', 1.05); } },
  boat: { th: (w, vc, vb, off, dock) => Q('boat', { w, vc, vb, off, dock }, 'Find the heading that lands the boat at the dock upstream', '\u03B8', '\u00B0', d => { const ph = Math.atan(d.off / d.w); return deg(ph + Math.asin(d.vc / d.vb / Math.sqrt(1 + (d.off / d.w) ** 2))); }, 'Net drift must be \u2212D: (v_c \u2212 v_b sin\u03B8) \u00D7 w/(v_b cos\u03B8) = \u2212D. Write it as sin\u03B8 \u2212 (D/w) cos\u03B8 = v_c/v_b', 1) },
  shm: { T: (m, mi, sag) => Q('shm', { m, mi, sag }, 'Find the period with Incog aboard so he jumps at the crest', 'T', 's', d => 2 * Math.PI * Math.sqrt((d.m + d.mi) / (d.m * G / d.sag)), 'k from the empty sag: k = mg/sag. Then T = 2\u03C0\u221A((m + m_Incog)/k)', 1) },
  rail: { g: (L1, L2, al, T0, T1) => Q('gauge', { skin: 'rail', L1, L2, al, T0, T1, mode: 'ge', need: al * (T1 - T0) * (L1 + L2) * 1000 }, 'Find the joint gap needed between the two rails', 'gap', 'mm', d => d.need, 'Both rails are fixed at the far ends, so the joint gap must absorb \u03B1\u0394T(L\u2081 + L\u2082)', 1.05) },
  rod: { dL: (F, Ls, ds, La, da) => Q('gauge', { skin: 'stretch', F, L: Ls, dia: ds, L2: La, dia2: da, mode: 'eq', need: (F * Ls / (Math.PI * (ds / 2000) ** 2 * 200e9) + F * La / (Math.PI * (da / 2000) ** 2 * 70e9)) * 1000 }, 'Find the total stretch so the limit switch can be set', '\u0394L', 'mm', d => d.need, 'Series rods carry the same force: \u0394L = FL\u2081/(A\u2081E\u2081) + FL\u2082/(A\u2082E\u2082)', 1) },
  circuit: { R: (V, mot, fuse) => { const Rm = 1 / mot.reduce((a, r) => a + 1 / r, 0); return Q('gauge', { skin: 'circuit', V, mot, Rm, fuse, mode: 'ge', need: V / fuse - Rm }, 'Find the series resistor that keeps the current under the fuse rating', 'R', '\u03A9', d => d.need, 'Combine the parallel motors first: 1/R_p = \u03A3 1/R. Then R = V/I \u2212 R_p', 1.04); } },
  survey: { w: (d12, al, be) => Q('gauge', { skin: 'plank', d12, al, be, mode: 'ge', need: d12 * Math.tan(rad(al)) / (Math.tan(rad(be)) - Math.tan(rad(al))) }, 'Find the plank length needed to reach the flag bank', 'L', 'm', d => d.need, 'h = x tan\u03B2 and h = (x + d) tan\u03B1. Subtract to find x', 1.02) },
  dam: { F: (h, w) => Q('gauge', { skin: 'dam', h, w, mode: 'ge', need: 1000 * G * h * h * w / 6 / 1000 }, 'Find the strut force at the top that stops the gate opening', 'F', 'kN', d => d.need, 'Total force \u00BD\u03C1gh\u00B2w acts h/3 above the hinge. Take moments about the hinge', 1.05) }
});
LEVELS.push({ name: "Survival Missions IV", topic: "Motion, energy & machines", quests: [
  W_('Mission 31 \u2013 The Canyon Cannon', 'Fire the crate across a 55 m canyon onto a raft 8 m below. Aim: 37\u00B0.', mk.proj.v(55, 8, 37),
    d => { const a = rad(37), v = Math.sqrt(G * 55 * 55 / (2 * Math.cos(a) ** 2 * (55 * Math.tan(a) + 8))); return [`Horizontal: x = v cos37\u00B0 \u00B7 t, so t = 55 / (v cos37\u00B0)`, `Vertical (the raft is 8 m lower): \u22128 = 55 tan37\u00B0 \u2212 g \u00B7 55\u00B2 / (2 v\u00B2 cos\u00B237\u00B0)`, `v\u00B2 = g x\u00B2 / [2 cos\u00B237\u00B0 (x tan37\u00B0 + 8)] = 10 \u00D7 3025 / [2 \u00D7 ${f(Math.cos(a) ** 2, 4)} \u00D7 ${f(55 * Math.tan(a) + 8, 2)}] = ${f(v * v, 1)}`, `v = ${f(v, 2)} m/s, flight time = ${f(55 / (v * Math.cos(a)), 2)} s`]; }),
  W_('Mission 32 \u2013 The Vine Swing', 'An 85 kg Incog swings 70\u00B0 across the chasm. Buy a rope with a 1.5 safety factor.', mk.swing.T(85, 7.5, 70, 1.5),
    d => { const v2 = 2 * G * 7.5 * (1 - Math.cos(rad(70))), T = 850 + 85 * v2 / 7.5; return [`Speed at the bottom: v\u00B2 = 2gL(1 \u2212 cos70\u00B0) = ${f(v2, 2)}, so v = ${f(Math.sqrt(v2), 2)} m/s`, `At the lowest point: T \u2212 mg = mv\u00B2/L, so T = 850 + 85 \u00D7 ${f(v2, 2)} / 7.5 = ${f(T, 1)} N`, `Rope rating = 1.5 \u00D7 ${f(T, 1)} = ${f(1.5 * T, 1)} N`]; }),
  W_('Mission 33 \u2013 The Buffer Stop', 'A 20 kg crate at 9 m/s crosses 6 m of rough track, then hits the buffer spring.', mk.spring.k(20, 9, .25, 6, .5),
    d => [`Friction on the rough track: v\u00B2 = v\u2080\u00B2 \u2212 2\u03BCgs = 81 \u2212 2 \u00D7 0.25 \u00D7 10 \u00D7 6 = ${f(51)}`, `Speed at the spring: v = ${f(Math.sqrt(51), 3)} m/s`, `Energy: \u00BDmv\u00B2 = \u00BDkx\u00B2, so k = 20 \u00D7 51 / 0.25 = ${f(4080)} N/m`, `Peak force on the wall = kx = ${f(2040)} N`]),
  W_('Mission 34 \u2013 The Loop of Doom', 'A spring launches the 120 kg cart (k = 40,000 N/m). How far must you compress it?', mk.loop.x(6, 120, 40000),
    d => [`Top of the loop: track force zero, so v\u1D1B\u00B2 = gr = ${f(60)}`, `Energy bottom to top: v\u00B2 = v\u1D1B\u00B2 + 4gr = 5gr = ${f(300)}, so v = ${f(Math.sqrt(300), 2)} m/s`, `Spring: \u00BDkx\u00B2 = \u00BDmv\u00B2, so x = v\u221A(m/k) = ${f(Math.sqrt(300), 2)} \u00D7 \u221A(120/40000)`, `x = ${f(Math.sqrt(300) * Math.sqrt(120 / 40000), 4)} m`]),
  W_('Mission 35 \u2013 The Ballistic Lock', 'A 30 g dart must swing a 2.52 kg block 60\u00B0 up on a 1.5 m rope to hit the switch.', mk.ballistic.v(.03, 2.52, 1.5, .75),
    d => [`Switch height h = L(1 \u2212 cos60\u00B0) = 1.5 \u00D7 0.5 = ${f(.75)} m`, `Swing: V = \u221A(2gh) = \u221A15 = ${f(Math.sqrt(15), 3)} m/s`, `Collision: m v = (m + M) V, so v = 2.55 \u00D7 ${f(Math.sqrt(15), 3)} / 0.03 = ${f(2.55 * Math.sqrt(15) / .03, 1)} m/s`]),
  W_('Mission 36 \u2013 The Rescue Chase', 'The runaway cart is also speeding up. Catch it before the crossing closes!', mk.chase.a(60, 8, .5, 10),
    d => [`Cart: s = 60 + 8t + \u00BD(0.5)t\u00B2 = 60 + 80 + 25 = ${f(165)} m at t = 10 s`, `Car: \u00BD a (10)\u00B2 = 165, so a = ${f(3.3)} m/s\u00B2`, `The car's speed at the crossing = ${f(33)} m/s; the cart's = ${f(13)} m/s`]),
  W_('Mission 37 \u2013 The Block and Tackle', 'Raise the 4,800 N gate. The six-rope lower block weighs 240 N too.', mk.tackle.F(4800, 240, 6, .8),
    d => [`Load on the rope system = 4800 + 240 = ${f(5040)} N`, `Ideal effort = 5040 / 6 = ${f(840)} N`, `With 80% efficiency: F = 840 / 0.8 = ${f(1050)} N`]),
  W_('Mission 38 \u2013 The Cargo Winch', 'Lift the 300 kg crate 12 m in 8 s from rest. Size the motor for its peak power.', mk.winch.P(300, 12, 8, .75),
    d => [`Constant acceleration: a = 2h/t\u00B2 = 24/64 = ${f(.375, 3)} m/s\u00B2`, `Speed at the top: v = at = ${f(3)} m/s`, `Cable force: F = m(g + a) = 300 \u00D7 10.375 = ${f(3112.5)} N`, `Peak output power = Fv = ${f(9337.5)} W, so motor input = 9337.5 / 0.75 = ${f(12450)} W`]),
  W_('Mission 39 \u2013 The Rolling Sphere', 'A solid steel sphere rolls down a 5 m ramp at 28\u00B0. Time your jump!', mk.drum.v(5, 28, .4, 'SPHERE'),
    d => { const h = 5 * Math.sin(rad(28)); return [`Height: h = L sin28\u00B0 = ${f(h, 3)} m`, `Solid sphere: I = (2/5)mr\u00B2, so the rotational energy = (1/5)mv\u00B2`, `mgh = (7/10)mv\u00B2, so v = \u221A(10gh/7) = \u221A${f(10 * G * h / 7, 2)} = ${f(Math.sqrt(10 * G * h / 7), 3)} m/s`]; }),
  W_('Mission 40 \u2013 The Floating Raft', 'Incog (70 kg) rides the raft and must keep 5 cm of freeboard. How much cargo?', mk.raft.m(3, 2, .3, 400, 70, .05),
    d => [`Allowed draught = 0.30 \u2212 0.05 = ${f(.25)} m`, `Buoyancy = 1000 \u00D7 10 \u00D7 (3 \u00D7 2 \u00D7 0.25) = ${f(15000)} N`, `Raft + Incog = 4000 + 700 = ${f(4700)} N`, `Cargo weight = ${f(10300)} N, so the load = ${f(1030)} kg`])
] });
LEVELS.push({ name: "Survival Missions V", topic: "Materials, fields & the final dam", quests: [
  W_('Mission 41 \u2013 The Hydraulic Press', 'A lever (5:1, 85% efficient) drives a 40 mm piston lifting a 14,400 N car on a 240 mm piston.', mk.hyd.F(14400, 40, 240, 5, .85),
    d => [`Piston force: F\u2081 = W (d\u2081/d\u2082)\u00B2 = 14400 / 36 = ${f(400)} N`, `Lever ideal effort = 400 / 5 = ${f(80)} N`, `With 85% efficiency: F = 80 / 0.85 = ${f(80 / .85, 1)} N`]),
  W_('Mission 42 \u2013 The Screw Jack', 'Raise the car with a screw jack. Thread friction matters!', mk.jack.F(12000, .008, .015, .12, .4),
    d => { const lam = Math.atan(.008 / (2 * PI * .015)), phi = Math.atan(.12), eta = Math.tan(lam) / Math.tan(lam + phi); return [`Lead angle: tan\u03BB = 0.008 / (2\u03C0 \u00D7 0.015) = ${f(Math.tan(lam), 4)}, \u03BB = ${f(deg(lam), 2)}\u00B0`, `Friction angle: \u03C6 = atan(0.12) = ${f(deg(phi), 2)}\u00B0`, `Efficiency \u03B7 = tan\u03BB / tan(\u03BB + \u03C6) = ${f(eta, 4)}`, `F \u00D7 2\u03C0R = W \u00D7 lead / \u03B7, so F = ${f(12000 * .008 / (2 * PI * .4 * eta), 2)} N`]; }),
  W_('Mission 43 \u2013 The Bollard Rope', 'A current drags the ship. Hold it with a rope wrapped 2.5 turns round the post.', mk.capstan.F(1000, .8, 6, 2.5, .22, 2.5),
    d => [`Water drag = \u00BD\u03C1C\u1D05Av\u00B2 = \u00BD \u00D7 1000 \u00D7 0.8 \u00D7 6 \u00D7 6.25 = ${f(15000)} N`, `\u03B8 = 2.5 turns = ${f(5 * PI, 3)} rad, so \u03BC\u03B8 = ${f(.22 * 5 * PI, 3)}`, `T_hold = 15000 \u00D7 e^(\u2212${f(.22 * 5 * PI, 3)}) = ${f(15000 * Math.exp(-.22 * 5 * PI), 1)} N`]),
  W_('Mission 44 \u2013 The River Crossing', 'The dock is 30 m UPSTREAM of the start. Boat 5 m/s, current 3 m/s, river 80 m.', mk.boat.th(80, 3, 5, 30, 4),
    d => { const ph = Math.atan(30 / 80), th = ph + Math.asin(.6 / Math.sqrt(1 + (30 / 80) ** 2)); return [`Net drift must be \u221230 m: (3 \u2212 5 sin\u03B8) \u00D7 80 / (5 cos\u03B8) = \u221230`, `Rearrange: sin\u03B8 \u2212 0.375 cos\u03B8 = 0.6`, `\u221A(1 + 0.375\u00B2) sin(\u03B8 \u2212 \u03C6) = 0.6 with \u03C6 = atan(0.375) = ${f(deg(ph), 2)}\u00B0`, `\u03B8 = ${f(deg(ph), 2)}\u00B0 + ${f(deg(Math.asin(.6 / Math.sqrt(1 + .375 ** 2))), 2)}\u00B0 = ${f(deg(th), 2)}\u00B0`]; }),
  W_('Mission 45 \u2013 The Spring Platform', 'A 180 kg platform sags 20 cm. Incog (70 kg) steps on. Jump when it is highest.', mk.shm.T(180, 70, .2),
    d => [`Spring constant: k = mg / sag = 1800 / 0.2 = ${f(9000)} N/m`, `Period with Incog: T = 2\u03C0\u221A((180 + 70)/9000) = ${f(2 * PI * Math.sqrt(250 / 9000), 4)} s`, `First crest after starting upward at T/4 = ${f(2 * PI * Math.sqrt(250 / 9000) / 4, 3)} s`]),
  W_('Mission 46 \u2013 The Summer Rails', 'Two rails (24 m and 18 m), fixed at their far ends, meet at one joint. 8\u00B0C to 62\u00B0C.', mk.rail.g(24, 18, 12e-6, 8, 62),
    d => [`\u0394T = 62 \u2212 8 = ${f(54)}\u00B0C`, `Each rail grows toward the joint: \u0394L = \u03B1 L \u0394T`, `Total = 12\u00D710\u207B\u2076 \u00D7 54 \u00D7 (24 + 18) = ${f(12e-6 * 54 * 42, 5)} m = ${f(12e-6 * 54 * 42 * 1000, 2)} mm`]),
  W_('Mission 47 \u2013 The Hanging Rods', 'A 20 kN load hangs from a steel rod joined to an aluminium rod. Find the total stretch.', mk.rod.dL(20000, 6, 10, 4, 12),
    d => { const s1 = 20000 * 6 / (PI * .005 ** 2 * 200e9) * 1000, s2 = 20000 * 4 / (PI * .006 ** 2 * 70e9) * 1000; return [`Steel: \u0394L = FL/(AE) = 20000 \u00D7 6 / (${f(PI * .005 ** 2 * 1e6, 2)}\u00D710\u207B\u2076 \u00D7 200\u00D710\u2079) = ${f(s1, 3)} mm`, `Aluminium: \u0394L = 20000 \u00D7 4 / (${f(PI * .006 ** 2 * 1e6, 2)}\u00D710\u207B\u2076 \u00D7 70\u00D710\u2079) = ${f(s2, 3)} mm`, `Total \u0394L = ${f(s1 + s2, 2)} mm`]; }),
  W_('Mission 48 \u2013 The Overloaded Motors', 'Three motors (12 \u03A9, 12 \u03A9, 6 \u03A9) in parallel on 48 V with a 4 A fuse. Add a resistor.', mk.circuit.R(48, [12, 12, 6], 4),
    d => [`Parallel motors: 1/R\u209A = 1/12 + 1/12 + 1/6 = ${f(1 / 3, 4)}, so R\u209A = ${f(3)} \u03A9`, `Total resistance needed = V / I = 48 / 4 = ${f(12)} \u03A9`, `Series resistor R = 12 \u2212 3 = ${f(9)} \u03A9`, `Motor currents: 1 A, 1 A and 2 A (12 V across each)`]),
  W_('Mission 49 \u2013 The Gorge Survey', 'The flag on the far bank is seen at 20\u00B0 from P1 and 35\u00B0 from P2, 25 m nearer.', mk.survey.w(25, 20, 35),
    d => { const x_ = 25 * Math.tan(rad(20)) / (Math.tan(rad(35)) - Math.tan(rad(20))); return [`Let the gap from P2 be x and the flag height h: h = x tan35\u00B0 and h = (x + 25) tan20\u00B0`, `x (tan35\u00B0 \u2212 tan20\u00B0) = 25 tan20\u00B0`, `x = 25 \u00D7 ${f(Math.tan(rad(20)), 4)} / (${f(Math.tan(rad(35)), 4)} \u2212 ${f(Math.tan(rad(20)), 4)}) = ${f(x_, 2)} m`, `Flag height h = ${f(x_ * Math.tan(rad(35)), 2)} m`]; }),
  W_('Mission 50 \u2013 The Dam Gate', 'The gate (4 m deep, 5 m wide) is hinged at the bottom. Find the strut force at the top.', mk.dam.F(4, 5),
    d => [`Total water force F = \u00BD\u03C1gh\u00B2w = \u00BD \u00D7 1000 \u00D7 10 \u00D7 16 \u00D7 5 = ${f(400)} kN`, `It acts h/3 = ${f(4 / 3, 3)} m above the hinge`, `Moments about the hinge: P \u00D7 4 = 400 \u00D7 1.333`, `P = ${f(1000 * 10 * 16 * 5 / 6 / 1000, 2)} kN`])
] });
LEVELS.forEach((lv, i) => { lv.env = ['station', 'mountain', 'site', 'cavern', 'volcano'][i]; lv.sky = lv.sky || ['#14215e', '#7a3fa0']; });
