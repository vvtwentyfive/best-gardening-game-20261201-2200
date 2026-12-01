// Daily weather for Sunplot Vale: rain waters every bed, a heatwave dries
// the soil, and an aphid swarm threatens one planted row until sprayed.

export const WEATHER_CLEAR = 'clear';
export const WEATHER_RAIN = 'rain';
export const WEATHER_HEAT = 'heat';
export const WEATHER_APHID = 'aphid';

export const WEATHER_LABEL = {
  clear: 'Clear skies',
  rain: 'Rain — all beds watered!',
  heat: 'Heatwave — soil dries fast!',
  aphid: 'Aphid swarm — spray with Care (4)!',
};

export function rollWeather(random, state) {
  const roll = random();
  if (roll < 0.22) {
    for (const bed of state.beds) bed.moisture = Math.min(1, bed.moisture + 0.5);
    state.message = 'Rain overnight — every bed was watered.';
    return WEATHER_RAIN;
  }
  if (roll < 0.38) {
    for (const bed of state.beds) bed.moisture = Math.max(0, bed.moisture - 0.3);
    state.message = 'Heatwave! Soil dried out — water today.';
    return WEATHER_HEAT;
  }
  if (roll < 0.54) {
    const planted = state.beds.filter((bed) => bed.crop >= 0);
    if (planted.length > 0) {
      const target = planted[Math.floor(random() * planted.length)];
      target.aphids = true;
      state.message = 'Aphid swarm! Spray that bed with Care (4) before Sleep.';
      return WEATHER_APHID;
    }
  }
  state.message = 'A new morning in Sunplot Vale.';
  return WEATHER_CLEAR;
}
