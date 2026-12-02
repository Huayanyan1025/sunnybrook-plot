# Sunnybrook Plot — a gardening game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Huayanyan1025/sunnybrook-plot/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Huayanyan1025/sunnybrook-plot/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A complete 2D gardening game for the make.fun best-gardening-game bounty.
Plant seeds, water the beds, harvest ripe crops, clear weeds and pests,
and keep the garden alive through Spring, Summer, Autumn and Winter —
12 days, 3 days per season.

## How to play

- **Plant:** pick a seed (keys 1–4, or click a seed card), then click an empty bed.
- **Water:** press W (or pick the watering can), then click a bed. Crops only grow in damp soil.
- **Harvest:** press H, then click a ripe crop. Ripe crops say HARVEST.
- **Clear:** press X, then click a bed with weeds or pests.
- **Buy seeds:** press B — a pack of 3 seeds for the selected crop costs 5 coins.
- **Pause:** P or Esc. **Restart after the game ends:** R. **Start:** Enter or click.

Crops pay off on different schedules: Carrot is fast (9s, 6 coins),
Sunflower 14s / 12 coins, Tomato 16s / 14 coins, Pumpkin slow (28s, 30 coins).
A crop pays **double in its favourite season** — Carrot in Spring,
Tomato and Sunflower in Summer, Pumpkin in Autumn. Dry soil wilts crops,
weeds choke them, pests eat them; each lost crop costs a life. You have
3 lives and a water tank that refills at the start of each day.

## Run locally

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network: `game/` is plain static files.

## Screenshots

The screenshots in `screenshots/` are real renders of the game in a
browser, staged with `?shot=start|play|harvest|end&seed=1` (see `shots.json`).

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
