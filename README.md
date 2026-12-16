# DOUBLE DUTY

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/a826594789/double-duty/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/a826594789/double-duty/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Every difference you find does two jobs: spend it to reveal the next one and grow your chain, or bank it to lock the pot.**

A spot-the-difference game where finding is only half the move. After each find, the FORECAST panel prices both futures in real numbers computed from live game state — quadrant, chain multiplier, next find's value, pot total, misclick loss — and you choose:

- **1 · SPEND ON REVEAL** — rings the quadrant of the nearest remaining difference for 20s, chain +1 (multiplier up to x3.5+), pot stays at risk: a misclick halves it and costs 5s.
- **2 · BANK THE POT** — locks every unbanked point into your score, +8 seconds, chain resets to x1.

## Content

- 18 illustrated scenes (Lantern Market, Harbor Dawn, Pine Village, Rooftop Cats, Candy Fair, Desert Caravan, Rainy Arcade, Snowy Station, Jungle Ruins, Neon Alley, Autumn Orchard, Star Observatory, Sakura Shrine, Coral Reef, Volcano Camp, Aurora Lake, Bookshop Lane, Clockwork Works)
- 216 differences total (12 per scene), 6 mutation types: recolor, vanish, appear, grow, flip, stripe
- ~75 drawn props per panel, scene atlas, end-of-scene reckoning, timer pressure, hint (H, -300 pts / -10s), misclick penalty, WebAudio sound, keyboard + mouse

## How to play

Click a difference in either panel (ORIGINAL or CHANGED). Then press **1** to reveal or **2** to bank. **H** hint, **A** atlas, **N** next scene after a reckoning, **R** restart scene, **M** mute.

## Run

Open `game/index.html` in a desktop browser (no network needed), or serve the `game/` folder with any static server.

Entry program: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` + `screenshots/` to the output and writes `dossier.json`.
