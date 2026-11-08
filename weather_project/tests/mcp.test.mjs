import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

test('MCP initializes, discovers tools and rejects invalid inputs without network access', async () => {
  const transport = new StdioClientTransport({ command: process.execPath, args: ['scripts/mcp.mjs'] });
  const client = new Client({ name: 'outside-test', version: '1.0.0' });
  try {
    await client.connect(transport);
    assert.deepEqual((await client.listTools()).tools.map(t => t.name), ['search_places', 'plan_weather_window']);
    const response = await client.callTool({ name: 'plan_weather_window', arguments: { latitude: 200, longitude: 0, duration: 9 } });
    assert.equal(response.isError, true);
  } finally { await client.close(); }
});
