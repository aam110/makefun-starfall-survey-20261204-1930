# STARFALL SURVEY — 6 sectors, 6 planets, 9 anomalies, 30 systems

[![make.fun bounty](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/aam110/makefun-starfall-survey-20261204-1930/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/aam110/makefun-starfall-survey-20261204-1930/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

Fly the survey vessel **SSV STARFALL** across a six-sector campaign and chart
every world, anomaly and asteroid belt before your fuel runs out.

## The game

- **6 named sectors** — Velmora Drift, Ashan Reach, Kestrel Belt, Thorn Nebula,
  Emerald Shoals, The Pale Gate — each with its own nebula palette, planet,
  moon, anomalies and hazard cloud.
- **6 named planets** with distinct colours and survey values: Velmora (ocean),
  Thaleen (ice), Kestrel Prime (desert), Orruk (volcanic), Mirelle (jungle),
  Sable (gas giant).
- **9 named anomalies** — Whisper Signal, Echo Monolith, Void Bloom, Derelict
  Ark, Ghost Comet, Ancient Beacon, Singing Ring, Frozen Light, The Hollow Star.
- **Waypoint Halcyon** station (dock to refuel and repair) and the 70-rock
  **Kestrel Belt** (mine ore with the drill).
- **30 countable systems** in total: 6 sectors + 6 planets + 9 anomalies +
  1 station + 1 belt + 4 resources + 3 gadgets, all named in the HUD and legend.

## How to play

- **WASD / arrows** — thrust (with drift); **SHIFT** — boost.
- **E** — scan / survey the nearest body in range (planet, moon, anomaly).
- **F** — dock at Waypoint Halcyon to refuel and patch the hull.
- **M** — mine the nearest asteroid in the belt (+6 ore).
- **Click** — fly to a spot and survey or mine what is there.
- **1–6** — jump to a sector. **N** — next sector after completing one.
- **ESC** — pause. **R** — refit after a failed run.

Fuel drains on every thrust, hazards eat hull, and a sector is won by
finishing all 5 objectives: survey the planet, chart the moon, mine 20 ore,
scan an anomaly, chart both anomalies. Run out of fuel or hull and the
survey ends.

## Files

- `game/index.html` — the page (1280×480 canvas)
- `game/src/rng.js` — deterministic seeded random numbers (fixed seeds)
- `game/src/data.js` — sectors, planets, anomalies, gadgets, objectives
- `game/src/render.js` — sector chart, HUD, minimap, log, results screen
- `game/src/game.js` — state, input, survey/mine/dock rules, win/fail
- `game/style.css` — page styling

Static files only, no network, no external assets — all art is procedural
Canvas 2D. Screenshots are staged with the game's own `?shot=1..4` parameter.
