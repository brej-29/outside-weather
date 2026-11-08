# Outside — project handoff and portfolio kit

Updated 8 November 2026. This is the durable project story, technical handoff and publishing kit. Statements about validation describe software behavior, not forecast quality or proven demand.

Latest additions: a saved System/Light/Dark theme selector across the planner and guides; the supplied Google verification tag; two substantive planning guides with canonical and breadcrumb metadata; and a three-page XML sitemap with accurate modification dates and an image entry. Browser coverage expands to nine tests, including theme persistence/system changes, dark-mode accessibility and overflow, sitemap XML, matching canonical URLs and preserved Google verification metadata. Search Console verification and sitemap submission are still owner-account actions; see the SEO guide.

## Project identity

- Website: https://brej-29.github.io/outside-weather/
- Repository: https://github.com/brej-29/outside-weather
- CI and deployment: https://github.com/brej-29/outside-weather/actions/workflows/verify-deploy.yml
- Main documentation: [README](README.md)
- Application source and commands: `weather_project/`
- Current direction: turn a city-weather comparison prototype into a useful, repeatable outing-planning tool.

## The problem and intended user

A daily high, rain icon or single pleasant hour does not answer “Can I get outside for two uninterrupted hours?” Someone with a flexible schedule needs a date, start time, duration and an explanation they can inspect. They may not know numerical weather preferences, so familiar presets give them a starting point. Someone who enjoys cloudy weather should not have to pretend sunshine is everyone's ideal.

Outside is for ordinary urban walks, casual rides and longer afternoons outside. It compares up to two cities across three calendar days, using local times. It is not a route planner or an outdoor-risk assessment. Forecasts are uncertain; user preferences are not safety limits.

## What is implemented

| Capability | Behavior and purpose |
| --- | --- |
| Longer outings | Choose 1–8 hours; every hour must fit, remain contiguous in real time and stay within one local day, 07:00–20:00 |
| Editable presets | Easygoing, Chase the sun, Cloudy & cozy, Keep it cool; controls expose rain, wind, feels-like temperature and sky |
| Real sky matching | Clear/mainly clear uses WMO 0–1; partly cloudy/overcast uses 2–3; no sky claims inferred from rain alone |
| Exact recommendations | Rank by peak hourly rain, then peak wind, temperature comfort relative to 20°C, then earliest start |
| Closest fits | When a selected day has no exact match, show the least-deviation candidate under broader limits and list mismatches; shorter alternatives appear when the requested duration cannot fit |
| Hard exclusions | Missing/invalid weather inputs and thunderstorm codes remain excluded from both paths |
| Return visits | Preferences and up to two cities persist in browser storage; forecasts are cached locally for 20 minutes |
| Take a plan away | Exact matches export a UTC-based calendar file; refresh bypasses cache on an explicit request |
| Inspection | Daily switching, hourly timeline, full values and textual rejection reasons |
| Interface | Outdoor-journal typography, pine/paper palette, moving sun, orbital geometry, atmospheric fields and reduced-motion support |
| Discovery | Canonical URL, social PNG, HTML FAQ, WebApplication metadata and sitemap |
| Agent access | Optional local MCP server with city search and the shared live planner; no public HTTP MCP endpoint |

Alternatives are suggestions with explicit trade-offs, not exact matches or safety endorsements. Broader fallback bounds are rain ≤100%, wind ≤50 km/h and feels-like −30…50°C; these are implementation bounds, not recommendations about acceptable outdoor conditions. The deviation score weights rain exceedance per 10 percentage points, wind per 5 km/h, temperature per 3°C, and sky mismatches. It is a heuristic with no user-study calibration.

## Architecture and file map

```mermaid
flowchart TD
  UI[Browser: city, duration, preset] --> Geo[Open-Meteo geocoding]
  Geo --> Choice[Person chooses city]
  Choice --> API[Open-Meteo hourly forecast]
  API --> Normalize[Epochs to local day/hour]
  Normalize --> Planner[Pure continuous-window planner]
  Planner --> Exact[Exact rankings]
  Planner --> Alt[Closest fit with mismatches]
  Exact --> View[Hourly evidence]
  Alt --> View
  Exact --> Calendar[UTC calendar export]
  UI <--> Storage[Local preferences/cities/cache]
  MCP[Optional local MCP process] --> Geo
  MCP --> API
  MCP --> Planner
  Git[Push main] --> Checks[Tests, evaluation, browser checks]
  Checks --> Pages[GitHub Pages]
```

