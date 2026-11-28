# Lullock — the bedtime puzzle that dims you to sleep

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/suoyawangluo/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/suoyawangluo/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

A complete, original, playable web app for [make.fun](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95): one slow rotating puzzle that gradually dims and quiets and ends on a short breathing cue — a calm wind-down for an adult who plays to switch off.

## How a session goes

Turn the night wheel — drag it, or use the arrow keys — and match three dream tiles of the same kind under the moonbeam arc at the top. A match is a **lull**: the three tiles glow, chime softly, drift up and fade, and fresh tiles fade in. Each lull deepens the dusk a little and quiets the sound a little. After five lulls the wheel stills and a breathing cue closes the session: a soft circle swells for four seconds (breathe in) and lets go for six (breathe out), three breaths, then good night.

No score, no timer, no fail state, no fast action. Nothing flashes or startles.

## Play it

Serve `game/` with any static HTTP server and open `game/index.html` in desktop Chrome. No install, no network request, no library — every sound is synthesized live with the Web Audio API.

- **Drag** the wheel to turn it, or **← →** to nudge it
- **M** toggles sound
- **Click** to begin, and to begin again after good night

## Files

| File | Job |
| --- | --- |
| `game/index.html` | The page: a full-window canvas and a screen-reader status line |
| `game/src/main.js` | The session: title → play → breathing cue → good night, fixed-step loop |
| `game/src/config.js` | Every tuning number and colour, evening to night |
| `game/src/wheel.js` | The night wheel: tiles, rotation, the moonbeam arc, lulls |
| `game/src/render.js` | Everything drawn: sky, fireflies, wheel, tiles, breathing circle |
| `game/src/audio.js` | Synthesized chimes and the fading drone (Web Audio, no files) |
| `game/src/breath.js` | The closing breathing cue: 4 s in, 6 s out, 3 breaths |
| `game/src/input.js` | Pointer drag and keyboard, kept gentle |
| `game/src/random.js` | Seeded random, so a screenshot seed always lays out the same wheel |
| `main.ts` | Hands the app in: copies `game/` + `screenshots/`, writes `dossier.json` |
| `vendor/makefun-game.ts` | The dossier house's library, unchanged from the kit |

Screenshots: `?shot=start|mid|lull|end` (with `?seed=N`) puts the session straight into a deterministic moment, so the pictures in `screenshots/` are real renders of the game's own code.
