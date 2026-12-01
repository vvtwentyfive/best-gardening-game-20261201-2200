// Boot and the one loop for Sunplot Vale: input every frame, the world
// advances in fixed steps, the renderer paints. Screens: title, play,
// year-complete. ?shot=garden|planting|harvest|season-end stages a scene.

import { BEST_KEY, STEP, WELL } from './config.js';
import { createRandom } from './random.js';
import {
  createWorld, EVENT_CARE, EVENT_HARVEST, EVENT_PLANT, EVENT_REFILL,
  EVENT_SLEEP, EVENT_WATER, EVENT_YEAR_END, bedRect,
} from './world.js';
import {
  ACTION_BUY, ACTION_CONFIRM, ACTION_INTERACT, ACTION_NEXT_SEED,
  ACTION_RESTART, ACTION_SLEEP, createInput,
} from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SEED_SLOTS, SLEEP_BTN, TOOL_SLOTS } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261202;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off; the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, renderer.toField);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    audio.unlock();
    announce('Playing Sunplot Vale. Day 1 of Spring.');
  }

  function endYear() {
    screen = SCREEN_OVER;
    const score = world.score();
    if (score > best) {
      best = score;
      saveBest(best);
    }
    announce('Year complete. Score ' + score + '. Best ' + best + '.');
  }

  function nearestBed() {
    const g = world.state.gardener;
    let bestIndex = -1;
    let bestDist = 1e9;
    for (let i = 0; i < 6; i += 1) {
      const r = bedRect(i);
      const d = Math.hypot(g.x - (r.x + r.w / 2), g.y - (r.y + r.h / 2));
      if (d < bestDist) { bestDist = d; bestIndex = i; }
    }
    return bestDist < 260 ? bestIndex : -1;
  }

  function nearWell() {
    const g = world.state.gardener;
    return Math.hypot(g.x - (WELL.x + WELL.w / 2), g.y - (WELL.y + WELL.h / 2)) < 220;
  }

  function playEventSounds(events) {
    if (events & EVENT_PLANT) audio.pluck();
    if (events & EVENT_WATER) audio.splash();
    if (events & EVENT_HARVEST) audio.coin();
    if (events & EVENT_CARE) audio.spray();
    if (events & EVENT_REFILL) audio.splash();
    if (events & EVENT_SLEEP) audio.sleep();
  }

  function handleClicks() {
    for (const p of input.takeClicks()) {
      if (screen !== SCREEN_PLAY) continue;
      if (p.x >= SLEEP_BTN.x && p.x <= SLEEP_BTN.x + SLEEP_BTN.w && p.y >= SLEEP_BTN.y && p.y <= SLEEP_BTN.y + SLEEP_BTN.h) {
        const events = world.sleep();
        playEventSounds(events);
        if (events & EVENT_YEAR_END) endYear();
        continue;
      }
      let handled = false;
      for (let i = 0; i < 4; i += 1) {
        const s = TOOL_SLOTS[i];
        if (p.x >= s.x && p.x <= s.x + s.w && p.y >= s.y && p.y <= s.y + s.h) {
          world.state.tool = i;
          handled = true;
        }
        const sd = SEED_SLOTS[i];
        if (p.x >= sd.x && p.x <= sd.x + sd.w && p.y >= sd.y && p.y <= sd.y + sd.h) {
          world.state.seedPick = i;
          world.state.tool = 0;
          handled = true;
        }
      }
      if (handled) continue;
      if (p.x >= WELL.x && p.x <= WELL.x + WELL.w && p.y >= WELL.y - 24 && p.y <= WELL.y + WELL.h + 44) {
        playEventSounds(world.refillCan());
        continue;
      }
      for (let i = 0; i < 6; i += 1) {
        const r = bedRect(i);
        if (p.x >= r.x - 6 && p.x <= r.x + r.w + 6 && p.y >= r.y - 6 && p.y <= r.y + r.h + 34) {
          // Same-frame feel: the gardener steps to the clicked bed at once.
          const g = world.state.gardener;
          g.x = r.x + r.w / 2;
          g.y = Math.min(560, r.y + r.h + 42);
          g.walk += 4;
          playEventSounds(world.actOnBed(i));
          break;
        }
      }
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    const pick = input.takeToolPick();
    if (pick >= 0) world.state.tool = pick;
    if ((actions & ACTION_CONFIRM) && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) {
      startGame();
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    if (actions & ACTION_RESTART) { startGame(); return; }
    if (actions & ACTION_NEXT_SEED) {
      world.state.seedPick = (world.state.seedPick + 1) % 4;
      world.state.tool = 0;
    }
    if (actions & ACTION_BUY) playEventSounds(world.buySeed());
    if (actions & ACTION_INTERACT) {
      if (world.state.tool === 1 && nearWell() && world.state.can < 6) {
        playEventSounds(world.refillCan());
      } else {
        const bed = nearestBed();
        if (bed >= 0) playEventSounds(world.actOnBed(bed));
      }
    }
    if (actions & ACTION_SLEEP) {
      const events = world.sleep();
      playEventSounds(events);
      if (events & EVENT_YEAR_END) endYear();
      else announce('Day ' + world.state.day + '. ' + world.state.message);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    handleClicks();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP) {
        const move = input.move();
        world.step(move.x, move.y);
        accumulator -= STEP;
      }
      audio.birds(world.state.frame);
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, best);
  }

  announce('Sunplot Vale. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
