# Sunplot Vale

![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)
![rank](https://make.fun/badge/best-gardening-game-20261201-2200/vvtwentyfive/best-gardening-game-20261201-2200/rank.svg)
![reward](https://make.fun/badge/best-gardening-game-20261201-2200/vvtwentyfive/best-gardening-game-20261201-2200/reward.svg)

A cozy canvas-2D gardening game for the make.fun bounty [Make the best gardening game](https://make.fun/bounty/best-gardening-game-20261201-2200). You run a small valley plot through a four-season year: plant seeds into soil beds, water them with a limited watering can, harvest ripe crops for coins, and plant what each season rewards.

## How to play

- **Move:** WASD or arrow keys. **Interact:** Space or E near a bed (or the well). **Mouse:** click a bed to use the selected tool on it, click the well to refill the can, click seed packets and tool slots to select them.
- **Tools (1–4):** 1 Plant, 2 Water, 3 Harvest, 4 Care (sprays aphids, otherwise fertilizes for 8 coins). **Q** cycles the seed packet, **B** buys one seed, **N** sleeps to the next day, **R** restarts instantly.
- **Crops pay off on different schedules:** Ember Radish ripens in 2 days, Sun Tomato in 4, Frost Kale in 5, Moon Pumpkin in 7. Soil moisture carries overnight — dry soil stalls growth, so keep beds watered. Each season pays best for its own crop (spring greens, summer fruit, autumn roots, winter hardy kale) and off-season crops grow slowly.
- **Weather:** rain waters every bed, a heatwave dries the soil, and an aphid swarm eats a planted bed unless you spray it with Care before sleeping.
- **Score:** coins banked plus 5 points per harvest. The year runs 28 days (7 per season); the year-complete screen shows your final score against the 220-point goal.

## Run it

No build step and no network needed — the game is plain static files:

```sh
node serve.ts
# open http://localhost:8080
```

To hand the entry in, run `node main.ts` (it copies `game/` and `screenshots/` to the output directory and writes `dossier.json`).

## Structure

Hand-written canvas 2D, no library or engine, one job per file under `game/src/`:

- `config.js` — crop and season tables, layout, palette
- `random.js` — fixed-seed PRNG (mulberry32) for deterministic weather rolls
- `input.js` — keyboard and mouse input
- `world.js` — beds, moisture, growth simulation, coins and inventory
- `weather.js` — rain, heatwave and aphid-swarm day events
- `render.js` — canvas drawing: garden, gardener with watering can, HUD, calendar, panels
- `audio.js` — WebAudio synth (pluck, splash, coin, birdsong)
- `shots.js` — staged `?shot=` scenes used for the screenshots
- `main.js` — boot, fixed-step loop and HUD wiring

Screenshots in `screenshots/` are real Chromium renders of this code via the local server and the `?shot=` scenes.
