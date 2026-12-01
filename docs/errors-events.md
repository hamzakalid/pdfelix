# Errors & events

## Error classes

Every error thrown by pdfelix extends `PdfElixError` and has a stable `code`.

| Class | `code` | Thrown when |
|---|---|---|
| `InputError` | `PDFELIX_INPUT` | No/invalid input, file not found, URL returned HTTP ≥ 400 |
| `OptionsError` | `PDFELIX_OPTIONS` | Invalid option (format, margin, scale, color…) |
| `TemplateError` | `PDFELIX_TEMPLATE` | Unclosed/mismatched blocks, unknown block helper |
| `TimeoutError` | `PDFELIX_TIMEOUT` | Navigation, `waitFor…` or printing exceeded `timeout` |
| `BrowserError` | `PDFELIX_BROWSER` | Chrome could not start, or crashed |

The original error, when there is one, is available on `err.cause`.

```js
const { InputError, TimeoutError, OptionsError, BrowserError } = require('@hamzakhaled/pdfelix');

try {
  await elix.generate(input, options);
} catch (err) {
  if (err instanceof OptionsError) return res.status(400).send(err.message);
  if (err instanceof InputError) return res.status(422).send(err.message);
  if (err instanceof TimeoutError) return res.status(504).send('PDF took too long');
  if (err instanceof BrowserError) logger.error('Chrome problem', err.cause);
  throw err;
}

// or by code
switch (err.code) { case 'PDFELIX_TIMEOUT': /* ... */ }
```

### Retries

```js
createPdfElix({ retries: 2 });            // for every render
elix.generate(html, { retries: 1 });      // per call
```

Only browser-level failures (crash, closed target) are retried. Wrong input or options are never retried.

## Events

`PdfElix` is an `EventEmitter`:

| Event | Payload |
|---|---|
| `launch` | Puppeteer `Browser` |
| `close` | |
| `render:start` | `{ kind }` (`html` \| `url` \| `file`) |
| `render:done` | `{ kind, ms, bytes }` |
| `render:error` | the error |
| `retry` | `{ attempt, error }` |

```js
elix.on('render:done', ({ ms, bytes }) => metrics.histogram('pdf_render_ms', ms));
elix.on('render:error', (err) => logger.warn({ code: err.code }, err.message));
```

?> The failure event is named `render:error`, not `error`, so a missing listener never crashes your process.
