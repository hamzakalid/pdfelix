<h1 align="center">pdfelix</h1>

<p align="center">
  <b>Turn HTML into beautiful PDFs with Node.js. Simple to start, complete when you need it.</b><br>
  HTML strings · URLs · files · templates → PDF, with headers, footers, page numbers, watermarks, metadata, merging, batch rendering and a CLI.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@hamzakhaled/pdfelix"><img src="https://img.shields.io/npm/v/@hamzakhaled/pdfelix.svg" alt="npm version"></a>
  <a href="https://github.com/hamzakalid/pdfelix/actions"><img src="https://github.com/hamzakalid/pdfelix/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://www.npmjs.com/package/@hamzakhaled/pdfelix"><img src="https://img.shields.io/npm/dm/@hamzakhaled/pdfelix.svg" alt="downloads"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/npm/l/@hamzakhaled/pdfelix.svg" alt="license"></a>
</p>

<p align="center">
  <a href="https://hamzakalid.github.io/pdfelix/">📖 Documentation</a> ·
  <a href="./examples">💡 Examples</a> ·
  <a href="https://hamzakalid.github.io/pdfelix/#/api">🔧 API</a> ·
  <a href="https://hamzakalid.github.io/pdfelix/#/cli">⌨️ CLI</a>
</p>

---

## Why pdfelix?

