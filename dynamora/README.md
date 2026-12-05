# Dynamora (v1.0.0)
A 2D physics-mechanics adventure powered by **Incog**. Every obstacle is an engineering problem inside the world: read the scene, calculate, type the answer.

## Run locally
1. Open this folder in VS Code.
2. In the terminal: `npm start` and open http://localhost:5174
   (or use the Live Server extension on `index.html`).

## Play
Desktop: arrow keys / A D to move, Space to jump. Phone: on-screen buttons, landscape.
Installable as an app (browser menu: Install / Add to Home Screen). Works offline after the first load.

## Deploy to GitHub Pages
1. `git init && git add . && git commit -m "Dynamora v1.0.0"`
2. Create a repo on GitHub, then `git branch -M main`, `git remote add origin <repo-url>`, `git push -u origin main`
3. Repo Settings > Pages > Source: **GitHub Actions**. The workflow in `.github/workflows` publishes every push to `main`.

## Release an update
1. Change code or levels.
2. Bump `VERSION` in `sw.js` and `version` in `package.json`.
3. Commit and push. Players see an **Update** bar and get the new version on tap.

## Add content
- **New situation:** add `mk.rope(...)`, `mk.lever(...)`, `mk.brick(...)`, `mk.run(...)` or `mk.slope(...)` to a level's `quests` in `levels.js`.
- **New level:** add an object to `LEVELS` (name, topic, sky colours, quests).
- **New kind of problem:** add a helper in `levels.js` and a scene with the same name in `SCENES` in `game.js`.

## Files
`scenes.js` physics scenes, `env.js` level environments, `audio.js` synthesised sound + music, `index.html` page, `style.css` look, `levels.js` content, `game.js` engine, `sw.js`+`pwa.js`+`manifest.webmanifest` app/offline/updates, `icons/` app icons.

## 1.0.0 physics
`scenes.js` simulates each situation from the number the player types: spring-ropes that snap above their rated tension, a rigid plank driven by torque (theta'' = torque / I), Coulomb friction on the brick, a door closing in sim time, and a boulder on a slope with Incog timing his jump from the entered speed. A new kind of situation = one scene object with `init`, `step`, `draw`.

## Art pipeline (1.8.0)
Sprites are real PNG files in `assets/`. `tools/make_sprites.py` regenerates them. An artist can replace any PNG with hand-painted art of the same layout (see the docstring in that script) and the game uses it with no code changes. The world has hills, stepped ledges and rivers with bridges between missions.

## 1.0.0 gameplay update
- Closed quest gates now enforce a full-height movement boundary, including while jumping.
- Quest progress checkpoints persist after each completed quest; a health respawn returns to the end of the last completed quest rather than restarting the level.
- Enemies have larger, level-scaled HP values, visible HP labels/bars, varied monster silhouettes, and hostile projectiles.
- Negative Blaster upgrades progress −1, −2, −3, −4, −5. Division Cannon upgrades have their own progression.
- Every hit displays the arithmetic transformation and the enemy's remaining value.

## 1.0.0
Levels 4 and 5 are rebuilt: 20 different physics and maths situations (projectile, pendulum, Hooke's law, circular motion, ballistic pendulum, kinematics chase, pulley machine, power, rolling inertia, buoyancy, hydraulics, screw jack, capstan friction, vectors, SHM, thermal expansion, Young's modulus, Ohm's law, trigonometry, hydrostatics). Quest gates are solid steel blast doors. Heart pickups restore health. The canvas resizes to fill any laptop or phone screen (plus a fullscreen button).
