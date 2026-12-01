
import { defineConfig } from 'vitest/config'
import tsconfgPath from 'vite-tsconfig-paths'

export default defineConfig({
  plugins: [tsconfgPath()],

  test: {
    // Executa somente os testes que dependem do banco
    include: ['src/**/*.dbtest.ts'],

    // Tempo máximo para cada teste e hook
    testTimeout: 15000,
    hookTimeout: 15000,
  },
})