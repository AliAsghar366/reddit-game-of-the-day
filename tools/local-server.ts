// Local harness: runs the real API (createApp) with an in-memory Redis and serves dist/client.
// Identity comes from the page URL (see src/client/platform.ts devHeaders):
//   http://localhost:5178/game.html?user=alice&day=3     a logged-in player on the day-3 post
//   http://localhost:5178/game.html?guest=1              a logged-out guest
// All 30 days are unlocked unless LOCAL_DEMO=0. Run with: npm run local
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { createApp } from '../src/server/app';
import { MemoryRedis } from '../src/server/core/memoryRedis';
import { Store } from '../src/server/core/store';

const redis = new MemoryRedis();
const port = Number(process.env.PORT ?? 5178);
const today = new Date().toISOString().slice(0, 10);
await new Store(redis).setSeason({ startUtc: today, demoUnlockAll: process.env.LOCAL_DEMO !== '0' });

const api = createApp({
  redis,
  ctx: (c) => {
    const user = c.req.header('x-al-dev-user') ?? 'local-player';
    const guest = c.req.header('x-al-dev-guest') === '1';
    const day = Number(c.req.header('x-al-dev-day'));
    return {
      ...(guest ? {} : { userId: `t2_${user}`, username: user }),
      loid: `loid_${user}`,
      postId: 't3_local',
      ...(Number.isInteger(day) && day > 0 ? { postDay: day } : {}),
      subredditName: 'afterlight_dev',
    };
  },
  submitPost: async (day) => ({ id: `t3_local_${day}` }),
  // Automated browser runs play far faster than a person; Reddit keeps the default of 120.
  rateLimit: Number(process.env.RATE_LIMIT ?? 5000),
});

const app = new Hono();
app.route('/', api);
app.get('/', (c) => c.redirect('/splash.html'));
app.use('/*', serveStatic({ root: './dist/client' }));

serve({ fetch: app.fetch, port }, () => console.log(`AFTERLIGHT local harness: http://localhost:${port}/game.html?user=alice`));
