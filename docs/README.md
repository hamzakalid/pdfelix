# pdfelix

> Turn HTML into beautiful PDFs with Node.js. Simple to start, complete when you need it.

```js
const { toFile } = require('@hamzakhaled/pdfelix');
await toFile('<h1>Hello world</h1>', 'hello.pdf', { footer: 'Page {{page}} of {{pages}}' });
```

pdfelix renders with **headless Chrome**, so modern CSS (flexbox, grid, web fonts, SVG), JavaScript charts and right-to-left scripts all work. It adds what you would otherwise build yourself:

- **Any input:** HTML string, URL, local file with relative assets, or template + data
- **Full page control:** paper formats, custom sizes, CSS `@page`, margins, landscape, scale, page ranges
- **Headers & footers:** page numbers, dates, titles, 3-column layouts, custom HTML
- **Templates:** a built-in, dependency-free engine with loops, conditions and formatting helpers
- **Post-processing:** watermarks, metadata, merging, PDF inspection
- **Production-ready:** browser reuse, concurrency control, batch rendering, retries, timeouts, typed errors, events
- **Secure by option:** offline mode, domain allow/block lists, request filters
- **Developer friendly:** TypeScript types, ESM + CommonJS, CLI

## Install

```bash
npm install @hamzakhaled/pdfelix
```

## Where next?

| I want to… | Read |
|---|---|
| Make my first PDF | [Getting started](getting-started.md) |
| See every option | [Options reference](options.md) |
| Add page numbers | [Headers & footers](headers-footers.md) |
| Generate invoices from data | [Templates](templates.md) |
| Serve PDFs from Express/NestJS | [Recipes](recipes.md) |
| Run it in Docker / on a server | [Production & deployment](deployment.md) |
| Publish my fork to npm | [Publishing](publishing.md) |
