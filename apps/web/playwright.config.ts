import { defineConfig, devices } from '@playwright/test';

/** Requiere el sitio y la API en marcha (npm run dev, o la versión compilada). */
export default defineConfig({
  testDir: 'e2e',
  timeout: 45_000,
  fullyParallel: true,
  workers: 4,
  reporter: 'line',
  use: { baseURL: process.env.E2E_URL ?? 'http://localhost:3000', locale: 'es-AR', trace: 'retain-on-failure' },
  projects: [
    { name: 'escritorio', use: { ...devices['Desktop Chrome'] } },
    { name: 'movil', use: { ...devices['Pixel 7'] }, testIgnore: /admin/ },
  ],
});
