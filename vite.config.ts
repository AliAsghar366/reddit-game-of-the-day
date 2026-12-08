import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { devvit } from '@devvit/start/vite';

// devvit() builds src/client/*.html into dist/client and src/server/index.ts into
// dist/server/index.cjs. Keep it last in the plugin list.
export default defineConfig({
  plugins: [react(), devvit()],
});
