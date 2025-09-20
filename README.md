# The Beardy Developer

## Font: Pixel Operator

This project is configured to use the Pixel Operator font as the main site font.

We self-host the font. Please add the following files under `public/fonts/pixel-operator/`:

- `PixelOperator-Regular.woff2`
- `PixelOperator-Regular.woff`
- `PixelOperator-Bold.woff2`
- `PixelOperator-Bold.woff`

You can obtain them from the official distribution (commonly under the SIL Open Font License). Make sure to include the license file (e.g., `OFL.txt`) in the same folder if required by the distribution.

Once the files are present, the font will be loaded via `@font-face` in `app/globals.scss` and applied globally to the `body`.

## Global SCSS Variables

- Variables live in `app/styles/_variables.scss`.
- They are loaded globally via `app/globals.scss` (imported once in `app/layout.tsx`).
- To use variables in any SCSS module, add at the top:
  `@use "../../app/styles/variables" as *;` (adjust the relative path accordingly)

No additional configuration is required.

## Internationalization (i18n)

- Default language: Spanish (es). Alternative: English (en).
- No subdomains or route folders are used; switching is client-side only.
- Translation files live under `public/locales/` (served statically by Next.js).
- Files:
  - `public/locales/es.json`
  - `public/locales/en.json`
- The app provides a lightweight context-based i18n utility (`i18n/translator.tsx`). Use `useI18n()` to access `t(key)` and current `locale`.
- Add `<Index />` anywhere to toggle languages.
- To add strings, add keys to both JSON files; components should call `t('your.key')`.
