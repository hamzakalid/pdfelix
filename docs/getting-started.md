# Getting started

## Requirements

- **Node.js 22.12 or newer** (Node 22 or 24 LTS)
- About 300 MB of disk space for the Chrome that Puppeteer downloads (or an existing Chrome/Chromium)

## 1. Install

```bash
npm install @hamzakhaled/pdfelix
```

On install, Puppeteer downloads a matching Chrome into `~/.cache/puppeteer`. To use a Chrome you already have instead:

```bash
# skip the download
PUPPETEER_SKIP_DOWNLOAD=1 npm install @hamzakhaled/pdfelix

# tell pdfelix where Chrome is
export PDFELIX_CHROME_PATH=/usr/bin/google-chrome
```

## 2. Your first PDF

Create `hello.js`:

```js
const { toFile } = require('@hamzakhaled/pdfelix');

(async () => {
  await toFile(
    `<h1 style="color:#2563eb">Hello pdfelix</h1>
     <p>My first PDF.</p>`,
    'hello.pdf'
  );
  console.log('Done: hello.pdf');
})();
```

```bash
node hello.js
```

## 3. Add options

```js
await toFile(html, 'report.pdf', {
  format: 'A4',                    // or 'Letter', 'A3', ... or width/height
  landscape: false,
  margin: '20mm 15mm',             // CSS shorthand
  footer: 'Page {{page}} of {{pages}}',
  metadata: { title: 'Monthly report', author: 'Acme' },
});
```

Every option is documented in the [Options reference](options.md).

## 4. Choose your style of API

### A. One-line helpers (scripts, CLIs, small jobs)

```js
const { htmlToPdf, urlToPdf, fileToPdf, templateToPdf, toFile, toStream } = require('@hamzakhaled/pdfelix');
```

These share one browser that **starts on first use and closes itself after 2 s idle**, so scripts exit cleanly with no cleanup code.

### B. A reusable instance (servers, workers, high volume)

```js
const { createPdfElix } = require('@hamzakhaled/pdfelix');

const elix = createPdfElix({
  maxConcurrency: 4,              // pages rendered at the same time
  defaults: { format: 'A4', margin: '15mm' },
});

const pdf = await elix.generate('<h1>Fast, Chrome is already warm</h1>');

// when the process shuts down
await elix.close();
```

An instance keeps Chrome running, so later renders skip the browser startup (usually 0.5–1.5 s).

## 5. ES modules & TypeScript

```ts
import { createPdfElix, type PdfOptions } from '@hamzakhaled/pdfelix';

const options: PdfOptions = { format: 'A4', footer: { right: '{{page}}/{{pages}}' } };
const elix = createPdfElix({ defaults: options });
```

Type definitions ship with the package; nothing else to install.

## 6. Run the examples

```bash
git clone https://github.com/hamzakalid/pdfelix
cd pdfelix && npm install
npm run examples
open examples/output/        # or explorer / xdg-open
```

## Writing HTML that prints well

| Tip | CSS |
|---|---|
| Force a page break | `.page { page-break-after: always; }` or `break-after: page` |
| Keep a block together | `page-break-inside: avoid;` |
| Repeat table headers on every page | `thead { display: table-header-group; }` |
| Keep colors/backgrounds | on by default (`printBackground: true`) |
| Set page size in CSS | `@page { size: A5; margin: 10mm }` + `preferCSSPageSize: true` |
| Hide things in print only | `@media print { .no-print { display: none } }` |
| Use web fonts | `<link href="https://fonts.googleapis.com/...">`: pdfelix waits for fonts by default |
