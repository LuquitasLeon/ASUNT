import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

// SWC emite los metadatos de decoradores que usa la inyección de Nest.
const plugins = [swc.vite({ module: { type: 'es6' }, jsc: { target: 'es2022', parser: { syntax: 'typescript', decorators: true }, transform: { legacyDecorator: true, decoratorMetadata: true } } })];

export default defineConfig({
  test: {
    projects: [
      { plugins, test: { name: 'unitarias', include: ['test/unit/**/*.test.ts'] } },
      { plugins, test: { name: 'integracion', include: ['test/integration/**/*.test.ts'], globalSetup: ['test/integration/database.ts'], testTimeout: 20_000, hookTimeout: 60_000, fileParallelism: false } },
    ],
  },
});
