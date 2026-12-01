# Examples

```bash
npm install
npm run examples                      # runs everything below except 02 and 09
node examples/02-from-url.js https://example.com
node examples/09-http-server.js       # then open http://localhost:3000
```

| File | Shows |
|---|---|
| `01-basic.js` | HTML string → Buffer / file |
| `02-from-url.js` | Live web page, screen media, URL in footer |
| `03-from-file.js` | Local HTML file with relative CSS & images, PDF outline |
| `04-header-footer.js` | Text, 3-column and custom HTML headers/footers |
| `05-invoice-template.js` | Template file + data, helpers, metadata |
| `06-watermark.js` | Text watermarks, colors, selected pages |
| `07-merge.js` | Merging PDFs and reading PDF info |
| `08-batch.js` | Parallel batch rendering with progress |
| `09-http-server.js` | Streaming PDFs from an HTTP server (+ Express snippet) |
| `10-rtl-arabic.js` | Arabic / RTL document with RTL header & footer |
| `11-custom-size.js` | 80 mm receipt, business card, CSS `@page` size |
| `12-advanced.js` | Events, hooks, CSS/JS injection, offline mode, typed errors |
| `13-esm.mjs` | ES module imports |
| `docker/` | Production Dockerfile + server |

Outputs are written to `examples/output/`.
