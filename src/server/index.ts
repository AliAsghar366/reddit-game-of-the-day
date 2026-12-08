// Entry point on Reddit. Wires the Devvit platform into createApp().
import { serve } from '@hono/node-server';
import { context, createServer, getServerPort, reddit, redis } from '@devvit/web/server';
import { createApp } from './app';
import type { RedisLike } from './core/store';

const app = createApp({
  // The Devvit Redis client implements every method RedisLike needs.
  redis: redis as unknown as RedisLike,
  ctx: () => {
    const pd = context.postData as { day?: unknown } | undefined;
    return {
      userId: context.userId,
      username: context.username,
      loid: context.loid,
      postId: context.postId,
      postDay: typeof pd?.day === 'number' ? pd.day : undefined,
      subredditName: context.subredditName,
    };
  },
  submitPost: async (day, title) => {
    const post = await reddit.submitCustomPost({
      title,
      entry: 'default',
      postData: { day },
      subredditName: context.subredditName,
      textFallback: { text: `${title}. A daily investigation game. Open this post on Reddit to play.` },
    });
    return { id: post.id, url: post.url };
  },
});

serve({ fetch: app.fetch, createServer, port: getServerPort() });
