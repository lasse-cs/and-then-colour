import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['_site/**'] },
  js.configs.recommended,
  {
    languageOptions: { globals: globals.browser },
    rules: { 'no-empty': ['error', { allowEmptyCatch: true }] },
  },
  // Classic scripts currently share global bindings.
  { files: ['*.js'], rules: { 'no-undef': 'off', 'no-unused-vars': 'off' } },
];
