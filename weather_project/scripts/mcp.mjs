import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { DEFAULTS, PRESETS, rankWindows, closestWindows } from '../web/planner.js';
import { forecast, searchPlaces } from '../web/api.js';

// Local stdio only. No listening port, credentials, location permission or writes.
const server = new McpServer({ name: 'outside-weather', version: '1.1.0' });
const annotations = { readOnlyHint: true, destructiveHint: false, openWorldHint: true };
const result = value => ({ content: [{ type: 'text', text: JSON.stringify(value) }], structuredContent: value });
server.registerTool('search_places', {
  description: 'Find city coordinates for Outside. Ask the person to disambiguate results before choosing a city.',
  inputSchema: { query: z.string().trim().min(2).max(80) }, annotations,
}, async ({ query }) => {
  try { return result({ places: await searchPlaces(query) }); }
  catch (e) { return { isError: true, content: [{ type: 'text', text: e.message }] }; }
});
server.registerTool('plan_weather_window', {
  description: 'Find continuous 1–8 hour outing windows using live Open-Meteo forecasts. Exact fits and closest alternatives are distinct. Ordinary urban outings only; recheck local warnings.',
  inputSchema: {
    latitude: z.number().min(-90).max(90), longitude: z.number().min(-180).max(180),
    duration: z.number().int().min(1).max(8).default(2),
    preset: z.enum(['balanced', 'sunny', 'cloudy', 'active']).default('balanced'),
  }, annotations,
}, async ({ latitude, longitude, duration, preset }) => {
  try {
    const d = await forecast({ latitude, longitude });
    const p = { ...DEFAULTS, ...PRESETS[preset], duration };
    const exact = rankWindows(d.hours, p).slice(0, 3);
    return result({ timezone: d.data.timezone, fetchedAt: new Date(d.at).toISOString(), preferences: p,
      exact, alternatives: exact.length ? [] : closestWindows(d.hours, p).slice(0, 3),
      source: 'Open-Meteo, CC BY 4.0; noncommercial use',
      note: 'Alternatives do not meet every preference. Forecasts are not guarantees. Check local warnings.' });
  } catch (e) { return { isError: true, content: [{ type: 'text', text: e.message }] }; }
});
await server.connect(new StdioServerTransport());
