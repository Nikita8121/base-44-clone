// @ts-check
import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import boundaries from 'eslint-plugin-boundaries';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// ---------------------------------------------------------------------------
// Restricted imports. ESLint does not merge options of the same rule across
// config blocks, so each file group gets the full list it needs.
// ---------------------------------------------------------------------------
const noGeneratedPrisma = {
  group: ['**/prisma/generated', '**/prisma/generated/**'],
  message: "Import from 'infra/prisma' instead of the generated client.",
};
const noPrismaServiceOutsideRepositories = {
  group: ['**/infra/prisma'],
  importNames: ['PrismaService'],
  message: 'Only repositories may use PrismaService. Go through the module repository.',
};
const nestRouteDecorators = {
  name: '@nestjs/common',
  importNames: ['Get', 'Post', 'Put', 'Patch', 'Delete', 'Body', 'Param', 'Query', 'Req', 'Res'],
  message: 'Routes come from @app/contracts: use @Contract(route) and @Input().',
};

// ---------------------------------------------------------------------------
// Architecture boundaries (eslint-plugin-boundaries)
// ---------------------------------------------------------------------------
const index = { fileInternalPath: 'index.{ts,tsx}' };

const boundariesConfig = {
  files: ['backend/src/**/*.ts', 'web/src/**/*.{ts,tsx}'],
  plugins: { boundaries },
  settings: {
    'boundaries/root-path': import.meta.dirname,
    'boundaries/legacy-templates': false,
    'import/resolver': {
      typescript: {
        alwaysTryTypes: true,
        noWarnOnMultipleProjects: true,
        project: ['backend/tsconfig.json', 'web/tsconfig.json', 'packages/contracts/tsconfig.json'],
      },
    },
    'boundaries/elements': [
      { type: 'contracts', pattern: 'packages/contracts', partialMatch: false },
      // backend
      {
        type: 'be-module',
        pattern: 'backend/src/modules/*',
        partialMatch: false,
        capture: ['name'],
      },
      { type: 'be-infra', pattern: 'backend/src/infra/*', partialMatch: false, capture: ['name'] },
      {
        type: 'be-common',
        pattern: 'backend/src/common/*',
        partialMatch: false,
        capture: ['name'],
      },
      // web (Feature-Sliced Design)
      { type: 'fsd-app', pattern: 'web/src/app', partialMatch: false },
      { type: 'fsd-pages', pattern: 'web/src/pages/*', partialMatch: false, capture: ['slice'] },
      {
        type: 'fsd-features',
        pattern: 'web/src/features/*',
        partialMatch: false,
        capture: ['slice'],
      },
      {
        type: 'fsd-entities',
        pattern: 'web/src/entities/*',
        partialMatch: false,
        capture: ['slice'],
      },
      {
        type: 'fsd-shared',
        pattern: 'web/src/shared/*',
        partialMatch: false,
        capture: ['segment'],
      },
    ],
  },
  rules: {
    // Imports inside the same element (same module / slice) are not checked.
    'boundaries/dependencies': [
      'error',
      {
        default: 'disallow',
        message:
          '{{ from.element.types.[0] }} must not import this {{ to.element.types.[0] }} file. Other modules/slices are reachable only through their index.ts; see .claude/rules.',
        policies: [
          { allow: { to: { element: { type: 'contracts' } } } },
          // backend
          {
            from: { element: { type: 'be-module' } },
            allow: [
              { to: { element: { type: 'be-module', ...index } } },
              { to: { element: { type: 'be-infra', ...index } } },
              { to: { element: { type: 'be-common', ...index } } },
            ],
          },
          {
            from: { element: { type: ['be-infra', 'be-common'] } },
            allow: [
              { to: { element: { type: 'be-infra', ...index } } },
              { to: { element: { type: 'be-common', ...index } } },
            ],
          },
          // web: app → pages → features → entities → shared
          {
            from: { element: { type: 'fsd-app' } },
            allow: {
              to: {
                element: {
                  type: ['fsd-pages', 'fsd-features', 'fsd-entities', 'fsd-shared'],
                  ...index,
                },
              },
            },
          },
          {
            from: { element: { type: 'fsd-pages' } },
            allow: {
              to: { element: { type: ['fsd-features', 'fsd-entities', 'fsd-shared'], ...index } },
            },
          },
          {
            from: { element: { type: 'fsd-features' } },
            allow: { to: { element: { type: ['fsd-entities', 'fsd-shared'], ...index } } },
          },
          {
            from: { element: { type: 'fsd-entities' } },
            allow: { to: { element: { type: 'fsd-shared', ...index } } },
          },
          {
            from: { element: { type: 'fsd-shared' } },
            allow: { to: { element: { type: 'fsd-shared', ...index } } },
          },
        ],
      },
    ],
  },
};

export default defineConfig(
  globalIgnores([
    '**/dist/**',
    '**/node_modules/**',
    '**/.turbo/**',
    '**/coverage/**',
    'backend/src/infra/prisma/generated/**',
    '31-esim-game-api-master/**',
  ]),

  js.configs.recommended,
  tseslint.configs.recommended,

  // Type-aware rules for all TS sources (uses each package's tsconfig).
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': [
        'error',
        { checksVoidReturn: { attributes: false } },
      ],
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { fixStyle: 'inline-type-imports', disallowTypeAnnotations: false },
      ],
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },

  // Backend: Nest DI relies on runtime class imports — `consistent-type-imports`
  // would turn injected classes into type-only imports and break emitDecoratorMetadata.
  {
    files: ['backend/**/*.ts'],
    languageOptions: { globals: globals.node },
    rules: {
      '@typescript-eslint/consistent-type-imports': 'off',
      '@typescript-eslint/no-extraneous-class': 'off',
      'no-restricted-imports': ['error', { patterns: [noGeneratedPrisma] }],
    },
  },
  {
    files: ['backend/src/modules/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [noGeneratedPrisma, noPrismaServiceOutsideRepositories] },
      ],
    },
  },
  {
    files: ['backend/src/modules/*/repositories/**/*.ts'],
    rules: { 'no-restricted-imports': ['error', { patterns: [noGeneratedPrisma] }] },
  },
  {
    files: ['backend/src/modules/*/controllers/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [nestRouteDecorators],
          patterns: [noGeneratedPrisma, noPrismaServiceOutsideRepositories],
        },
      ],
    },
  },
  {
    files: ['backend/src/infra/prisma/**/*.ts'],
    rules: { 'no-restricted-imports': 'off' },
  },

  boundariesConfig,

  {
    files: ['packages/**/*.ts'],
    languageOptions: { globals: globals.node },
  },

  {
    files: ['web/**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    extends: [reactHooks.configs.flat.recommended, reactRefresh.configs.vite],
  },

  // Root-level JS config files.
  {
    files: ['*.js'],
    languageOptions: { globals: globals.node },
  },

  // Must be last: turns off rules that conflict with Prettier.
  prettier,
);
