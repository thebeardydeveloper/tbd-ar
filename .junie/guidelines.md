Project Development Guidelines

This document captures project-specific knowledge to help advanced contributors work efficiently on this repository.

1. Build and Configuration
- Stack: Next.js 14 (App Router) with React 18 and TypeScript. SCSS modules are used for styling.
- Node version: Verified with Node 22.x locally; Node ≥18 works with Next.js 14, but Node 20+ recommended. If using Node <20, adapt the testing section accordingly.
- Install dependencies: npm ci (preferred in CI) or npm install.
- Development server: npm run dev then open http://localhost:3000.
- Production build: npm run build; start with npm start.
- SCSS setup: sass is present in devDependencies. Styles use .module.scss and shared variables under app/styles (e.g., app/styles/_variables.scss). You can import variables via @use "@/app/styles/variables" as *; thanks to the configured @ alias (see below).
- TypeScript: Strict mode enabled; noEmit true (Next handles transpilation). ModuleResolution is bundler to align with Next.js.
- Next config: reactStrictMode enabled. Webpack alias is configured to resolve '@' to the project root, and sassOptions.includePaths includes the project root for Sass @use with '@/...'.
- Path alias: '@' points to the repository root for both TS/JS and Sass.
  - tsconfig.json: baseUrl "." and paths { "@/*": ["./*"] }.
  - next.config.js: config.resolve.alias['@'] = path.resolve(__dirname); sassOptions.includePaths = [path.resolve(__dirname)].
- i18n: JSON locale files under /locales (and public/locales if client-side loaders are used). Adjust based on actual i18n library; see i18n directory for app setup.

2. Testing
Given there is no dedicated testing framework configured in package.json, the simplest approach for quick unit tests is Node’s built-in test runner (node:test), available in Node ≥18.13 and very stable in Node 20+.

2.1 Configure testing
- No additional dependencies are required when using node:test.
- Suggested script (optional; add locally if you need a shortcut):
  - "test": "node --test" or "test": "node --test --test-reporter=spec" in package.json.
  - Do not commit script changes if your workflow doesn’t require them; CI can call node --test directly.
- Test file conventions: By default, node --test discovers files named *.test.{js,ts,tsx,mjs,cjs} or within a test directory. With TypeScript, Node will run via ts-node/transpile only if configured. In this project, prefer plain .js tests or run TS by pointing node to compiled code. For simplicity, create minimal .js tests alongside TS code when using node:test.

2.2 Add and run a simple test (demonstration)
Example minimal test file (JavaScript): create a file like tmp.sample.test.js at the repository root with the following content, then run and delete it after verification.

  import test from 'node:test';
  import assert from 'node:assert/strict';

  test('math works', () => {
    assert.equal(2 + 2, 4);
  });

Run the test:
- node --test tmp.sample.test.js
- Or run all tests discovered automatically: node --test

Note on module warning: If Node prints MODULE_TYPELESS_PACKAGE_JSON, either rename the test to tmp.sample.test.mjs, add "type": "module" to package.json (team decision), or switch to CommonJS syntax in the test:

  const test = require('node:test');
  const assert = require('node:assert/strict');

  test('math works', () => {
    assert.equal(2 + 2, 4);
  });

Cleanup after demonstration:
- Remove tmp.sample.test.js to keep the repo clean, as this project does not yet standardize on a committed testing framework.

2.3 Adding new tests
- If you need to expand testing in this repository consistently:
  - Option A (zero-deps): Keep using node:test with plain .js files under a tests/ directory or colocated with modules. Consider adding an npm script: "test": "node --test". For coverage, integrate c8 (npm i -D c8) and run: npx c8 node --test. Only add devDeps if the team agrees.
  - Option B (Jest/Vitest): If you require mocks, JSDOM, or TS-first support, consider adopting Vitest (fast, Vite-like) or Jest. Document and commit the chosen framework’s config, scripts, and setup files. This will require changes to package.json and possibly tsconfig paths and Next.js TS transpilation details (e.g., ts-node/register or SWC/Jest transformer). Do this only with team consensus.

3. Additional Development Notes
- App Router structure: The app directory is used; pages like app/page.tsx and global styles in app/globals.css|.scss indicate App Router conventions. Use server components by default; mark client components with 'use client'.
- Styling conventions:
  - SCSS modules for component-level styles (e.g., components/Sidebar/Sidebar.module.scss, components/Content/Content.module.scss).
  - Shared variables in app/styles/_variables.scss; import via @use with an alias. Keep variable names consistent (e.g., $space-6, $container-width, $sidebar-width).
  - Prefer CSS Modules class scoping. Keep global styles in app/globals.scss and app/globals.css minimal.
- i18n:
  - The app uses a lightweight context provider (i18n/translator.tsx) wired in app/layout.tsx. It fetches dictionaries from /public/locales/en.json and /public/locales/es.json on mount and stores the active locale in localStorage while updating <html lang="...">.
  - Locales also exist under /locales (non-public). Keep /public/locales as the source of truth for runtime fetches.
  - Use the useI18n() hook for translations; add new keys to both en.json and es.json.
  - If SSR translation becomes necessary, consider moving to next-intl or next-i18next; current approach is client-only.
- TypeScript/strictness: The repo uses "strict": true. Address any implicit any or nullability issues as they arise. Prefer explicit prop types in components.
- Performance & Debug:
  - React Strict Mode is enabled (next.config.js). Expect double invocation of certain lifecycles in dev.
  - For Next.js route or rendering issues, use next dev with DEBUG or inspect server logs. You can also run NODE_OPTIONS=--trace-warnings for deeper diagnostics.
- Known quirks:
  - The SCSS variables currently set $sidebar-width: 300px, while some copy text (public/locales/* content.p1) still mentions 200px. The layout uses 300px; update copy or variables consistently when changing layout specs.
- Adding dependencies: Prefer exact or caret versions consistent with current tooling (Next 14, React 18). Avoid introducing heavy test frameworks unless needed.

Appendix: Verified test demonstration
- A simple node:test example was executed locally with Node v22 and passed:
  - Created tmp.sample.test.js at repo root, ran node --test tmp.sample.test.js, observed a MODULE_TYPELESS_PACKAGE_JSON warning (expected under ESM syntax without "type":"module").
  - The test passed. The temporary test file was then deleted to keep the repo clean.