- `weather_project/web/planner.js`: pure matching, ranking, presets and closest alternatives.
- `web/api.js`: geocoding, forecast requests, timeout, caching and explicit force refresh.
- `web/app.js`: state, persistence, safe rendering, city selection, per-place loading and calendar download.
- `web/calendar.js`: UTC calendar serialization.
- `web/config.js`: endpoints, 3-day horizon, 20-minute cache, 12-second timeout, 1-hour expiry.
- `web/sample.js`: deliberately synthetic, visibly labeled data.
- `scripts/mcp.mjs`: SDK-based local stdio tools with validated arguments.
- `scripts/evaluate.mjs`: independent exhaustive reference and deterministic stress cases.
- `tests/`: rule, calendar, MCP and browser checks.
- `.github/workflows/verify-deploy.yml`: verify, build, deploy Pages, test production.
- `weather_app/` and `weather_project/` Python packages inside the app directory: retained Django prototype; excluded from the public runtime.

The website uses browser ES modules and no browser runtime packages. Node tools and the optional MCP server have package dependencies. No database, model, account, automatic geolocation, tracking or paid key is needed. Open-Meteo requests disclose the requested city/coordinates to the provider. Local storage is device/browser specific and can be blocked or cleared.

## Problems encountered and decisions

The original prototype centered on weather retrieval rather than a decision. The rebuild introduced an explicit user constraint problem and inspectable evidence. The previous three-hour cap limited longer plans; the new eight-hour path checks interior hours, not merely the first hour.

Returning an empty state for every mismatch was frustrating. Exact and approximate paths now remain distinct. Missing values and thunderstorms never get softened to manufacture a suggestion. If a day cannot fit the requested duration, the shorter duration is stated.

“Sunny” and “gloomy” are not numerical rain thresholds. Presets now use actual weather codes, remain editable, and are described as starting preferences. Personalized comfort and trade-off weights remain hypotheses.

Timezone handling can silently use the viewer's timezone. Forecast epochs are formatted in the forecast location's timezone; contiguity uses actual seconds. Calendar export uses UTC instants. Half-hour offsets and gap handling have rule tests. Civil hours are not guaranteed daylight.

Returning visits previously required repeating city search. Two-city persistence now restores places and reloads weather. An explicit refresh previously reused a recent cache; it now bypasses the cache. A one-hour expiry prevents old recommendations from remaining actionable indefinitely.

Earlier work fixed garbled punctuation, font weight, losing expanded hourly state, sample data spanning too many dates, and a production root-path assumption. Existing validation notes retain that history.

During this update, the shell launcher temporarily failed with Windows access errors; an alternate local Node execution path allowed work to continue. Browser tests initially looked in the default cache instead of the existing workspace cache; setting `PLAYWRIGHT_BROWSERS_PATH` resolved it. A long-duration browser test initially assumed the current day always had eight hours left; it now explicitly selects the next day. GitHub authentication required using the host credential store outside the sandbox.

## Validation and evidence

The expanded deterministic evaluation covers durations 1–8: **3,000/3,000 full rankings agree with an independently implemented reference, zero constraint violations**. It contains 626 cases with an eligible exact window. First-daytime baseline valid/optimal: 67/21; noon: 89/16; first-hour-only: 485/485. These deliberately difficult synthetic cases are not typical weather frequencies or measured user benefit. Sky and fallback behaviors have separate targeted tests; the exhaustive reference evaluates the numeric exact-match path.

Current local checks: 12 unit/integration tests, six browser tests, zero automated accessibility violations and no page overflow at 390/820/1440px. Browser coverage includes long duration, actual sky mismatch behavior, calendar download, restored cities, removal, service errors, and comparison limits. A real Bengaluru search/forecast flow completed with zero browser errors; see `weather_project/docs/live-check.json`. A clean package audit was observed after installing the MCP dependencies. The GIF is refreshed from the actual sample interface.

Old Lighthouse reports are historical and must not be described as measurements of every new release. Automated accessibility checks do not establish assistive-technology usability. No user study, acquisition study, return-rate measurement, real forecast calibration or guaranteed production uptime exists.

## Local development and operations

```sh
cd weather_project
npm ci
npm run dev
npm test
npm run evaluate
npx playwright install chromium
npm run test:e2e
npm run demo
npm run build
```

Preview: http://127.0.0.1:4173. On restricted PowerShell use `npm.cmd`. `dist/` contains only the website assets. Do not deploy the repository root, local key file, virtual environment or historical backup. Secrets and local scratch files are ignored.

