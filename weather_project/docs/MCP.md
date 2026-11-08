# Outside for desktop AI clients

The optional MCP server exposes the planner as two read-only tools over local stdio. It uses the official SDK, input validation and the same pure matching functions as the website. It opens no HTTP port. GitHub Pages serves the website only; there is no hosted MCP URL.

Install Node 22+, clone the repository, and run `npm ci` inside `weather_project`. Configure a local-stdio-capable client:

```json
{
  "mcpServers": {
    "outside-weather": {
      "command": "node",
      "args": ["D:/Project/outside-weather/weather_project/scripts/mcp.mjs"]
    }
  }
}
```

Replace the path with your checkout's absolute path. Launch the file directly rather than using npm's script wrapper so stdout contains only protocol messages.

| Tool | Inputs | Result |
| --- | --- | --- |
| `search_places` | `query`, 2–80 characters | Up to six city candidates and coordinates |
| `plan_weather_window` | latitude, longitude, duration 1–8 (default 2), preset | Three exact fits or three labeled alternatives, local timezone, UTC epochs, fetched timestamp, preferences and attribution |

Presets: `balanced`, `sunny`, `cloudy`, `active`. Ask the person to choose among ambiguous cities; never silently infer their location. Example prompt: “Find a two-hour cloudy weather window in Bengaluru.”

The process calls public Open-Meteo endpoints. Requests time out after 12 seconds; its in-memory forecast cache lasts 20 minutes and is bounded to 64 entries. It does not read the website's local storage. Stop the process to clear this cache. No credentials or account required. Provider noncommercial terms and quotas apply. Errors return explicit tool errors, never sample weather.

`npm test` checks SDK connection, discovery and invalid-input rejection. The browser live check exercises the shared provider integration; arbitrary desktop clients and remote transports have not been certified. Do not present this as a public remote connector or a hosted service.

Protocol implementation reference: [official TypeScript SDK v1 server documentation](https://ts.sdk.modelcontextprotocol.io/server).
