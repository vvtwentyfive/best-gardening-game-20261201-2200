// Drawing only for Sunplot Vale: world state in, pixels out. The 1280x720
// playfield scales to fit the window; beds stay the hero with thin cream
// UI bars at the edges. Warm soil browns, leaf greens, cream UI.

import { CAN_CAPACITY, CROPS, DAYS_PER_SEASON, FIELD, FONT, PALETTE, SEASONS, SEASON_GOAL, TOOLS, WELL } from './config.js';
import { bedRect, cropStage } from './world.js';
import { WEATHER_APHID, WEATHER_HEAT, WEATHER_LABEL, WEATHER_RAIN } from './weather.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export const SLEEP_BTN = { x: 1088, y: 606, w: 152, h: 52 };
export const TOOL_SLOTS = [0, 1, 2, 3].map((i) => ({ x: 512 + i * 86, y: 606, w: 76, h: 62 }));
export const SEED_SLOTS = [0, 1, 2, 3].map((i) => ({ x: 40 + i * 106, y: 606, w: 96, h: 62 }));

function seasonOf(state) {
  return SEASONS[Math.min(3, Math.floor((state.day - 1) / DAYS_PER_SEASON))];
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function toField(clientX, clientY) {
    const ratio = window.devicePixelRatio || 1;
    return {
      x: (clientX * ratio - view.x) / view.scale,
      y: (clientY * ratio - view.y) / view.scale,
    };
  }

  function text(value, x, y, size, color, align, weight) {
    ctx.font = (weight ? weight + ' ' : '') + size + 'px ' + FONT;
    ctx.fillStyle = color;
    ctx.textAlign = align || 'left';
    ctx.fillText(value, x, y);
  }

  function roundRect(x, y, w, h, r, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
  }

  function drawPlant(cx, cy, crop, stage, pop) {
    const scale = 1 + pop * 0.012;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    if (stage === 0) {
      ctx.fillStyle = '#e8d9a8';
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath();
        ctx.ellipse(i * 14, 2, 5, 3.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = crop.leaf;
      ctx.beginPath();
      ctx.ellipse(0, -4, 4, 7, 0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === 1) {
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.lineTo(0, -10);
      ctx.stroke();
      ctx.fillStyle = crop.leaf;
      ctx.beginPath();
      ctx.ellipse(-9, -12, 10, 5, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(9, -12, 10, 5, 0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === 2) {
      ctx.fillStyle = crop.leaf;
      ctx.beginPath();
      ctx.ellipse(0, -6, 22, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(-10, -12, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(9, -8, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff6e3';
      ctx.beginPath();
      ctx.arc(0, -18, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.id === 'pumpkin') {
      ctx.fillStyle = crop.leaf;
      ctx.beginPath();
      ctx.ellipse(0, 0, 30, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(0, -4, 22, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = crop.fruitDark;
      ctx.lineWidth = 2;
      for (const dx of [-12, 0, 12]) {
        ctx.beginPath();
        ctx.ellipse(dx, -4, 6, 15, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#5b7a3a';
      ctx.fillRect(-2, -24, 5, 7);
    } else if (crop.id === 'kale') {
      ctx.fillStyle = crop.fruitDark;
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 13, -8 + Math.sin(a) * 6, 11, 7, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(0, -10, 9, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = crop.leaf;
      ctx.beginPath();
      ctx.ellipse(0, -8, 24, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
      for (const [dx, dy, r] of [[-13, -6, 8], [11, -12, 9], [1, 2, 7]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.beginPath();
        ctx.arc(dx - 2, dy - 3, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = crop.fruit;
      }
    }
    ctx.restore();
  }

  function drawBed(state, index) {
    const bed = state.beds[index];
    const r = bedRect(index);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(r.x - 6, r.y - 6, r.w + 12, r.h + 12);
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4);
    ctx.fillStyle = bed.moisture > 0.5 ? PALETTE.soilWet : PALETTE.soil;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = PALETTE.soilDark;
    ctx.lineWidth = 3;
    for (let i = 1; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(r.x + 8, r.y + i * (r.h / 4));
      ctx.lineTo(r.x + r.w - 8, r.y + i * (r.h / 4));
      ctx.stroke();
    }
    if (bed.crop >= 0) {
      const crop = CROPS[bed.crop];
      const stage = cropStage(bed);
      for (let i = 0; i < 5; i += 1) {
        drawPlant(r.x + 38 + i * 56, r.y + 44, crop, stage, bed.pop);
        drawPlant(r.x + 38 + i * 56, r.y + 96, crop, stage, bed.pop);
      }
      if (stage === 3) {
        ctx.fillStyle = PALETTE.gold;
        ctx.beginPath();
        ctx.arc(r.x + r.w - 16, r.y + 14, 9, 0, Math.PI * 2);
        ctx.fill();
        text('!', r.x + r.w - 16, r.y + 19, 14, PALETTE.ink, 'center', 'bold');
      }
      if (bed.aphids) {
        ctx.fillStyle = '#2e2e2e';
        for (let i = 0; i < 10; i += 1) {
          ctx.beginPath();
          ctx.arc(r.x + 30 + (i * 53) % 240, r.y + 26 + (i * 37) % 80, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        text('APHIDS!', r.x + r.w / 2, r.y + 18, 15, PALETTE.danger, 'center', 'bold');
      }
    } else {
      text('empty bed', r.x + r.w / 2, r.y + r.h / 2 + 5, 16, 'rgba(255,246,227,0.55)', 'center');
    }
    // Moisture meter under the bed.
    ctx.fillStyle = 'rgba(58,44,28,0.75)';
    ctx.fillRect(r.x, r.y + r.h + 10, r.w, 9);
    ctx.fillStyle = PALETTE.water;
    ctx.fillRect(r.x + 1, r.y + r.h + 11, (r.w - 2) * bed.moisture, 7);
    text('moisture', r.x + 2, r.y + r.h + 30, 11, PALETTE.cream, 'left');
    if (bed.fertilizer > 0) text('fertilized', r.x + r.w - 2, r.y + r.h + 30, 11, PALETTE.gold, 'right', 'bold');
  }

  function drawGardener(state) {
    const g = state.gardener;
    const bob = Math.sin(g.walk * 0.5) * 2;
    ctx.save();
    ctx.translate(g.x, g.y + bob);
    ctx.scale(g.face, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(0, 26, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5b7fa6';
    ctx.fillRect(-9, 8, 7, 18);
    ctx.fillRect(3, 8, 7, 18);
    ctx.fillStyle = '#c95f3d';
    ctx.fillRect(-13, -14, 26, 24);
    ctx.fillStyle = '#f2c79b';
    ctx.beginPath();
    ctx.arc(0, -24, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8c85a';
    ctx.fillRect(-16, -33, 32, 6);
    ctx.fillRect(-9, -42, 18, 10);
    // Watering can in hand, tilted while the Water tool is selected.
    const tilt = state.tool === 1 ? 0.5 : 0.08;
    ctx.save();
    ctx.translate(16, 2);
    ctx.rotate(tilt);
    ctx.fillStyle = PALETTE.waterDark;
    ctx.fillRect(0, -6, 20, 16);
    ctx.fillStyle = PALETTE.water;
    ctx.fillRect(2, -4, 16, 6);
    ctx.strokeStyle = PALETTE.waterDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(20, 2);
    ctx.lineTo(30, -4);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  function drawWell() {
    const w = WELL;
    ctx.fillStyle = '#9a8f7d';
    ctx.fillRect(w.x, w.y + 30, w.w, w.h - 30);
    ctx.fillStyle = '#7d7466';
    ctx.fillRect(w.x, w.y + 30, w.w, 12);
    ctx.fillStyle = PALETTE.waterDark;
    ctx.fillRect(w.x + 18, w.y + 48, w.w - 36, 22);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(w.x + 8, w.y, 10, 34);
    ctx.fillRect(w.x + w.w - 18, w.y, 10, 34);
    ctx.fillStyle = PALETTE.danger;
    ctx.beginPath();
    ctx.moveTo(w.x - 6, w.y + 4);
    ctx.lineTo(w.x + w.w / 2, w.y - 22);
    ctx.lineTo(w.x + w.w + 6, w.y + 4);
    ctx.closePath();
    ctx.fill();
    text('WELL', w.x + w.w / 2, w.y + w.h + 22, 15, PALETTE.cream, 'center', 'bold');
    text('click: refill can', w.x + w.w / 2, w.y + w.h + 40, 12, PALETTE.cream, 'center');
  }

  function drawTopBar(state) {
    const season = seasonOf(state);
    const dayOfSeason = ((state.day - 1) % DAYS_PER_SEASON) + 1;
    ctx.fillStyle = PALETTE.cream;
    ctx.fillRect(0, 0, FIELD.width, 74);
    ctx.fillStyle = season.accent;
    ctx.fillRect(0, 70, FIELD.width, 4);
    text('Sunplot Vale', 24, 32, 26, PALETTE.ink, 'left', 'bold');
    text(season.name + ' · Day ' + dayOfSeason + ' of ' + DAYS_PER_SEASON + ' · ' + season.tagline, 24, 58, 16, PALETTE.muted, 'left');
    // Mini calendar strip: 7 dots for this season.
    for (let i = 0; i < DAYS_PER_SEASON; i += 1) {
      ctx.beginPath();
      ctx.arc(330 + i * 22, 26, 8, 0, Math.PI * 2);
      ctx.fillStyle = i < dayOfSeason ? season.accent : PALETTE.creamDark;
      ctx.fill();
      ctx.strokeStyle = PALETTE.muted;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    text('calendar', 330, 52, 11, PALETTE.muted, 'left');
    // Coins top-center.
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(FIELD.width / 2 - 52, 30, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.goldDark;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(String(state.coins) + ' coins', FIELD.width / 2 - 32, 39, 26, PALETTE.ink, 'left', 'bold');
    text('Goal: ' + SEASON_GOAL + ' pts by year end · Score ' + (state.coins + state.harvestCount * 5), FIELD.width / 2, 62, 14, PALETTE.muted, 'center');
    text(WEATHER_LABEL[state.weather], FIELD.width - 24, 32, 17, PALETTE.ink, 'right', 'bold');
    text('Year day ' + Math.min(state.day, 28) + ' / 28', FIELD.width - 24, 56, 14, PALETTE.muted, 'right');
  }

  function drawBottomBar(state) {
    ctx.fillStyle = PALETTE.cream;
    ctx.fillRect(0, 578, FIELD.width, 142);
    ctx.fillStyle = PALETTE.creamDark;
    ctx.fillRect(0, 578, FIELD.width, 4);
    text(state.message, 40, 598, 15, PALETTE.ink, 'left');
    // Seed packets.
    for (let i = 0; i < 4; i += 1) {
      const s = SEED_SLOTS[i];
      const crop = CROPS[i];
      const selected = state.seedPick === i;
      roundRect(s.x, s.y, s.w, s.h, 8, selected ? '#ffe9a8' : '#fffdf6', selected ? PALETTE.goldDark : PALETTE.creamDark);
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(s.x + 16, s.y + 18, 8, 0, Math.PI * 2);
      ctx.fill();
      text(crop.short, s.x + 28, s.y + 24, 14, PALETTE.ink, 'left', 'bold');
      text('x' + state.seeds[i] + ' · ' + crop.days + 'd · ' + crop.seedCost + 'c', s.x + 8, s.y + 46, 12, PALETTE.muted, 'left');
    }
    text('Seeds (Q / click, B buys)', 40, 676, 12, PALETTE.muted, 'left');
    // Tool slots.
    for (let i = 0; i < 4; i += 1) {
      const s = TOOL_SLOTS[i];
      const selected = state.tool === i;
      roundRect(s.x, s.y, s.w, s.h, 8, selected ? '#ffe9a8' : '#fffdf6', selected ? PALETTE.goldDark : PALETTE.creamDark);
      text(TOOLS[i].key, s.x + s.w / 2, s.y + 24, 20, PALETTE.ink, 'center', 'bold');
      text(TOOLS[i].name, s.x + s.w / 2, s.y + 48, 14, PALETTE.ink, 'center');
    }
    // Can gauge + crate.
    text('Can ' + state.can + '/' + CAN_CAPACITY, 880, 612, 15, PALETTE.ink, 'left', 'bold');
    for (let i = 0; i < CAN_CAPACITY; i += 1) {
      ctx.fillStyle = i < state.can ? PALETTE.water : PALETTE.creamDark;
      ctx.fillRect(880 + i * 18, 620, 14, 16);
    }
    text('Harvest crate: ' + state.harvestCount, 880, 660, 15, PALETTE.ink, 'left', 'bold');
    text('Rad ' + state.crate[0] + ' · Tom ' + state.crate[1] + ' · Pum ' + state.crate[2] + ' · Kale ' + state.crate[3], 880, 682, 13, PALETTE.muted, 'left');
    roundRect(SLEEP_BTN.x, SLEEP_BTN.y, SLEEP_BTN.w, SLEEP_BTN.h, 10, '#3a2c1c', null);
    text('Sleep (N)', SLEEP_BTN.x + SLEEP_BTN.w / 2, SLEEP_BTN.y + 36, 20, PALETTE.cream, 'center', 'bold');
  }

  function drawGarden(state) {
    const season = seasonOf(state);
    ctx.fillStyle = season.sky;
    ctx.fillRect(0, 74, FIELD.width, 90);
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(1150, 112, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [cx, cy] of [[200, 104], [560, 96], [900, 108]]) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, 44, 15, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = season.grass;
    ctx.fillRect(0, 164, FIELD.width, 414);
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    for (let i = 0; i < 8; i += 1) ctx.fillRect(0, 164 + i * 52, FIELD.width, 8);
    for (let i = 0; i < 6; i += 1) drawBed(state, i);
    drawWell();
    drawGardener(state);
    if (state.weather === WEATHER_RAIN) {
      ctx.strokeStyle = 'rgba(74,163,223,0.55)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 60; i += 1) {
        const x = (i * 97 + state.frame * 3) % FIELD.width;
        const y = 80 + ((i * 61 + state.frame * 7) % 480);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 4, y + 14);
        ctx.stroke();
      }
    }
    if (state.weather === WEATHER_HEAT) {
      ctx.fillStyle = 'rgba(240,138,29,0.12)';
      ctx.fillRect(0, 74, FIELD.width, 504);
    }
    if (state.weather === WEATHER_APHID) {
      text('Aphid swarm today!', FIELD.width / 2, 96, 20, PALETTE.danger, 'center', 'bold');
    }
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const p of state.popups) {
      ctx.globalAlpha = Math.min(1, p.life / 40);
      text(p.text, p.x, p.y, 19, p.color, 'center', 'bold');
    }
    ctx.globalAlpha = 1;
    if (state.sunset > 0) {
      ctx.fillStyle = 'rgba(40,20,60,' + (state.sunset / 90).toFixed(3) + ')';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      text('Night falls… crops grow', FIELD.width / 2, 360, 30, PALETTE.cream, 'center', 'bold');
    }
  }

  function drawPanel(title, lines, prompt) {
    ctx.fillStyle = 'rgba(46,36,24,0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    roundRect(340, 150, 600, 420, 16, PALETTE.cream, PALETTE.creamDark);
    text(title, FIELD.width / 2, 226, 44, PALETTE.ink, 'center', 'bold');
    for (let i = 0; i < lines.length; i += 1) {
      text(lines[i], FIELD.width / 2, 276 + i * 34, 19, i === 0 ? PALETTE.ink : PALETTE.muted, 'center', i === 0 ? 'bold' : null);
    }
    text(prompt, FIELD.width / 2, 522, 20, PALETTE.goldDark, 'center', 'bold');
  }

  function draw(state, screen, best) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawGarden(state);
    drawTopBar(state);
    drawBottomBar(state);
    if (screen === SCREEN_TITLE) {
      drawPanel('Sunplot Vale', [
        'Grow through a 4-season year: plant, water, harvest.',
        'Move WASD/arrows · Tools 1-4 · Space/E interact · Click beds',
        'Q picks seed · B buys seed · N sleeps · R restarts',
        'Each season pays best for its own crop. Watch the weather!',
        'Best score ' + best,
      ], 'Press Space or click to start gardening');
    } else if (screen === SCREEN_OVER) {
      const score = state.coins + state.harvestCount * 5;
      drawPanel('Year complete!', [
        'Final score ' + score + '  (goal ' + SEASON_GOAL + ')',
        'Coins banked: ' + state.coins,
        'Harvests: ' + state.harvestCount + '  (Rad ' + state.crate[0] + ' · Tom ' + state.crate[1] + ' · Pum ' + state.crate[2] + ' · Kale ' + state.crate[3] + ')',
        score >= SEASON_GOAL ? 'You beat the season goal. Master gardener!' : 'Tip: plant what the season rewards.',
        'Best score ' + Math.max(best, score),
      ], 'Press R or click to play again');
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toField };
}
