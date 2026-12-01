// Screenshot scenes behind ?shot=garden|planting|harvest|season-end.
// Each stages the real world state directly (same seed, same frame), so the
// capture is exactly what the game draws in play.

import { SCREEN_OVER, SCREEN_PLAY } from './render.js';
import { WEATHER_CLEAR, WEATHER_RAIN } from './weather.js';

function setBed(world, index, crop, growth, moisture, extra) {
  const bed = world.state.beds[index];
  bed.crop = crop;
  bed.growth = growth;
  bed.moisture = moisture;
  bed.fertilizer = 0;
  bed.aphids = false;
  bed.pop = 6;
  if (extra) Object.assign(bed, extra);
}

export function stageShot(name, world) {
  const state = world.state;
  world.reset();

  if (name === 'planting') {
    state.day = 3;
    state.coins = 42;
    state.tool = 1;
    state.seedPick = 0;
    state.can = 4;
    state.weather = WEATHER_CLEAR;
    state.message = 'Watering Ember Radish — splash! Moisture carries overnight.';
    setBed(world, 0, 0, 0.1, 0.9);
    setBed(world, 1, 1, 1.6, 0.55);
    setBed(world, 2, 3, 2.4, 0.4);
    setBed(world, 3, -1, 0, 0.3);
    setBed(world, 4, 2, 2.0, 0.65);
    setBed(world, 5, -1, 0, 0.35);
    state.gardener = { x: 300, y: 350, face: 1, walk: 12 };
    for (let i = 0; i < 22; i += 1) {
      state.particles.push({
        x: 150 + (i % 9) * 22, y: 210 + (i % 4) * 12, vx: (i % 3 - 1) * 20, vy: 80 + (i % 4) * 20,
        life: 20, max: 22, color: '#4aa3df', size: 4,
      });
    }
    state.popups.push({ x: 240, y: 196, text: 'Watered!', color: '#2f7fc2', life: 60 });
    return { screen: SCREEN_PLAY, best: 0 };
  }

  if (name === 'harvest') {
    state.day = 10;
    state.coins = 118;
    state.tool = 2;
    state.seedPick = 1;
    state.can = 5;
    state.crate = [3, 2, 0, 1];
    state.harvestCount = 6;
    state.weather = WEATHER_CLEAR;
    state.message = 'Harvested Sun Tomato for 32 coins!';
    setBed(world, 0, 1, 4, 0.7);
    setBed(world, 1, 1, 4, 0.6);
    setBed(world, 2, 2, 4.5, 0.5);
    setBed(world, 3, 0, 2, 0.8);
    setBed(world, 4, 3, 2.8, 0.45);
    setBed(world, 5, -1, 0, 0.35);
    state.gardener = { x: 420, y: 350, face: 1, walk: 8 };
    state.popups.push({ x: 200, y: 186, text: '+32 coins', color: '#c98f1d', life: 66 });
    for (let i = 0; i < 14; i += 1) {
      const a = (i / 14) * Math.PI * 2;
      state.particles.push({
        x: 200 + Math.cos(a) * 26, y: 262 + Math.sin(a) * 16, vx: Math.cos(a) * 70, vy: Math.sin(a) * 40 - 30,
        life: 26, max: 30, color: '#f2b93b', size: 4,
      });
    }
    return { screen: SCREEN_PLAY, best: 0 };
  }

  if (name === 'season-end') {
    state.day = 29;
    state.coins = 186;
    state.crate = [8, 6, 3, 4];
    state.harvestCount = 21;
    state.tool = 0;
    state.seedPick = 2;
    state.can = 6;
    state.weather = WEATHER_CLEAR;
    state.message = 'Year complete — press R to play again.';
    setBed(world, 0, 2, 7, 0.6);
    setBed(world, 1, 3, 5, 0.7);
    setBed(world, 2, 0, 2, 0.5);
    setBed(world, 3, 1, 2.2, 0.55);
    setBed(world, 4, -1, 0, 0.4);
    setBed(world, 5, 3, 3.1, 0.65);
    state.gardener = { x: 640, y: 470, face: 1, walk: 0 };
    return { screen: SCREEN_OVER, best: 291 };
  }

  // Cover: mid-game garden with every growth stage on show.
  state.day = 9;
  state.coins = 86;
  state.tool = 1;
  state.seedPick = 1;
  state.can = 4;
  state.crate = [2, 1, 0, 1];
  state.harvestCount = 4;
  state.weather = WEATHER_RAIN;
  state.message = 'Summer pays best for Sun Tomato — plant what the season rewards!';
  setBed(world, 0, 0, 0.2, 0.85);
  setBed(world, 1, 1, 1.2, 0.7);
  setBed(world, 2, 2, 4.2, 0.6);
  setBed(world, 3, 1, 4, 0.75);
  setBed(world, 4, 3, 2.6, 0.5, { fertilizer: 1 });
  setBed(world, 5, 2, 6.4, 0.65);
  state.gardener = { x: 560, y: 470, face: 1, walk: 16 };
  return { screen: SCREEN_PLAY, best: 0 };
}
