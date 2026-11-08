import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rankWindows, normalize, DEFAULTS } from '../web/planner.js';
const h = (hour, extras = {}) => ({ epoch: hour * 3600, hour, day: '2026-11-05', rain: 10, wind: 10, temp: 20, code: 2, ...extras });
test('every hour must fit, including second and third hours', () => {
  assert.equal(rankWindows([h(9), h(10, { rain: 60 }), h(11)], DEFAULTS).length, 0);
});
test('missing values fail closed', () => {
  for (const key of ['temp','rain','wind','code']) assert.equal(rankWindows([h(9), h(10, { [key]: null })]).length, 0);
});
test('gaps, midnight and repeated local-hour transitions cannot form fake windows', () => {
  assert.equal(rankWindows([h(9), h(11)]).length, 0);
  assert.equal(rankWindows([h(19), h(20)]).length, 0);
  assert.equal(rankWindows([h(9), h(10, { day: '2026-11-06' })]).length, 0);
});
test('boundaries inclusive, thunderstorm rejected', () => {
  assert.equal(rankWindows([h(7, { rain: 30, wind: 25, temp: 8 }), h(8, { temp: 28 })]).length, 1);
  for (const code of [95,96,99]) assert.equal(rankWindows([h(9, { code }), h(10)]).length, 0);
});
test('ranking is peak rain, peak wind, comfort then chronological', () => {
  const p = { ...DEFAULTS, duration: 1 };
  assert.equal(rankWindows([h(9, { rain: 20 }), h(10), h(11, { wind: 5 })],p)[0].hour, 11);
  assert.equal(rankWindows([h(9), h(10)],p)[0].hour, 9);
});
test('normalization uses location timezone and excludes past hours', () => {
  const epoch = Date.parse('2026-11-05T04:00:00Z') / 1000;
  const d = { timezone:'Asia/Kolkata',utc_offset_seconds:19800,hourly:{time:[epoch],apparent_temperature:[20],precipitation_probability:[0],wind_speed_10m:[2],weather_code:[0]}};
  assert.equal(normalize(d,epoch*1000)[0].hour,9);
  assert.equal(normalize(d,epoch*1000+1).length,0);
  assert.throws(() => normalize({}));
});

import { closestWindows, PRESETS, validHour } from '../web/planner.js';
import { calendarEvent } from '../web/calendar.js';
test('eight-hour windows check every interior hour and respect day bounds', () => {
 const hours = Array.from({length:13},(_,i)=>h(7+i));
 assert.equal(rankWindows(hours,{...DEFAULTS,duration:8}).length,6);
 assert.equal(rankWindows(hours.map(v=>v.hour===13?{...v,rain:90}:v),{...DEFAULTS,duration:8}).length,0);
 assert.equal(rankWindows(hours,{...DEFAULTS,duration:9}).length,0);
});
test('sun and cloud presets check actual weather codes', () => {
 assert.equal(validHour(h(9,{code:0}),{...DEFAULTS,...PRESETS.sunny}),true);
 assert.equal(validHour(h(9,{code:2}),{...DEFAULTS,...PRESETS.sunny}),false);
 assert.equal(validHour(h(9,{code:3}),{...DEFAULTS,...PRESETS.cloudy}),true);
 assert.equal(validHour(h(9,{code:0}),{...DEFAULTS,...PRESETS.cloudy}),false);
});
test('closest fits disclose deviations and exclude incomplete or thunderstorm hours', () => {
 const hours=[h(9,{rain:40}),h(10,{rain:40})];
 assert.equal(rankWindows(hours).length,0);
 assert.match(closestWindows(hours)[0].issues.join(' '),/Rain above limit/);
 for(const bad of [{code:95},{rain:null},{wind:-1},{temp:null}]) assert.equal(closestWindows([h(9,bad),h(10,bad)]).length,0);
});
test('shorter alternative is explicit when full duration is unavailable', () => {
 const near=closestWindows([h(19)],{...DEFAULTS,duration:8})[0];
 assert.equal(near.hours.length,1);
 assert.match(near.issues.join(' '),/Shorter than requested/);
});
test('calendar export uses UTC instants and prevents line injection', () => {
 const result=calendarEvent({id:'1,2',name:'City\nBEGIN:BAD'},h(9),8,0);
 assert.match(result,/DTSTART:19700101T090000Z/);
 assert.match(result,/DTEND:19700101T170000Z/);
 assert.equal(result.includes('\r\nBEGIN:BAD'),false);
});
