# Troubleshooting

### "Could not launch Chrome" / "Could not find Chrome"

Chrome was not downloaded (e.g. `PUPPETEER_SKIP_DOWNLOAD`, CI cache, offline install).

```bash
npx puppeteer browsers install chrome
# or point to an existing browser
export PDFELIX_CHROME_PATH=/usr/bin/google-chrome     # Linux
export PDFELIX_CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"   # macOS
set PDFELIX_CHROME_PATH=C:\Program Files\Google\Chrome\Application\chrome.exe               # Windows
```

### "error while loading shared libraries: libnss3.so" (Linux)

Install Chrome's system libraries. See the package list in [Deployment](deployment.md#docker).

### Arabic / Chinese / emoji show as boxes (□□□)

The server has no font for those characters. Install fonts (`fonts-noto-core fonts-kacst fonts-noto-cjk fonts-noto-color-emoji`) or load a web font in the page.

### Header/footer is not visible

- The margin is too small. pdfelix ensures 18 mm; increase `margin.top`/`margin.bottom` for taller content.
- In `{ html }` mode, set a `font-size`, because the default is tiny.
- Images/fonts must be inline (data URIs).

### Backgrounds/colors are missing

`printBackground` is `true` by default. If you turned it off, or your CSS has `@media print { background: none }`, use `emulateMedia: 'screen'` or add `-webkit-print-color-adjust: exact;`.

### The page looks different from the browser

The PDF uses **print** media by default. Use `emulateMedia: 'screen'` to match the on-screen look, and set a `viewport` for responsive layouts.

### Images or CSS don't load from an HTML string

Relative paths need a base: `baseUrl: './assets'` or `baseUrl: 'https://site.com/'`. Using `{ file }` / `{ templateFile }` resolves them automatically.

### Content is cut / blank page at the end

- Avoid `height: 100vh` on the body for multi-page documents.
- A trailing `page-break-after: always` creates an empty page; use `:not(:last-child)`.
- For a single page, fit content in the page or use `scale: 0.8`.

### Charts are empty or half-drawn

Disable chart animations and use `waitForFunction` (see [Recipes](recipes.md#charts-chartjs-echarts-apexcharts)).

### `TimeoutError` on pages with analytics or websockets

`networkidle0` never happens on those pages. Use `waitUntil: 'networkidle2'` or `'load'` together with `waitForSelector`.

### Process does not exit

You created an instance with `createPdfElix()` and did not call `await elix.close()`. The one-line helpers close automatically.

### Running as root in Docker: "No usable sandbox"

pdfelix passes `--no-sandbox` by default. If you override `launch.args`, keep it, or run as a non-root user with the sandbox enabled.

### Debugging

```js
createPdfElix({ launch: { headless: false, devtools: true, slowMo: 100 } });   // watch it render locally
elix.generate(html, { beforePdf: (page) => page.screenshot({ path: 'debug.png', fullPage: true }) });
elix.generate(html, { beforeLoad: (page) => page.on('console', (m) => console.log('[page]', m.text())) });
```
