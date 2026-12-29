import { defineConfig, devices } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4173'

export default defineConfig({
  testDir: './e2e',
  use: { ...devices['Desktop Chrome'], baseURL },
  webServer: {
    command: 'pnpm run build && pnpm run preview --host 127.0.0.1 --port 4173 --strictPort',
    url: baseURL,
  },
})
