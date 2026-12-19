# makefun-flight-game-20261219

[![Competition](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![Rank](https://make.fun/badge/best-flight-game-20261219-1200/sslq0419-design/makefun-flight-game-20261219/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![Reward](https://make.fun/badge/best-flight-game-20261219-1200/sslq0419-design/makefun-flight-game-20261219/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)

[Bounty page on make.fun](https://make.fun/bounty/best-flight-game-20261219-1200)

## SKERRY POST — Storm Mail Flight

A complete, original flight game in a single HTML file — no dependencies,
no network, no build step. You are the mail pilot for a stormy archipelago:
fly each sortie through its gold rings in order, manage crosswind, gusts,
fuel and hull, then grease the landing on the lit strip.

**Play it:** open [`game/index.html`](game/index.html) in a desktop browser,
or run `node main.ts` (Node 22.18+) to write the game, screenshots and
`dossier.json` (via the kit's `vendor/makefun-game.ts` `buildDossier`, copied unchanged) to `/output`.

![Climbing to the next ring](screenshots/2-climbing-to-ring.png)
![Night Post sortie](screenshots/3-night-post.png)

### Features

- 6 sorties: Dawn Mail Run, Crosswind Lesson, Gull Rock Gale, Fog Bell
  Rescue, Night Post, Typhoon Edge — rising wind, gusts, rings and par times
- Live HUD: airspeed, altitude, heading, fuel, hull, wind and score, plus
  in-canvas mission, timer and next-ring panels
- Real flight feel: throttle, pitch, bank, lift, drag from gear and flaps,
  stall-speed handling, ceiling, rain and storm shake
- Gold rings in order with clean/missed scoring, destination strip with
  runway lights, graded touchdowns (greased / firm / hard / belly landing)
- Star ratings, time/fuel/hull bonuses, flight-recorder log, and a
  persistent career record (flights, landings, stars, best score)
- Keyboard (`W/S` throttle, arrows pitch/bank, `G` gear, `F` flaps,
  `P` pause) and touch drag steering, sound effects with mute

### How it works

All game logic lives in `game/index.html` (vanilla JavaScript canvas, no
libraries): a small flight model, procedural parallax islands and sea,
deterministic ring placement per mission, and a state machine for
takeoff → rings → landing → grading. `main.ts` is a thin Node entry point
that copies the game and screenshots to the output folder and writes a
deterministic `dossier.json` with the kit's `buildDossier`, so automated graders always find a fresh,
playable copy.
