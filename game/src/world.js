// Sunplot Vale rules and state: soil beds, moisture that carries overnight,
// crop growth, coins, seeds and the harvest crate. No drawing, no browser.
// The frame counter (never a clock) drives particles and popups.

import {
  BED_COUNT, BED_DX, BED_DY, BED_H, BED_W, BED_X0, BED_Y0, CAN_CAPACITY, CROPS,
  DAYS_PER_SEASON, FERTILIZER_COST, START_COINS, START_SEEDS, TOTAL_DAYS,
} from './config.js';
import { rollWeather, WEATHER_CLEAR } from './weather.js';

export const EVENT_PLANT = 1;
export const EVENT_WATER = 2;
export const EVENT_HARVEST = 4;
export const EVENT_SLEEP = 8;
export const EVENT_YEAR_END = 16;
export const EVENT_CARE = 32;
export const EVENT_REFILL = 64;

export function bedRect(index) {
  const col = index % 3;
  const row = Math.floor(index / 3);
  return { x: BED_X0 + col * BED_DX, y: BED_Y0 + row * BED_DY, w: BED_W, h: BED_H };
}

export function cropStage(bed) {
  if (bed.crop < 0) return -1;
  const need = CROPS[bed.crop].days;
  const t = bed.growth / need;
  if (t >= 1) return 3;
  if (t >= 0.55) return 2;
  if (t >= 0.18) return 1;
  return 0;
}

