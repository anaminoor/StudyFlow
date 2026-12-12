import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Vitest (npm test): run tests in jsdom, a browser-like environment, so React components can
  // render. setupTests.js adds extra matchers such as toBeInTheDocument().
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.js',
  },
})
