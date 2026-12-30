import { defineConfig } from '@playwright/test'

/** Set BASE_URL to test a deployed site instead of the local one. */
const { BASE_URL } = process.env
const LOCAL_URL = 'http://localhost:5173'

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  workers: 3,
  /** Against the live site, a whole hand can take half a minute. */
  timeout: 60_000,
  use: { baseURL: BASE_URL ?? LOCAL_URL, channel: 'chrome', trace: 'retain-on-failure' },
  webServer: BASE_URL ? undefined : { command: 'npm run dev', url: LOCAL_URL, reuseExistingServer: true },
})
