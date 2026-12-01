<h1 align="center">pdfelix</h1>

<p align="center">
  <b>HTML to PDF for Node.js. Simple to start, complete when you need it.</b><br>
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

**pdfelix** is a Node.js library and command-line tool that converts HTML into PDF files. You give it an HTML string, a URL, a local `.html` file or a template with data. It renders the page in headless Chrome (through [Puppeteer](https://pptr.dev)) and gives you back a PDF as a `Buffer`, a stream or a file.

```js
const { toFile } = require('@hamzakhaled/pdfelix');

await toFile('<h1>Hello world</h1>', 'hello.pdf', { footer: 'Page {{page}} of {{pages}}' });
```

## At a glance

| | |
|---|---|
| **npm package** | [`@hamzakhaled/pdfelix`](https://www.npmjs.com/package/@hamzakhaled/pdfelix) |
| **Install** | `npm install @hamzakhaled/pdfelix` |
| **Import** | `require('@hamzakhaled/pdfelix')` or `import { htmlToPdf } from '@hamzakhaled/pdfelix'` |
| **Runs on** | Node.js 22.12 or newer. Server side only; it does not run in the browser |
| **Platforms** | Linux, macOS and Windows (tested in CI on all three, with Node 22 and 24) |
| **Rendering engine** | Headless Chrome through Puppeteer. Chrome is downloaded automatically on install |
| **Module formats** | CommonJS and ES modules |
| **TypeScript** | Type definitions are included. No `@types` package is needed |
| **CLI** | `pdfelix` command (`npx @hamzakhaled/pdfelix page.html`) |
| **Dependencies** | `puppeteer`, `pdf-lib` |
| **License** | MIT |

## Why pdfelix?

pdfelix uses headless Chrome, so **if it looks right in Chrome, it looks right in your PDF**: modern CSS, flexbox, grid, web fonts, SVG, JavaScript charts, and right-to-left languages such as Arabic.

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

## When to use it, and when not to

pdfelix is a good fit when your document is already HTML and CSS, or is easiest to design that way: invoices, receipts, reports, certificates, contracts, statements, tickets, exports of web pages.

It is not the right tool for every PDF job. An honest guide:

| You need | Use |
|---|---|
| HTML/CSS → PDF on a server, with page numbers, templates, watermarks or batch rendering | **pdfelix** |
| Full browser automation: screenshots, scraping, testing | [Puppeteer](https://pptr.dev) or [Playwright](https://playwright.dev) directly. pdfelix is built on Puppeteer and only covers PDF output |
| To draw a PDF programmatically without a browser (no HTML) | [PDFKit](https://pdfkit.org), [pdf-lib](https://pdf-lib.js.org) or [pdfmake](https://pdfmake.github.io/docs/) |
| To generate the PDF in the user's browser | [jsPDF](https://github.com/parallax/jsPDF) or pdfmake |
| React components as the layout language | [`@react-pdf/renderer`](https://react-pdf.org) |
| To fill forms in, or edit, existing PDFs | pdf-lib |

Trade-offs to know about: pdfelix needs a Chrome binary, so installs are larger and each concurrent page uses real memory (about 100–200 MB for typical documents). The first render launches Chrome; later renders reuse it.

**How is it different from calling Puppeteer's `page.pdf()` yourself?** pdfelix calls it for you and adds input detection, a template engine, a header/footer builder with page-number tokens, watermark/metadata/merge post-processing, a concurrency queue, batch rendering, retries, timeouts, typed errors and a CLI.

## Installation

```bash
npm install @hamzakhaled/pdfelix
```

> Requires **Node.js 22.12+** (Node 22 or 24 LTS). Puppeteer downloads a compatible Chrome during install.
> To use your own Chrome instead, set `PDFELIX_CHROME_PATH=/path/to/chrome` (see [Troubleshooting](https://hamzakalid.github.io/pdfelix/#/troubleshooting)).
> To skip the download, install with `PUPPETEER_SKIP_DOWNLOAD=1`.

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
import { htmlToPdf, type PdfOptions } from '@hamzakhaled/pdfelix';

const options: PdfOptions = { format: 'Letter', landscape: true };
const pdf: Buffer = await htmlToPdf('<h1>Hello</h1>', options);
```

The one-line helpers share one browser, which closes itself after 2 seconds of inactivity, so your script exits on its own.

## How do I…?

| Task | Use |
|---|---|
| Convert an HTML string to PDF | `htmlToPdf(html, options?)` |
| Convert a web page (URL) to PDF | `urlToPdf(url, options?)` |
| Convert a local HTML file to PDF | `fileToPdf(path, options?)` |
| Fill a template with data (invoice, certificate) | `templateToPdf(template, data, options?)` or `{ templateFile, data }` |
| Save the PDF to disk | `toFile(input, outputPath, options?)` |
| Stream the PDF in an HTTP response | `toStream(input, options?)` or `res.send(buffer)` |
| Add page numbers | `{ footer: 'Page {{page}} of {{pages}}' }` |
| Add a header and footer | `{ header: {...}, footer: {...} }` |
| Add a DRAFT / CONFIDENTIAL watermark | `{ watermark: 'DRAFT' }` |
| Set PDF title and author | `{ metadata: { title, author } }` |
| Use a custom page size (receipt, label, card) | `{ width: '80mm', height: '200mm' }` |
| Merge several PDFs into one | `mergePdfs([a, b, 'c.pdf'])` |
| Read page count and metadata | `getPdfInfo(pdf)` |
| Render many PDFs in parallel | `batch(jobs, { concurrency })` |
| Reuse one browser in a server | `createPdfElix(config)` |
| Render Arabic / Hebrew (RTL) | `{ direction: 'rtl' }` |
| Wait for a chart or async content | `{ waitForSelector }`, `{ waitForFunction }` or `{ delay }` |
| Render untrusted HTML safely | `{ offline: true }` or `{ allowedDomains: [...] }` |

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

Tokens: `{{page}}`, `{{pages}}`, `{{date}}`, `{{title}}`, `{{url}}`. A header or footer can be a plain string (centered), a `{ left, center, right }` object, or `{ html }` for full custom HTML with inline styles.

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

`batch()` never throws for a single failed job. Check `result.ok` on each result.

### Custom page size (receipts, labels, cards)

```js
await toFile(receiptHtml, 'receipt.pdf', { width: '80mm', height: '200mm', margin: 0 });
```

### Charts and other JavaScript-rendered content

```js
await toFile({ url: 'https://app.example.com/report/42' }, 'report.pdf', {
  waitForSelector: '#chart-ready',   // wait until the page signals it is done
  emulateMedia: 'screen',
});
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
npx @hamzakhaled/pdfelix info all.pdf
```

After `npm install -g @hamzakhaled/pdfelix` the command is simply `pdfelix`. Run `pdfelix --help` for every flag.

## Inputs

Every render function accepts the same input. Strings are detected automatically:

| You pass | Treated as |
|---|---|
| `'<h1>Hi</h1>'` | HTML |
| `'https://example.com'`, `'file:///…'`, `'data:…'` | URL |
| `'./report.html'` (no `<`, ends in `.html` / `.htm` / `.xhtml`) | Local file |
| `Buffer` | HTML (UTF-8) |

In applications, prefer the explicit object form:

```js
elix.generate({ html: '<h1>Hi</h1>' });
elix.generate({ url: 'https://example.com' });
elix.generate({ file: './templates/report.html' });
elix.generate({ template: '<h1>Hi {{ name }}</h1>', data: { name: 'Sara' } });
elix.generate({ templateFile: './invoice.html', data: invoice, helpers: { vat: (n) => n * 0.15 } });
```

Relative CSS, images and fonts resolve next to the file for `{ file }` and `{ templateFile }`. For HTML strings, set `baseUrl` to a folder or a URL.

## Options

The most used options. Every option is optional. Full list: **[Options reference](https://hamzakalid.github.io/pdfelix/#/options)**.

| Option | Type | Default | Description |
|---|---|---|---|
| `format` | string | `'A4'` | `Letter`, `Legal`, `Tabloid`, `Ledger`, `A0`–`A6` (case-insensitive) |
| `width`, `height` | number \| string | | Custom page size, for example `'80mm'`. Set both together; they replace `format` |
| `landscape` | boolean | `false` | Landscape orientation |
| `margin` | number \| string \| object | `'15mm'` | CSS shorthand (`'20mm 15mm'`) or `{ top, right, bottom, left }` |
| `scale` | number | `1` | From `0.1` to `2` |
| `printBackground` | boolean | `true` | Print background colors and images |
| `preferCSSPageSize` | boolean | `false` | Use the page size from CSS `@page` |
| `pageRanges` | string | all pages | For example `'1-5, 8'` |
| `header`, `footer` | string \| object | | Text, `{ left, center, right }` or `{ html }` |
| `direction` | `'ltr'` \| `'rtl'` | | Text direction for the document, header and footer |
| `waitUntil` | string | `'networkidle0'` | `load`, `domcontentloaded`, `networkidle0` or `networkidle2` |
| `waitForSelector` | string | | Wait until a CSS selector is visible |
| `waitForFunction` | string \| function | | Wait until a function in the page returns a truthy value |
| `delay` | number (ms) | | Extra wait before printing |
| `timeout` | number (ms) | `30000` | `0` disables the timeout |
| `emulateMedia` | `'print'` \| `'screen'` \| `null` | `'print'` | CSS media type |
| `baseUrl` | string | | Folder or URL for relative links in HTML strings |
| `css`, `scripts` | string \| string[] | | Extra CSS or JavaScript to inject |
| `javascript` | boolean | `true` | Set `false` to disable scripts in the page |
| `offline` | boolean | `false` | Block every network request |
| `allowedDomains`, `blockedDomains` | string[] | | Network allow list / block list (subdomains included) |
| `metadata` | object | | `title`, `author`, `subject`, `keywords`, `language`… |
| `watermark` | string \| object | | Text, or `{ text, image, opacity, angle, color, pages }` |
| `tagged` | boolean | `true` | Accessible (tagged) PDF |
| `outline` | boolean | `false` | PDF bookmarks generated from headings |
| `retries` | number | `0` | Retries after a browser crash |

Lengths are numbers (pixels) or strings with a unit: `mm`, `cm`, `in` or `px`.

## Templates

The built-in template engine has no dependencies and HTML-escapes values by default.

| Syntax | Meaning |
|---|---|
| `{{ name }}`, `{{ user.address.city }}` | Value, HTML-escaped |
| `{{{ html }}}` | Raw HTML (trusted content only) |
| `{{#if x}} … {{else}} … {{/if}}`, `{{#unless x}}` | Conditions |
| `{{#each list}} … {{/each}}` | Loop, with `@index`, `@number`, `@first`, `@last`, `@key` |
| `{{#with obj}} … {{/with}}` | Change scope |
| `{{ currency total "USD" }}` | Helper call |

Built-in helpers: `currency`, `number`, `date`, `upper`, `lower`, `default`, `json`, `length`, `add`, `subtract`, `multiply`, `divide`, `eq`, `ne`, `gt`, `lt`, `and`, `or`, `not`. You can pass your own with `helpers`.

Prefer Handlebars, EJS, Nunjucks, Pug or React? Render to an HTML string with your engine and pass the string to pdfelix.

## Servers: reuse one instance

```js
const { createPdfElix } = require('@hamzakhaled/pdfelix');

const elix = createPdfElix({
  maxConcurrency: 4,                // pages rendered at the same time (default 4)
  defaults: { format: 'A4' },       // options applied to every render
});

const pdf = await elix.generate('<h1>Hello</h1>');
await elix.close();                 // on shutdown
```

| Config | Default | Description |
|---|---|---|
| `maxConcurrency` | `4` | Maximum pages rendered at once. Extra renders wait in a queue |
| `defaults` | `{}` | Options applied to every render |
| `retries` | `0` | Default retries after a browser crash |
| `idleTimeout` | `0` | Close Chrome after this many ms idle (`0` = keep it open) |
| `executablePath` | | Path to your own Chrome or Chromium |
| `launch` | `{}` | Extra Puppeteer launch options |
| `browserWSEndpoint` | | Connect to a remote browser instead of launching one |
| `browser` | | Reuse an existing Puppeteer `Browser` |

Instance methods: `generate`, `toFile`, `toStream`, `toBase64`, `batch`, `merge`, `info`, `launch`, `close`.
Events: `launch`, `close`, `render:start`, `render:done`, `render:error`, `retry`.

## Error handling

Every error thrown by pdfelix extends `PdfElixError` and has a stable `code`.

| Class | `code` | Thrown when |
|---|---|---|
| `InputError` | `PDFELIX_INPUT` | Input is missing or invalid, a file is not found, or a URL answers HTTP 400 or higher |
| `OptionsError` | `PDFELIX_OPTIONS` | An option has an invalid value |
| `TemplateError` | `PDFELIX_TEMPLATE` | A template cannot be parsed or rendered |
| `TimeoutError` | `PDFELIX_TIMEOUT` | Rendering took longer than `timeout` |
| `BrowserError` | `PDFELIX_BROWSER` | Chrome could not be launched, or it crashed |

```js
const { htmlToPdf, TimeoutError, InputError } = require('@hamzakhaled/pdfelix');

try {
  await htmlToPdf(html, { timeout: 15000 });
} catch (err) {
  if (err instanceof TimeoutError) return res.status(504).end();
  if (err instanceof InputError) return res.status(400).json({ error: err.message });
  throw err;
}
```

## Security

Rendering HTML means running a real browser. If any part of the HTML or URL comes from users, treat it like running untrusted code.

```js
const elix = createPdfElix({
  defaults: {
    offline: true,      // no network requests at all
    javascript: false,  // no scripts, when you do not need charts
    timeout: 15000,
  },
});
```

- Use `{{ }}` (escaped) for user data in templates. Never use `{{{ }}}` for it.
- Use `allowedDomains` when you need a few external assets, such as your CDN or web fonts.
- Chrome is launched with `--no-sandbox` by default, because most Docker images need it. Enable the sandbox and run as a non-root user when you can.

More in the [Security guide](https://hamzakalid.github.io/pdfelix/#/security).

## Requirements and deployment

- **Node.js** 22.12 or newer.
- **Chrome** is downloaded by Puppeteer on install. Use your own with `executablePath` or `PDFELIX_CHROME_PATH`.
- **Docker / Linux servers** need Chrome's system libraries and fonts (install Noto fonts for Arabic, CJK and emoji). A ready Dockerfile is in the [deployment guide](https://hamzakalid.github.io/pdfelix/#/deployment).
- **Serverless** (AWS Lambda, Vercel): use `@sparticuz/chromium` and pass its `executablePath` and `args`. See the deployment guide.
- **Remote browser** (browserless, a Chrome container): pass `browserWSEndpoint`.
- **Memory**: plan for about 100–200 MB per concurrent page for typical documents.

## Usage notes

Short rules that prevent the most common mistakes. They are useful for people and for AI coding assistants writing code against this package.

1. The package name is scoped: **`@hamzakhaled/pdfelix`**. There is no unscoped `pdfelix` package on npm.
2. Every render function is `async` and resolves to a Node.js `Buffer` (`toFile` resolves to the absolute path, `toStream` to a `Readable`).
3. In a server, create **one** instance with `createPdfElix()` at startup, reuse it for every request, and call `await elix.close()` on shutdown. Do not create an instance per request.
4. The one-line helpers (`htmlToPdf`, `toFile`…) share one browser that closes itself after 2 seconds idle. That is fine for scripts and CLIs.
5. `width` and `height` must be set together. They replace `format`.
6. Relative asset paths inside an HTML **string** need `baseUrl`. `{ file }` and `{ templateFile }` resolve next to the file.
7. Custom header and footer HTML supports inline styles only.
8. The template engine has no nested sub-expressions such as `{{#if (eq a b)}}`. Put a boolean in your data, or write a helper.
9. For user-supplied HTML, render with `offline: true` or `allowedDomains`.

## FAQ

**Does it work in the browser or in a frontend framework?**
No. pdfelix runs in Node.js and drives a Chrome process. Call it from your server, an API route or a script.

**Do I have to install Chrome myself?**
No. Puppeteer downloads a matching Chrome when you install the package. You can point to your own with `executablePath` or `PDFELIX_CHROME_PATH`.

**Does it support TypeScript and ES modules?**
Yes. Types are bundled, and both `import` and `require` work.

**How do I add page numbers?**
`{ footer: 'Page {{page}} of {{pages}}' }`.

**Can I use Handlebars, EJS or React for the HTML?**
Yes. Render to an HTML string first, then pass the string to `htmlToPdf()`.

**Does it handle Arabic, Hebrew, Chinese, Japanese or emoji?**
Yes, as long as the fonts are installed on the machine or loaded as web fonts. Use `direction: 'rtl'` for right-to-left documents.

**My chart or async content is missing from the PDF.**
Wait for it: `waitForSelector`, `waitForFunction` or `delay`. Use `emulateMedia: 'screen'` if your print CSS hides it.

**Why is the first PDF slower than the next ones?**
The first render launches Chrome. Reuse one instance with `createPdfElix()` and later renders skip that cost.

**Can it run in Docker, on AWS Lambda or on Vercel?**
Yes. See [Production & deployment](https://hamzakalid.github.io/pdfelix/#/deployment).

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
| `closeBrowser()` | `Promise<void>` | Close the shared browser used by the one-line helpers |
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
- [Inputs](https://hamzakalid.github.io/pdfelix/#/inputs)
- [Options reference](https://hamzakalid.github.io/pdfelix/#/options)
- [Templates](https://hamzakalid.github.io/pdfelix/#/templates)
- [Headers & footers](https://hamzakalid.github.io/pdfelix/#/headers-footers)
- [Watermarks, metadata & merging](https://hamzakalid.github.io/pdfelix/#/post-processing)
- [API](https://hamzakalid.github.io/pdfelix/#/api) · [CLI](https://hamzakalid.github.io/pdfelix/#/cli) · [Errors & events](https://hamzakalid.github.io/pdfelix/#/errors-events)
- [Recipes](https://hamzakalid.github.io/pdfelix/#/recipes) (Express, NestJS, Docker, invoices, charts, RTL)
- [Performance](https://hamzakalid.github.io/pdfelix/#/performance) · [Security](https://hamzakalid.github.io/pdfelix/#/security)
- [Production & deployment](https://hamzakalid.github.io/pdfelix/#/deployment)
- [Troubleshooting](https://hamzakalid.github.io/pdfelix/#/troubleshooting)

**Plain-text docs for AI tools:** [`llms.txt`](https://hamzakalid.github.io/pdfelix/llms.txt) is a short index, and [`llms-full.txt`](https://hamzakalid.github.io/pdfelix/llms-full.txt) is the whole documentation in one file.

## Contributing

PRs are welcome. See [CONTRIBUTING.md](./CONTRIBUTING.md).

## License

[MIT](./LICENSE)
