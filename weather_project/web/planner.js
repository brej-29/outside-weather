export const DEFAULTS = Object.freeze({ duration: 2, rain: 30, wind: 25, minTemp: 8, maxTemp: 28, start: 7, end: 20 });

export function validHour(h, p) {
  return [h.temp, h.rain, h.wind, h.code].every(Number.isFinite)
    && h.rain >= 0 && h.rain <= 100 && h.wind >= 0
    && h.temp >= p.minTemp && h.temp <= p.maxTemp && h.rain <= p.rain && h.wind <= p.wind
    && ![95, 96, 99].includes(h.code)
    && (p.sky !== 'sunny' || [0, 1].includes(h.code))
    && (p.sky !== 'cloudy' || [2, 3].includes(h.code));
}

export function rankWindows(hours, p = DEFAULTS) {
  if (!Number.isInteger(p.duration) || p.duration < 1 || p.duration > 8 || p.minTemp > p.maxTemp) return [];
  const result = [];
  for (let i = 0; i <= hours.length - p.duration; i++) {
    const slice = hours.slice(i, i + p.duration);
    const first = slice[0];
    if (first.hour < p.start || first.hour + p.duration > p.end || !slice.every(h => h.day === first.day && validHour(h, p))) continue;
    if (!slice.every((h, j) => h.epoch === first.epoch + j * 3600)) continue;
    const rain = Math.max(...slice.map(h => h.rain));
    const wind = Math.max(...slice.map(h => h.wind));
    const temp = slice.reduce((s, h) => s + h.temp, 0) / slice.length;
    const comfort = slice.reduce((s, h) => s + Math.abs(h.temp - 20), 0) / slice.length;
    result.push({ ...first, hours: slice, rain, wind, temp, comfort, endHour: first.hour + p.duration });
  }
  return result.sort((a, b) => a.rain - b.rain || a.wind - b.wind || a.comfort - b.comfort || a.epoch - b.epoch);
}

export function normalize(data, now = Date.now()) {
  const a = data?.hourly;
  if (!a || !Array.isArray(a.time) || !Number.isFinite(data.utc_offset_seconds) || !data.timezone) throw new Error('Forecast format was incomplete. Please retry.');
  const formatter = new Intl.DateTimeFormat('en-GB', { timeZone: data.timezone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' });
  return a.time.map((epoch, i) => {
    const parts = Object.fromEntries(formatter.formatToParts(new Date(epoch * 1000)).map(p => [p.type, p.value]));
    return { epoch, day: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour), temp: a.apparent_temperature?.[i], rain: a.precipitation_probability?.[i], wind: a.wind_speed_10m?.[i], code: a.weather_code?.[i] };
  }).filter(h => Number.isFinite(h.epoch) && h.epoch * 1000 >= now);
}

export function reasons(h, p) {
  if (![h.temp, h.rain, h.wind, h.code].every(Number.isFinite)) return 'Missing forecast';
  const out = [];
  if ([95, 96, 99].includes(h.code)) out.push('Thunderstorm forecast');
  if (h.rain > p.rain) out.push('Rain above limit');
  if (h.wind > p.wind) out.push('Wind above limit');
  if (h.temp < p.minTemp || h.temp > p.maxTemp) out.push('Temperature outside range');
  if (p.sky === 'sunny' && ![0, 1].includes(h.code)) out.push('Not clear or mainly clear');
  if (p.sky === 'cloudy' && ![2, 3].includes(h.code)) out.push('Not partly cloudy or overcast');
  return out.join(' · ') || 'Within your limits';
}

// Alternative preferences are explicit: never pass a near match off as an exact fit.
// Missing, malformed and thunderstorm hours remain excluded by rankWindows.
export function closestWindows(hours, p = DEFAULTS) {
  const broad = { ...p, rain: 100, wind: 50, minTemp: -30, maxTemp: 50, sky: 'any' };
  const candidates = rankWindows(hours, broad);
  if (!candidates.length && p.duration > 1) return closestWindows(hours, { ...p, duration: p.duration - 1 }).map(w => ({ ...w, issues: [...w.issues.filter(v => !v.startsWith('Shorter than requested')), 'Shorter than requested: ' + w.hours.length + ' hours'] }));
  return candidates.map(w => {
    const issues = [...new Set(w.hours.map(h => reasons(h, p)).filter(v => v !== 'Within your limits'))];
    const penalty = w.hours.reduce((s, h) => s + Math.max(0, h.rain - p.rain) / 10 + Math.max(0, h.wind - p.wind) / 5 + Math.max(0, p.minTemp - h.temp, h.temp - p.maxTemp) / 3 + (validHour({ ...h, temp: Math.max(p.minTemp, Math.min(p.maxTemp, h.temp)), rain: Math.min(h.rain, p.rain), wind: Math.min(h.wind, p.wind) }, p) ? 0 : 2), 0);
    return { ...w, issues, penalty };
  }).sort((a, b) => a.penalty - b.penalty || a.rain - b.rain || a.epoch - b.epoch);
}

export const PRESETS = Object.freeze({
  balanced: { label: 'Easygoing', rain: 30, wind: 25, minTemp: 8, maxTemp: 28, sky: 'any' },
  sunny: { label: 'Chase the sun', rain: 15, wind: 20, minTemp: 15, maxTemp: 30, sky: 'sunny' },
  cloudy: { label: 'Cloudy & cozy', rain: 30, wind: 20, minTemp: 5, maxTemp: 24, sky: 'cloudy' },
  active: { label: 'Keep it cool', rain: 20, wind: 20, minTemp: 8, maxTemp: 20, sky: 'any' },
});