pdfelix uses headless Chrome (through [Puppeteer](https://pptr.dev)), so **if it looks right in Chrome, it looks right in your PDF**: modern CSS, flexbox, grid, web fonts, SVG, JavaScript charts, and right-to-left languages such as Arabic.

On top of Chrome it adds what you would otherwise build yourself:

| Feature | |
|---|---|
| 🧾 **Any input** | HTML string, URL, local file (with relative assets), template + data |
| 📄 **Page control** | A0–A6, Letter, Legal, custom sizes, CSS `@page`, margins shorthand, landscape, scale, page ranges |
| 🔢 **Headers & footers** | `"Page {{page}} of {{pages}}"`, 3-column layouts, custom HTML, proper sizing |
| 🧩 **Templates** | Built-in engine: `{{var}}`, `{{#each}}`, `{{#if}}`, helpers (`currency`, `date`, `number`...) |
| 💧 **Watermarks** | Text or image, opacity, angle, color, selected pages |
| 🏷️ **Metadata** | Title, author, subject, keywords, language; auto title from `<title>` |
| 📚 **Merge & inspect** | Combine PDFs, read page count / size / metadata |
| ⚡ **Performance** | Browser reuse, concurrency limit, parallel batch rendering, retries |
| 🔒 **Security** | Offline mode, domain allow/block lists, request filter, JS toggle |
| 🌍 **RTL** | `direction: 'rtl'` for Arabic, Hebrew, Persian, Urdu (headers/footers too) |
| 🛠️ **Developer UX** | TypeScript types, ESM + CommonJS, typed errors, events, hooks, CLI |

## Installation

```bash
npm install @hamzakhaled/pdfelix
```

> Requires **Node.js 22.12+** (Node 22 or 24 LTS). Puppeteer downloads a compatible Chrome during install.
> To use your own Chrome instead, set `PDFELIX_CHROME_PATH=/path/to/chrome` (see [Troubleshooting](https://hamzakalid.github.io/pdfelix/#/troubleshooting)).

## Quick start

```js
const { htmlToPdf, toFile } = require('@hamzakhaled/pdfelix');

// 1. Get a Buffer
const pdf = await htmlToPdf('<h1>Hello world</h1>');

// 2. Or write straight to disk
await toFile('<h1>Hello world</h1>', 'hello.pdf');
```

ES modules / TypeScript:

```ts
import { htmlToPdf } from '@hamzakhaled/pdfelix';
const pdf = await htmlToPdf('<h1>Hello</h1>', { format: 'Letter', landscape: true });
```

The one-line helpers share one browser, which closes itself after 2 seconds of inactivity, so your script exits on its own.

## Everyday examples

### From a URL, a file, or a template

```js
const { urlToPdf, fileToPdf, templateToPdf } = require('@hamzakhaled/pdfelix');

await urlToPdf('https://example.com', { emulateMedia: 'screen' });
await fileToPdf('./report.html');          // relative CSS/images resolve next to the file
await templateToPdf('<h1>Hi {{ name }}</h1>', { name: 'Sara' });
```

### Page numbers, headers and footers

```js
await toFile(html, 'report.pdf', {
  format: 'A4',
  margin: '20mm 15mm',
  header: { left: '{{title}}', right: '{{date}}' },
  footer: { left: 'Confidential', right: 'Page {{page}} of {{pages}}' },
});
```

### Invoice from a template file + data

```js
const { createPdfElix } = require('@hamzakhaled/pdfelix');
const elix = createPdfElix();

await elix.toFile(
  { templateFile: './invoice.html', data: { customer, items, total } },
  './out/invoice-42.pdf',
  { metadata: { author: 'Acme Inc.' }, watermark: invoice.paid ? undefined : 'UNPAID' }
);

await elix.close();
```

```html
<!-- invoice.html -->
<h1>Invoice #{{ number }}</h1>
{{#each items}}
  <tr><td>{{ @number }}</td><td>{{ name }}</td><td>{{ currency price "SAR" }}</td></tr>
{{/each}}
<p>Total: <b>{{ currency total "SAR" }}</b></p>
```

### Web server (Express)

```js
const elix = createPdfElix({ maxConcurrency: 4, defaults: { offline: true } });

app.get('/invoice/:id', async (req, res, next) => {
  try {
    const pdf = await elix.generate({ templateFile: 'invoice.html', data: await getInvoice(req.params.id) });
    res.type('application/pdf').set('Content-Disposition', 'inline; filename="invoice.pdf"').send(pdf);
  } catch (err) { next(err); }
});

process.on('SIGTERM', () => elix.close());
```

### Batch, merge and watermark

```js
const results = await elix.batch(
  users.map((u) => ({ input: { template, data: u }, output: `out/${u.id}.pdf` })),
  { concurrency: 4, onProgress: ({ done, total }) => console.log(`${done}/${total}`) }
);

const book = await mergePdfs([cover, chapter1, './appendix.pdf']);
await toFile(html, 'contract.pdf', { watermark: { text: 'DRAFT', opacity: 0.1 } });
```

### Arabic / RTL

```js
await toFile(arabicHtml, 'report-ar.pdf', {
  direction: 'rtl',
  footer: { center: 'صفحة {{page}} من {{pages}}' },
});
```

### CLI

```bash
npx @hamzakhaled/pdfelix page.html -o page.pdf --format A4 --footer "Page {{page}} of {{pages}}"
npx @hamzakhaled/pdfelix https://example.com -o site.pdf --media screen
npx @hamzakhaled/pdfelix invoice.html --data invoice.json -o invoice.pdf --watermark DRAFT
npx @hamzakhaled/pdfelix merge a.pdf b.pdf -o all.pdf
```

## API at a glance

| Function | Returns | Description |
|---|---|---|
| `htmlToPdf(html, options?)` | `Promise<Buffer>` | HTML string → PDF |
| `urlToPdf(url, options?)` | `Promise<Buffer>` | Web page → PDF |
| `fileToPdf(path, options?)` | `Promise<Buffer>` | Local HTML file → PDF |
| `templateToPdf(tpl, data, options?)` | `Promise<Buffer>` | Template + data → PDF |
| `generate(input, options?)` | `Promise<Buffer>` | Any input → PDF |
| `toFile(input, path, options?)` | `Promise<string>` | Render and save, returns the absolute path |
| `toStream(input, options?)` | `Promise<Readable>` | Render as a stream |
| `batch(jobs, options?)` | `Promise<BatchResult[]>` | Parallel rendering |
| `mergePdfs(inputs, options?)` | `Promise<Buffer>` | Merge PDFs |
| `getPdfInfo(pdf)` | `Promise<PdfInfo>` | Page count, size, metadata |
| `createPdfElix(config?)` | `PdfElix` | Reusable instance (recommended for servers) |
| `render(tpl, data)` / `compile(tpl)` | `string` / `fn` | Template engine on its own |

Full reference: **[API documentation](https://hamzakalid.github.io/pdfelix/#/api)** · **[All options](https://hamzakalid.github.io/pdfelix/#/options)**

## Examples

The [`examples/`](./examples) folder has 13 runnable scripts: basic, URL, file, headers/footers, invoice template, watermark, merge, batch, HTTP server, Arabic RTL, custom sizes (receipts, business cards), advanced (events, hooks, security, errors) and ESM.

```bash
git clone https://github.com/hamzakalid/pdfelix && cd pdfelix
npm install
npm run examples        # PDFs appear in examples/output/
```

## Documentation

- [Getting started](https://hamzakalid.github.io/pdfelix/#/getting-started)
- [Options reference](https://hamzakalid.github.io/pdfelix/#/options)
- [Templates](https://hamzakalid.github.io/pdfelix/#/templates)
- [Headers & footers](https://hamzakalid.github.io/pdfelix/#/headers-footers)
- [Recipes](https://hamzakalid.github.io/pdfelix/#/recipes) (Express, NestJS, Docker, invoices, charts, RTL)
- [Production & deployment](https://hamzakalid.github.io/pdfelix/#/deployment)
- [Publishing this package to npm & GitHub](https://hamzakalid.github.io/pdfelix/#/publishing)
- [Troubleshooting](https://hamzakalid.github.io/pdfelix/#/troubleshooting)

## Contributing

PRs are welcome. See [CONTRIBUTING.md](./CONTRIBUTING.md).

## License

[MIT](./LICENSE)
