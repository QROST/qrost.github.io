const { defineConfig, devices } = require('@playwright/test');

// Parallel local page reviews can use independent loopback fixture servers.
const port = Number(process.env.QROST_TEST_PORT || 8766);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid QROST_TEST_PORT');
const baseURL = `http://127.0.0.1:${port}`;

module.exports = defineConfig({
  testDir: '.',
  testMatch: ['tools/browser/**/*.spec.cjs', 'demos/**/tools/*.spec.cjs'],
  timeout: 45000,
  expect: { timeout: 15000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : 3,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1000 } } },
    { name: 'touch', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: 'python3 tools/browser/serve.py',
    url: baseURL,
    reuseExistingServer: !process.env.CI && !process.env.QROST_TEST_PORT,
    timeout: 15000,
    stdout: 'ignore',
    stderr: 'ignore',
  },
});
