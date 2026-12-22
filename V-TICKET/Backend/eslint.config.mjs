import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';

// Lớp trong không phụ thuộc framework/hạ tầng (ADR-016); thay cho kiểm tra grep thủ công.
const innerLayerImports = {
  patterns: [
    { group: ['express', 'pg', 'zod', 'jsonwebtoken', 'argon2'], message: 'domain/application không import thư viện hạ tầng (ADR-016).' },
    { group: ['**/infrastructure/**', '**/presentation/**'], message: 'domain/application không import lớp ngoài (ADR-016).' },
  ],
};

export default defineConfig([
  globalIgnores(['dist', 'coverage']),
  {
    files: ['**/*.ts'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    languageOptions: { globals: globals.node },
    rules: {
      // Tiền tố `_` = cố ý bỏ qua (tham số middleware lỗi Express, field tách khỏi object).
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_', ignoreRestSiblings: true }],
    },
  },
  {
    files: ['src/**/domain/**/*.ts', 'src/**/application/**/*.ts'],
    rules: { 'no-restricted-imports': ['error', innerLayerImports] },
  },
]);
