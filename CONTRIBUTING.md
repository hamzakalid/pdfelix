# Contributing to pdfelix

Thanks for helping! 🙌

## Setup

```bash
git clone https://github.com/hamzakalid/pdfelix
cd pdfelix
npm install          # also downloads Chrome for Puppeteer
npm test
npm run examples     # PDFs in examples/output/
```

Using your own Chrome: `export PDFELIX_CHROME_PATH=/path/to/chrome`.

## Project layout

```
src/
  index.js         public API + one-line helpers
  index.mjs        ESM wrapper
  PdfElix.js      engine: browser lifecycle, rendering, batch
  options.js       defaults + validation
  headerFooter.js  header/footer templates
  template.js      template engine
  postprocess.js   watermark, metadata, merge, info (pdf-lib)
  errors.js        error classes
bin/pdfelix.js    CLI
types/index.d.ts   TypeScript definitions
test/              node:test suites (render.test.js needs Chrome)
examples/          runnable examples
docs/              documentation site (Docsify, GitHub Pages)
```

## Pull requests

1. Create a branch: `git checkout -b feat/my-feature`
2. Add tests for your change and keep `npm test` green.
3. Update `types/index.d.ts`, the docs, and the `CHANGELOG.md` "Unreleased" section.
4. Use [Conventional Commits](https://www.conventionalcommits.org): `feat: …`, `fix: …`, `docs: …`.
5. Open the PR. CI runs on Linux, macOS and Windows.

## Docs

```bash
npm run docs:serve   # http://localhost:3000
```
