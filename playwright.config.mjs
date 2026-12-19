import { defineConfig } from '@playwright/test';

const port = 4361;
const baseURL = `http://127.0.0.1:${port}`;
const executablePath = process.env.PORTFOLIO_BROWSER_EXECUTABLE;

export default defineConfig({
  testDir: './tests',
  reporter: 'line',
  use: {
    baseURL,
    browserName: 'chromium',
    trace: 'retain-on-failure',
    launchOptions: executablePath ? { executablePath } : {},
  },
  webServer: {
    command: `npm run preview -- --host 127.0.0.1 --port ${port}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
