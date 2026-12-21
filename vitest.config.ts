import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    testTimeout: 60_000,
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}', 'tests/**/*.test.ts'],
    coverage: {
      // Ratchet medido 21/12/2026 no nascimento (src/App.tsx + src/lib/**):
      // local 96,23/85,58/95,80/97,40. Piso abaixo do medido com margem
      // para variação de ambiente; meta: subir sempre.
      thresholds: { statements: 94, branches: 85, functions: 92, lines: 95 },
      provider: 'v8',
      reporter: ['text', 'json-summary'],
      include: ['src/lib/**', 'src/App.tsx'],
    },
  },
});
