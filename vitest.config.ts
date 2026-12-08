import { defineConfig } from 'vitest/config';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string };

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
    exclude: [
      '**/node_modules/**',
      'src/**/*.node.test.ts',
      'src/**/*.node-test.ts',
      'src/data/masariReels.test.ts',
      'src/utils/accueilSimplifie.test.ts',
      'src/utils/boussoleSujet.test.ts',
      'src/utils/flashcardsBank.test.ts',
      'src/utils/flashcardsUI.test.ts',
      'src/utils/navigationHelpers.test.ts',
      'src/data/methodologie/*.test.ts',
    ],
    globals: true,
    coverage: {
      provider: 'v8',
      exclude: ['src/main.tsx', 'src/**/*.test.{ts,tsx}', 'src/vite-env.d.ts'],
    },
  },
});
