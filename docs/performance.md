# Performance

## Reuse one instance

Launching Chrome costs about 0.5–1.5 s. A `PdfElix` instance launches it **once** and reuses it:

```js
// ❌ slow: a new browser for every request
app.get('/pdf', async (req, res) => {
  const elix = createPdfElix();
  res.send(await elix.generate(html));
  await elix.close();
});

// ✅ fast: one instance for the whole process
const elix = createPdfElix();
app.get('/pdf', async (req, res) => res.send(await elix.generate(html)));
```

Warm it up at boot with `await elix.launch()`.

## Concurrency

`maxConcurrency` (default 4) caps how many pages render at once. Extra requests wait in a queue instead of overloading the machine.

Rule of thumb: **1–2 pages per CPU core**, and about 100–200 MB RAM per concurrent page for typical documents.

## Faster renders

| Change | Effect |
|---|---|
| `waitUntil: 'load'` (or `'domcontentloaded'`) | Skips the 500 ms network-idle wait when your HTML has no late requests |
| `waitForFonts: false` | When you only use system fonts |
| Inline CSS/images (data URIs) | No network round-trips |
| `offline: true` | Also skips accidental external requests |
| `blockResourceTypes: ['media']` | Skip videos/audio |
| `compile()` templates once | Avoid re-parsing per document |
| `elix.batch()` | Parallel rendering with progress |

```js
const fast = createPdfElix({ defaults: { waitUntil: 'load', waitForFonts: false } });
```

## Memory

- Close instances you no longer need (`await elix.close()`).
- For long-running workers, `idleTimeout` frees Chrome between bursts:
  ```js
  createPdfElix({ idleTimeout: 60_000 }); // close after 1 minute idle, relaunch on demand
  ```
- Very large documents (thousands of pages): split them into chunks and `mergePdfs()`.

## Scaling out

For high volume, run PDF rendering in **dedicated workers** (queue + workers) or a separate service, so Chrome's memory use does not affect your API servers.
