import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig, globalIgnores } from 'eslint/config';

// ESLint setup (run with `npm run lint`).
//  - @eslint/js recommended: common JavaScript mistakes (unused variables, undefined names, ...)
//  - react-hooks recommended: the Rules of Hooks, effect dependencies, and React's newer checks
//    (no setState directly in effects, no impure code during render, ...)
//  - react-refresh: files that export components should only export components, so Vite's
//    hot reload keeps working while you edit
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [js.configs.recommended, reactHooks.configs.flat.recommended, reactRefresh.configs.vite],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
]);
