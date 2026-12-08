# AFTERLIGHT

A 30-day mystery for Reddit, built with Devvit Web. On Merrow Island a lighthouse keeper vanished in 1979. The island's merrowite stone holds afterimages of what happened in front of it. Each day you turn the strata dial to a past moment, sweep the Lens over the stone to record traces, and use what you find in deductions. Your choices across the season decide one of four endings.

- One case a day, posted automatically. Every post also opens any earlier unlocked day.
- 30 days, 80 deductions across 11 puzzle types, 106 traces, 12 keystones, 3 decisions and 4 endings.
- Beams (1 to 3) and insight for each day, streaks, ranks, a daily leaderboard and a Theory Board poll.
- Guest play (by `loid`), merged into the player's account when they log in.
- Accessibility settings: text size, high contrast, assisted search, reduced motion, dyslexia-friendly text. Every interaction works by keyboard.
- Privacy: player data expires 30 days after last play, a daily sweep tidies the leaderboards, and "Delete my data" removes everything at once.

## Requirements

- Node.js 22.12 or newer
- A Reddit account and a test subreddit you moderate, for `devvit playtest`

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run login` | Log the Devvit CLI in to Reddit (once) |
| `npm run dev` | `devvit playtest`: build, upload a playtest version, and watch for changes |
| `npm run build` | Production build into `dist/client` and `dist/server` |
| `npm run check` | Typecheck, unit tests, content validation |
| `npm run local` | Build, then run the game at http://localhost:5178 with an in-memory Redis and no Reddit |
| `npm run e2e` | With `npm run local` running: play all 30 days in Chromium through the UI |
| `npm run deploy` | `check`, then `devvit upload` |
| `npm run launch` | `deploy`, then `devvit publish` for review |

For the browser test on your own machine, run `npx playwright install chromium` once.

## First run on Reddit

1. Run `npm run login`, then `npm run dev`. The CLI asks for a test subreddit and installs the app there.
2. Installing creates the post for day 1, and the season starts that day (UTC).
3. Subreddit menu → **AFTERLIGHT: season settings** sets the start date. **Demo mode** unlocks all 30 days for judges and testers.
4. Subreddit menu → **AFTERLIGHT: post today's case** creates today's post if the scheduler has not already. **AFTERLIGHT: post a specific day** creates any unlocked day.
5. The `daily-post` scheduler task posts each new day at 00:01 UTC. `privacy-sweep` runs at 03:17 UTC.

## Local harness

`npm run local` serves the real API (`createApp`) on an in-memory Redis. The URL decides who you are:

- `http://localhost:5178/game.html?user=alice&day=1` is a logged-in player on the day-1 post
- `http://localhost:5178/game.html?guest=1&day=1` is a logged-out guest
- `http://localhost:5178/splash.html?user=alice&day=1` is the inline post view

All days are unlocked unless you start it with `LOCAL_DEMO=0`. Data is lost when you stop the server.

## Layout

```
devvit.json                 App config: post entrypoints, server, permissions, menu, forms, scheduler, triggers
src/shared/types.ts         Types shared by client and server (no solutions)
src/server/index.ts         Reddit wiring: Devvit context, redis, submitCustomPost, Node server
src/server/app.ts           Hono routes: /api (game) and /internal (menu, forms, scheduler, triggers)
src/server/core/rules.ts    Pure rules: answer checking, scoring, keystones, endings, streaks
src/server/core/store.ts    Redis keys and persistence (RedisLike interface)
src/server/core/memoryRedis.ts  In-memory RedisLike for tests and the harness
src/server/content/         The 30 levels (act1..act5), helpers, toPublic(), validator
src/client/splash.tsx       Inline post view
src/client/game.tsx         Expanded view: case index, Case File, settings
src/client/components/      Level, Scene (dial + Lens), Puzzles (11 inputs), shared UI
src/client/platform.ts      Wraps @devvit/web/client, with browser fallbacks
tools/                      tsconfigs, content validator CLI, local harness
tests/e2e.ts                Playwright playthrough of all 30 days
```

Solutions live only in `src/server/content` and never reach the browser: `toPublic()` strips them, and a unit test checks this for every level.

## Adding or changing a level

1. Edit the level in `src/server/content/actN.ts`.
2. Run `npm run validate:content`. It checks every card, stratum, trace and answer reference, and that every accepted answer can be entered with the puzzle's UI.
3. Run `npm run test:unit`. The playthrough tests solve every day through the API and check endings A, C and D.

## Before you submit

- [ ] `npm run check` passes
- [ ] `npm run build` succeeds
- [ ] Playtested on a test subreddit, both logged in and logged out
- [ ] Demo mode is on if judges need every day unlocked
- [ ] The app listing describes the game, and the privacy note matches the Settings screen
