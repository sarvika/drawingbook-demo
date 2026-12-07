import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist/**', 'node_modules/**'] },
  {
    files: ['src/**/*.{ts,tsx}', 'vite.config.ts', 'vitest.config.ts'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    languageOptions: { ecmaVersion: 2022, globals: globals.browser },
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      // Already enforced by the compiler (noUnusedLocals, noUnusedParameters)
      '@typescript-eslint/no-unused-vars': 'off',
    },
  },
  {
    // The examples are modules of example components, read by name; main.tsx files are entry points
    files: ['src/examples/**', 'src/main.tsx', 'src/shell/main.tsx'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  { files: ['vite.config.ts', 'vitest.config.ts'], languageOptions: { globals: globals.node } },
)
