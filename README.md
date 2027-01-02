# Starbound Misfits

[![Tests](https://github.com/dreamdreams77/starbound-misfits/actions/workflows/test.yml/badge.svg)](https://github.com/dreamdreams77/starbound-misfits/actions/workflows/test.yml)

An original noir, time-bending action RPG prototype that runs in the browser. A retired transit clerk, a salvage mechanic and an auditor with a conscience work their way through a city where the Registry can redact a person, a debt or a whole borough. Real-time combat with a Timeline Ribbon, chrono tricks on the scenery, evidence duels, and a Star-Die for risky moves.

Geometry, textures, music and sound are built in code. The painted faces, portraits, title art and chapter cards in `game/assets/` come from the owner's own concept art for this game.

## Running it

It is a static site with no build step.

```sh
cd game
python3 -m http.server 8080      # or: npx serve .
# open http://localhost:8080
```

Three.js 0.160 is loaded from unpkg through the import map in `index.html`, so the first load needs a network connection. Options > Graphics has High (shadows, ambient occlusion, full post-processing), Medium (the automatic choice on phones) and Low.

Controls: WASD or the left stick to move, mouse or right stick for the camera, E to interact, J attack, K heavy, 1 to 3 arts, R and F rewind and age objects, C contradiction, 4 item, Space dodge, L guard. Touch controls appear on phones.

## What's built and what's designed

| Part | State |
|---|---|
| Act I, Chapters 1 to 3 (Deneb Terminal, Penumbra, Kiln) | Built and playable, bosses and ordinary fights playtested |
| Act II, Chapters 4 to 8 (the Redacted Borough, three Old Light epochs) | Built and playable, both Saltmarch endings, bosses and fights playtested |
| Act III, Chapters 9 and 10 (the Still City, the Consolidation) and the three endings | Built and playable, bosses and fights simulated and tuned |
| Map screen, party reserve, side quests, shops, workbench, gems, duels, Star-Die, radio, New Game+ receipt | Built |

The full design document (story, cast, systems, every chapter) is a Claude Doc owned by the project lead.

## Architecture

```
game/
  index.html            screens and HUD markup, import map
  css/game.css          interface, including the brass Art Deco pass
  js/main.js            game loop, area loading, actions, scripted calls, debug hooks (window.__G.dbg)
  js/core/              state (save ledger as a base snapshot plus a diff log), input, audio (WebAudio, procedural), utils
  js/render/            engine (renderer, post-processing, camera), world (areas from data), props, models (procedural
                        characters), textures (procedural PBR maps), atmos (light volumes, steam, ground fog, set dressing)
  js/game/              combat, actors, scenes (dialogue runner and effects), ui, die (the Star-Die)
  js/data/              areas.js and ch2..ch10.js (one file per chapter: areas, places, dialogue, enemies, encounters,
                        evidence), characters, items, enemies, dialogue, chapters.js (merges the chapter files)
  js/dev/               the Auditor's view, the automated player and the fight simulator's players (loaded on demand)
tests/                  content, world, story and Auditor's view tests
tools/playtest/         headless Chromium harness for the fight simulator (not shipped with the game)
```

Saves live in localStorage under `starbound-misfits-ledger-v1`; `migrate()` in `js/core/state.js` upgrades older saves, so Act I saves carry into Act II and Act II saves into Act III.

### Rendering

The look follows the concept art: inked outlines, wet reflective ground, low mist, warm lamps against cyan plasma. Static scenery is drawn with a small modelling kit (`js/render/scenery.js`) that batches a whole block into a few meshes; street furniture is in `props1.js`, people in `figure.js` (faces painted from the concept art in `assets/faces/`), machines and beasts in `creatures.js`. The HUD icons are inline SVG (`js/game/icons.js`).

PBR materials with procedural colour, roughness and normal maps (`js/render/textures.js`), a prefiltered environment map with sodium and cyan light panels, ACES tone mapping, shadowed key light, GTAO ambient occlusion on High, bloom, and a final grade pass (split toning, S-curve, vignette, edge fringing, grain, the sepia "old light" look). `atmos.js` adds volumetric lamp cones and light pools, steam, two scrolling ground-fog layers, and a dressing pass that runs pipes, flanges, sconces, baseboards and clutter along every wall.

### Combat tuning

`js/game/combat.js` exports `BOSS` and `ORD`, the global multipliers for bosses and ordinary enemies. Each enemy can carry a `tune: { hp, dmg }`, and each encounter a `scale: { hp, dmg }`. Ordinary enemies scale with the party's level; a boss's summoned helpers keep the boss-era numbers.

## Tests

```sh
npm ci                  # playwright and three, for the tests only; the game has no build step
npm test                # or test:content, test:world, test:auditor, test:story, test:thumbs, test:pointer
CHAPTER=ch4 VERBOSE=1 npm run test:story
CHAPTER=ch4 WIDE=1 npm run test:thumbs   # the same, on a phone's buttons only; WIDE holds it sideways
```

- **pointer**: chapters 2 to 10 by somebody who only ever goes where the gold pointer says. `PICK=1` has them give the second answer to everything.
- **content**: every flag, scene, item and exit the data files mention exists.
- **world**: loads every place in the real engine, floods the floor on foot, checks that everybody and everything can be reached, then slices every solid mesh at chest height to find walls you could walk through.
- **story**: an automated player gets through the main story of all ten chapters, losing each fight once on the way. At the end, replaying the ledger from nothing has to give exactly the live state.
- **auditor**: the Auditor's view, and that it cannot touch a save.

They run on every push. Playthroughs strike enemies down rather than out-fighting them: balance is the simulator's job, below.

## The Auditor's view

A developer's view of the running game: press the backquote key (`` ` ``), tap the title seven times, or open [the live game with `?audit`](https://dreamdreams77.github.io/starbound-misfits/game/?audit). It shows the ledger as it is written and winds it back, draws the collision, triggers and reachable floor, jumps to any chapter, and lets the automated player take over at walking pace. Anything that changes the game is sandboxed and never saved. The code is in `game/js/dev/` and is only fetched when opened.

## Playtesting with the simulator

Real-time play in a headless browser runs too slowly to judge balance, so `game/js/dev/simbot.js` drives the real combat code at a fixed 30 steps a second with two scripted players: a skilled one (parries about nine in ten telegraphed attacks, uses each boss mechanic) and a weaker one (spots fewer than half the attacks, finds mechanics late).

```sh
cd tools/playtest
npm install                       # puppeteer-core, @sparticuz/chromium, three
GAME_ROOT=../../game BOSS=gienah,rigel PROF=skilled,weak SEEDS=5,13,29 node run.mjs ./tsim.mjs | python3 summ.py
GAME_ROOT=../../game ENC="under_hall,under_moths,under_auto,rest,gienah" PROF=weak SEEDS=5 node run.mjs ./tenc.mjs | python3 encsum.py /dev/stdin
```

`tsim.mjs` runs boss fights from saved states in `states/`; `tenc.mjs` runs ordinary encounters, and chains them (with `rest` for a bench) to check the state the party reaches each boss in. Results from the last pass are in the design document's playtest section. `node tools/playtest/stock.mjs gienah,rigel` (from the top folder, no extra install) runs fights with the supplies they were tuned for and with a hoarder's bag, for a skilled, a weak and a novice player, and says how long each took.