export function createWorld(random) {
  const beds = [];
  for (let i = 0; i < BED_COUNT; i += 1) {
    beds.push({ crop: -1, growth: 0, moisture: 0.35, fertilizer: 0, aphids: false, pop: 0 });
  }
  const state = {
    beds,
    frame: 0,
    day: 1,
    coins: START_COINS,
    seeds: START_SEEDS.slice(),
    crate: [0, 0, 0, 0],
    harvestCount: 0,
    can: CAN_CAPACITY,
    tool: 0,
    seedPick: 0,
    gardener: { x: 640, y: 560, face: 1, walk: 0 },
    weather: WEATHER_CLEAR,
    particles: [],
    popups: [],
    sunset: 0,
    message: 'Plant seeds, water them, then Sleep (N) to grow overnight.',
    lastGain: 0,
  };

  function seasonIndex() {
    return Math.min(3, Math.floor((state.day - 1) / DAYS_PER_SEASON));
  }

  function reset() {
    for (const bed of beds) {
      bed.crop = -1;
      bed.growth = 0;
      bed.moisture = 0.35;
      bed.fertilizer = 0;
      bed.aphids = false;
      bed.pop = 0;
    }
    state.frame = 0;
    state.day = 1;
    state.coins = START_COINS;
    state.seeds = START_SEEDS.slice();
    state.crate = [0, 0, 0, 0];
    state.harvestCount = 0;
    state.can = CAN_CAPACITY;
    state.tool = 0;
    state.seedPick = 0;
    state.gardener = { x: 640, y: 560, face: 1, walk: 0 };
    state.weather = WEATHER_CLEAR;
    state.particles.length = 0;
    state.popups.length = 0;
    state.sunset = 0;
    state.message = 'Plant seeds, water them, then Sleep (N) to grow overnight.';
    state.lastGain = 0;
  }

  function burst(x, y, color, count, speed) {
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2;
      state.particles.push({
        x, y, vx: Math.cos(a) * speed * (0.5 + (i % 3) * 0.3), vy: Math.sin(a) * speed * 0.6 - 30,
        life: 26 + (i % 4) * 5, max: 34, color, size: 3 + (i % 3),
      });
    }
  }

  function popup(x, y, text, color) {
    state.popups.push({ x, y, text, color, life: 70 });
  }

  function actOnBed(index) {
    const bed = beds[index];
    const r = bedRect(index);
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    if (state.tool === 0) {
      if (bed.crop >= 0) { state.message = 'That bed is already planted.'; return 0; }
      if (state.seeds[state.seedPick] <= 0) { state.message = 'No seeds left — press B to buy one.'; return 0; }
      state.seeds[state.seedPick] -= 1;
      bed.crop = state.seedPick;
      bed.growth = 0;
      bed.pop = 10;
      burst(cx, cy, '#8fce6e', 8, 60);
      popup(cx, r.y - 6, CROPS[bed.crop].short + ' planted', '#3a2c1c');
      state.message = CROPS[bed.crop].name + ' planted. Water it, then Sleep.';
      return EVENT_PLANT;
    }
    if (state.tool === 1) {
      if (state.can <= 0) { state.message = 'Can is empty — click the well to refill.'; return 0; }
      state.can -= 1;
      bed.moisture = Math.min(1, bed.moisture + 0.55);
      bed.pop = 8;
      for (let i = 0; i < 16; i += 1) {
        state.particles.push({
          x: cx - 60 + (i % 8) * 16, y: r.y + 8, vx: (i % 3 - 1) * 18, vy: 90 + (i % 4) * 22,
          life: 22, max: 22, color: '#4aa3df', size: 3,
        });
      }
      state.message = 'Watered. Moisture carries overnight.';
      return EVENT_WATER;
    }
    if (state.tool === 2) {
      if (bed.crop < 0 || cropStage(bed) < 3) { state.message = 'Not ripe yet — keep it watered.'; return 0; }
      const crop = CROPS[bed.crop];
      const gain = Math.round(crop.basePrice * crop.priceMult[seasonIndex()]);
      state.coins += gain;
      state.crate[bed.crop] += 1;
      state.harvestCount += 1;
      state.lastGain = gain;
      burst(cx, cy, '#f2b93b', 14, 90);
      popup(cx, r.y - 10, '+' + gain + ' coins', '#c98f1d');
      state.message = 'Harvested ' + crop.name + ' for ' + gain + ' coins!';
      bed.crop = -1;
      bed.growth = 0;
      bed.aphids = false;
      bed.pop = 12;
      return EVENT_HARVEST;
    }
    // Care tool: spray aphids first, otherwise fertilize.
    if (bed.aphids) {
      bed.aphids = false;
      burst(cx, cy, '#bfe3f2', 12, 70);
      popup(cx, r.y - 6, 'Aphids sprayed!', '#2f7fc2');
      state.message = 'Aphids sprayed away. The crop is safe.';
      return EVENT_CARE;
    }
    if (bed.crop < 0) { state.message = 'Plant something first, then fertilize it.'; return 0; }
    if (state.coins < FERTILIZER_COST) { state.message = 'Fertilizer costs ' + FERTILIZER_COST + ' coins.'; return 0; }
    state.coins -= FERTILIZER_COST;
    bed.fertilizer = 2;
    bed.pop = 10;
    burst(cx, cy, '#f6d9a8', 10, 60);
    popup(cx, r.y - 6, 'Fertilized x1.6', '#7d5527');
    state.message = 'Fertilized! Faster growth for 2 days.';
    return EVENT_CARE;
  }

  function refillCan() {
    state.can = CAN_CAPACITY;
    state.message = 'Watering can refilled at the well.';
    return EVENT_REFILL;
  }

  function buySeed() {
    const cost = CROPS[state.seedPick].seedCost;
    if (state.coins < cost) { state.message = 'Need ' + cost + ' coins for ' + CROPS[state.seedPick].short + ' seed.'; return 0; }
    state.coins -= cost;
    state.seeds[state.seedPick] += 1;
    state.message = 'Bought 1 ' + CROPS[state.seedPick].name + ' seed.';
    return EVENT_CARE;
  }

  function sleep() {
    const season = seasonIndex();
    for (const bed of beds) {
      if (bed.aphids && bed.crop >= 0) {
        bed.crop = -1;
        bed.growth = 0;
        bed.aphids = false;
        continue;
      }
      if (bed.crop >= 0) {
        const crop = CROPS[bed.crop];
        if (bed.moisture > 0.25) {
          let rate = crop.growMult[season];
          if (bed.fertilizer > 0) rate *= 1.6;
          bed.growth = Math.min(crop.days, bed.growth + rate);
        }
        if (bed.fertilizer > 0) bed.fertilizer -= 1;
        bed.pop = 10;
      }
      bed.moisture = Math.max(0, bed.moisture - 0.22);
    }
    state.day += 1;
    state.sunset = 40;
    if (state.day > TOTAL_DAYS) return EVENT_SLEEP | EVENT_YEAR_END;
    state.weather = rollWeather(random, state);
    return EVENT_SLEEP;
  }

  function step(moveX, moveY) {
    state.frame += 1;
    const g = state.gardener;
    const speed = 4.2;
    if (moveX !== 0 || moveY !== 0) {
      g.x = Math.max(30, Math.min(1250, g.x + moveX * speed));
      g.y = Math.max(150, Math.min(560, g.y + moveY * speed));
      if (moveX !== 0) g.face = moveX;
      g.walk += 1;
    }
    if (state.sunset > 0) state.sunset -= 1;
    for (const bed of beds) if (bed.pop > 0) bed.pop -= 1;
    for (let i = state.particles.length - 1; i >= 0; i -= 1) {
      const p = state.particles[i];
      p.x += p.vx / 60;
      p.y += p.vy / 60;
      p.vy += 3.2;
      p.life -= 1;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.popups.length - 1; i >= 0; i -= 1) {
      const p = state.popups[i];
      p.y -= 0.55;
      p.life -= 1;
      if (p.life <= 0) state.popups.splice(i, 1);
    }
  }

  function score() {
    return state.coins + state.harvestCount * 5;
  }

  reset();
  return { state, reset, step, actOnBed, refillCan, buySeed, sleep, seasonIndex, score };
}
