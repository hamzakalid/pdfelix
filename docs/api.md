# API

```js
const pdfelix = require('@hamzakhaled/pdfelix');          // CommonJS
import pdfelix, { htmlToPdf } from '@hamzakhaled/pdfelix'; // ESM / TypeScript
```

## One-line helpers

These share one lazily started browser that closes after 2 s idle.

### `htmlToPdf(html, options?)` → `Promise<Buffer>`
```js
const pdf = await htmlToPdf('<h1>Hi</h1>', { format: 'A5' });
```

### `urlToPdf(url, options?)` → `Promise<Buffer>`
```js
const pdf = await urlToPdf('https://example.com', { emulateMedia: 'screen' });
```

### `fileToPdf(path, options?)` → `Promise<Buffer>`
```js
const pdf = await fileToPdf('./report.html');
```

### `templateToPdf(template, data?, options?)` → `Promise<Buffer>`
```js
const pdf = await templateToPdf('<h1>{{ title }}</h1>', { title: 'Hello' });
```

### `generate(input, options?)` → `Promise<Buffer>`
Accepts any [input](inputs.md).

### `toFile(input, outputPath, options?)` → `Promise<string>`
Renders and writes the file, creating missing folders. Resolves to the absolute path.

### `toStream(input, options?)` → `Promise<Readable>`
```js
(await toStream(html)).pipe(res);
```

### `batch(jobs, options?)` → `Promise<BatchResult[]>`
See [`elix.batch`](#elixbatchjobs-options).

### `closeBrowser()` → `Promise<void>`
Closes the shared browser right away (optional).

## `createPdfElix(config?)` / `new PdfElix(config?)`

Creates an independent engine with its own browser. **Use one per process** in servers.

```js
const { createPdfElix } = require('@hamzakhaled/pdfelix');
const elix = createPdfElix({ maxConcurrency: 4, defaults: { format: 'A4' } });
```

See [Instance configuration](options.md#instance-configuration-createpdfelixconfig).

### `elix.generate(input, options?)` → `Promise<Buffer>`
### `elix.toFile(input, outputPath, options?)` → `Promise<string>`
### `elix.toStream(input, options?)` → `Promise<Readable>`
### `elix.toBase64(input, options?)` → `Promise<string>`

```js
await sendEmail({ attachments: [{ filename: 'invoice.pdf', content: await elix.toBase64(html), encoding: 'base64' }] });
```

### `elix.batch(jobs, options?)`

Renders many documents in parallel. **A failed job never rejects the whole batch.** Check `ok` on each result.

```js
const results = await elix.batch(
  [
    { id: 'a', input: '<h1>A</h1>' },                                  // -> result.buffer
    { id: 'b', input: { templateFile: 't.html', data }, output: 'out/b.pdf', options: { landscape: true } }, // -> result.path
  ],
  {
    concurrency: 4,
    onProgress: ({ done, total, result }) => console.log(`${done}/${total}`, result.ok),
  }
);
// [{ ok: true, index: 0, id: 'a', ms: 812, buffer }, { ok: true, index: 1, id: 'b', ms: 790, path }]
```

Results keep the order of `jobs`.

### `elix.merge(inputs, options?)` → `Promise<Buffer>`
### `elix.info(pdf)` → `Promise<PdfInfo>`
### `elix.launch()` → `Promise<Browser>`
Starts Chrome early (warm-up). Otherwise it starts on the first render.

### `elix.close()` → `Promise<void>`
Closes Chrome. Safe to call more than once. A later render launches it again.

### Events
`launch`, `close`, `render:start`, `render:done`, `render:error`, `retry`. See [Errors & events](errors-events.md).

## PDF utilities

### `mergePdfs(inputs, { metadata }?)` → `Promise<Buffer>` (alias `merge`)
### `getPdfInfo(pdf)` → `Promise<PdfInfo>`

See [Post-processing](post-processing.md).

## Template utilities

### `render(source, data?, { helpers }?)` → `string`
### `compile(source, { helpers }?)` → `(data) => string`
### `escapeHtml(value)` → `string`

See [Templates](templates.md).

## Constants

- `PAPER_FORMATS`: list of supported formats
- `DEFAULT_PDF_OPTIONS`: frozen default options

## Error classes

`PdfElixError`, `InputError`, `OptionsError`, `BrowserError`, `TimeoutError`, `TemplateError`. See [Errors & events](errors-events.md).

## TypeScript types

`PdfOptions`, `PdfInput`, `PdfElixConfig`, `BatchJob`, `BatchResult`, `PdfInfo`, `PdfMetadata`, `WatermarkOptions`, `HeaderFooter`, `Margin`, `PaperFormat`.
