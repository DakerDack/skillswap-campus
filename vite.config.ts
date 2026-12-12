import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: { output: { manualChunks: { 'mock-worker': ['msw/browser'] } } },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.{ts,tsx}', 'src/features/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/shared/api/**/*.ts', 'src/shared/mocks/**/*.ts'],
      exclude: [
        'src/shared/mocks/browser.ts',
        'src/shared/mocks/node.ts',
        'src/shared/mocks/seed.ts',
      ],
      reporter: ['text', 'html'],
      thresholds: { lines: 80, functions: 80, statements: 80, branches: 80 },
    },
  },
});
