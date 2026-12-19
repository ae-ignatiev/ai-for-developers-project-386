import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.E2E_PORT ?? 18787);
const origin = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./web/e2e",
  // Keep Chromium and axe scans within the same resource budget on CI and locally.
  workers: 2,
  // A flaky required test must be fixed, not retried.
  retries: 0,
  use: {
    baseURL: origin,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "desktop-chromium", use: { ...devices["Desktop Chrome"] } },
    {
      name: "mobile-chromium",
      use: { ...devices["Desktop Chrome"], viewport: { width: 390, height: 844 } },
    },
  ],
  webServer: {
    // Build and serve the production Go process with the embedded SPA, never Vite.
    command: `npm run build && go build -trimpath -o build/registratura ./cmd/registratura && PORT=${port} ./build/registratura`,
    url: `${origin}/api/healthz`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