Main pushes trigger the Pages workflow. Use `LIVE_URL=https://brej-29.github.io/outside-weather/` for smoke and production browser checks. See the Actions run for the authoritative release outcome. A successful local build is not evidence that a release deployed. Roll back by reverting the release commit and letting main redeploy. No database migrations are involved.

Provider free-use terms are noncommercial, with quotas and no uptime promise. Before monetizing or materially scaling, obtain the appropriate provider plan, implement shared caching/rate coordination and revisit service economics. The browser cache is not global quota enforcement. No background notifications, cross-device sync or installed offline experience is claimed.

MCP installation and boundaries: [MCP guide](weather_project/docs/MCP.md). Search implementation and owner indexing steps: [SEO guide](weather_project/docs/SEO.md). Search Console ownership verification and indexing submission require the owner's account; ranking or AI recommendations cannot be promised.

## Portfolio copy

**One line:** Outside turns hourly forecasts into explainable weather windows for everyday outings.

**Project description:** Built a weather-based outing planner that evaluates every hour of a continuous 1–8 hour plan, ranks matching windows across cities, and explains alternatives when preferences cannot all be met. Added editable weather presets, browser-local persistence, calendar export and an optional local MCP interface over the same planning engine. Delivered a responsive static website with automated accessibility checks and a reproducible 3,000-case comparison against an independent reference.

**Resume bullets:**

- Engineered a pure, timezone-aware scheduling engine for continuous outing windows, with 3,000/3,000 exact-ranking agreement against an independent exhaustive reference.
- Designed a responsive weather-planning interface with editable sky presets, transparent alternatives, saved cities and calendar export.
- Published a static delivery pipeline with browser/accessibility checks and built validated local MCP tools that reuse the website's planner.

Use the final published deployment status before claiming the latest release is public. Describe your actual contribution and be ready to explain the algorithm and tests; do not claim unmeasured growth, forecast accuracy gains or active users.

## LinkedIn drafts

**Product angle**

I wanted my weather app to answer a more useful question: when can I actually go outside for a while?

Outside checks every hour of an outing, from a quick walk to an eight-hour afternoon. You can chase sunshine, prefer cloudy weather, or tune your own limits. When nothing matches, it shows a possible alternative and tells you what you would be compromising on.

I also added saved cities and calendar export so the plan can survive beyond the browser tab. The next thing I want to learn is whether people return to it before their everyday walks.

Try it: https://brej-29.github.io/outside-weather/
Source: https://github.com/brej-29/outside-weather

#WebDevelopment #JavaScript #ProductEngineering #BuildInPublic

**Engineering angle**

The subtle bug in a weather planner is checking only the first hour. A pleasant start can hide a wet second hour.

For Outside, I separated weather transport from a pure continuous-window planner. Windows must be contiguous in real time, fit the location's local day, and satisfy every hourly preference. Exact matches and approximate alternatives have different labels and explanations.

The exact-ranking path agrees with an independent exhaustive reference on 3,000 deterministic cases, including outings up to eight hours. That is evidence about software correctness, not meteorological accuracy.

The same engine is available through optional local MCP tools. Next: learn which trade-offs people actually accept instead of treating my heuristic as validated preference science.

Source and demo: https://github.com/brej-29/outside-weather

#SoftwareEngineering #Testing #MCP #JavaScript

## Suggested posts and media

Use `weather_project/docs/assets/planner-demo.gif` for the walkthrough, desktop/phone screenshots for a carousel, and the README flowchart for an engineering post. Clearly label sample weather when using the GIF. Suggested carousel: the original question → presets → exact window → honest alternative → hourly evidence → tests and limitations. A useful follow-up post would report real feedback or measured repeat use, not another feature list.

## Next priorities

1. Interview a few walkers/riders and observe a real planning task; test whether presets and alternatives are understood.
2. Verify Search Console ownership, submit sitemap and measure actual discovery.
3. Validate the alternative penalty weights and decide whether people want to rank by their own priorities.
4. Add a domain, shared cache and provider plan only as usage justifies them.
5. Consider daylight, gusts, air quality and warnings as separately sourced constraints; do not quietly imply current coverage.
6. Add notifications or remote MCP only with explicit scheduling, hosting and operational requirements. The current MCP runs locally.

Suggested repository topics: `weather`, `weather-app`, `weather-forecast`, `outdoor-planner`, `javascript`, `open-meteo`, `github-pages`, `accessibility`, `playwright`, `mcp`, `model-context-protocol`.
