import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:5173';

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: [
    { command: 'npm run server', url: 'http://127.0.0.1:3000/albums' },
    { command: 'npm run client', url: baseURL },
  ],
});
