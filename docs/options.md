# Options reference

Options are the second argument of `htmlToPdf`, `generate`, etc. (third for `toFile`/`templateToPdf`).
Instance-wide defaults go in `createPdfElix({ defaults })`; per-call options override them.

## Page

| Option | Type | Default | Description |
|---|---|---|---|
| `format` | `string` | `'A4'` | `A0`–`A6`, `Letter`, `Legal`, `Tabloid`, `Ledger` (case-insensitive) |
| `width` / `height` | `number \| string` | | Custom size, e.g. `'80mm'`, `'8.5in'`, `600` (px). Must be used together; overrides `format` |
| `landscape` | `boolean` | `false` | Landscape orientation |
| `margin` | `string \| number \| object` | `'15mm'` | `'20mm'`, `'10mm 20mm'`, `'t r b l'`, or `{ top, right, bottom, left }` |
| `scale` | `number` | `1` | Rendering scale, 0.1–2 |
| `printBackground` | `boolean` | `true` | Print background colors and images |
| `omitBackground` | `boolean` | `false` | Transparent white background |
| `preferCSSPageSize` | `boolean` | `false` | Use the CSS `@page { size }` |
| `pageRanges` | `string` | all | e.g. `'1-3, 5'` |
| `tagged` | `boolean` | `true` | Accessible / tagged PDF |
| `outline` | `boolean` | `false` | PDF bookmarks generated from headings |
| `direction` | `'ltr' \| 'rtl'` | | Sets `dir` on `<html>` and in headers/footers |

Units: `px`, `mm`, `cm`, `in`. A number means pixels (96 px = 1 in).

## Header & footer

| Option | Type | Description |
|---|---|---|
| `header` | `string \| {left,center,right} \| {html}` | Header content. Tokens: `{{page}} {{pages}} {{date}} {{title}} {{url}}` |
| `footer` | same | Footer content |
| `headerFooterStyle` | `{ fontSize, color, horizontalPadding }` | Defaults `9px`, `#555`, `15mm` |

The top/bottom margin is raised to at least `18mm` automatically when a header/footer is present. See [Headers & footers](headers-footers.md).

## Loading & waiting

| Option | Type | Default | Description |
|---|---|---|---|
| `waitUntil` | `'load' \| 'domcontentloaded' \| 'networkidle0' \| 'networkidle2'` | `'networkidle0'` | When navigation counts as finished |
| `waitForSelector` | `string` | | Wait until this element is visible |
| `waitForFunction` | `string \| function` | | Wait until it returns truthy in the page (e.g. `'window.chartReady'`) |
| `delay` | `number` | `0` | Extra ms before printing |
| `waitForFonts` | `boolean` | `true` | Wait for `document.fonts.ready` |
| `timeout` | `number` | `30000` | Max ms per render; `0` = no limit |
| `retries` | `number` | `0` | Retries after browser crashes |
| `emulateMedia` | `'print' \| 'screen' \| null` | `'print'` | CSS media type |
| `viewport` | `{ width, height, deviceScaleFactor? }` | Chrome default | Affects responsive layouts |
| `javascript` | `boolean` | `true` | Disable page JavaScript with `false` |
| `baseUrl` | `string` | | Base for relative URLs in HTML/template input (URL or local folder) |
| `failOnHttpError` | `boolean` | `true` | Throw for URL responses ≥ 400 |
| `userAgent` | `string` | | Custom user agent |
| `headers` | `object` | | Extra HTTP headers |
| `cookies` | `Cookie[]` | | Cookies to set before loading |
| `authentication` | `{ username, password }` | | HTTP basic auth |

## Injection

| Option | Type | Description |
|---|---|---|
| `css` | `string \| string[]` | CSS code, `.css` file path, or `https://` URL, injected after load |
| `scripts` | `string \| string[]` | JS code or `https://` URL, injected after load |

## Network & security

| Option | Type | Description |
|---|---|---|
| `offline` | `boolean` | Block **all** network requests (`data:`, `file:`, `blob:` still work) |
| `allowedDomains` | `string[]` | Only these domains (subdomains included) |
| `blockedDomains` | `string[]` | Block these domains |
| `blockResourceTypes` | `string[]` | e.g. `['image', 'media', 'font']` |
| `requestFilter` | `(url, request) => boolean` | Your own allow/deny function |

See [Security](security.md).

## Document

| Option | Type | Description |
|---|---|---|
| `metadata` | `{ title, author, subject, keywords, creator, producer, language, creationDate, modificationDate }` | PDF properties |
| `autoTitle` | `boolean` (default `true`) | Use `<title>` when `metadata.title` is missing |
| `watermark` | `string \| WatermarkOptions` | See [Watermarks](post-processing.md#watermarks) |

## Hooks

| Option | Signature | When |
|---|---|---|
| `beforeLoad` | `(page) => void \| Promise` | After the page is created, before content loads |
| `beforePdf` | `(page) => void \| Promise` | Right before printing |

`page` is a [Puppeteer Page](https://pptr.dev/api/puppeteer.page), so you can do anything Puppeteer can.

## Instance configuration (`createPdfElix(config)`)

| Option | Type | Default | Description |
|---|---|---|---|
| `maxConcurrency` | `number` | `4` | Max pages rendering at the same time |
| `idleTimeout` | `number` | `0` | Close Chrome after N ms idle (0 = keep it running) |
| `retries` | `number` | `0` | Default retries |
| `defaults` | `PdfOptions` | `{}` | Default options for every render |
| `launch` | `object` | see below | [Puppeteer launch options](https://pptr.dev/api/puppeteer.launchoptions) |
| `executablePath` | `string` | env | Chrome path (also `PDFELIX_CHROME_PATH` / `PUPPETEER_EXECUTABLE_PATH`) |
| `browserWSEndpoint` | `string` | | Connect to a remote Chrome (browserless, Docker) |
| `browser` | `Browser` | | Reuse your own Puppeteer browser |

Default launch args: `--no-sandbox --disable-setuid-sandbox --disable-dev-shm-usage --font-render-hinting=none`.
