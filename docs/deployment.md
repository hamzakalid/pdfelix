# Production & deployment

This page covers running an app that **uses** pdfelix. To publish the library itself, see [Publishing](publishing.md).

## Checklist

- [ ] One `PdfElix` instance per process, closed on `SIGTERM`
- [ ] `maxConcurrency` sized for your CPU and RAM
- [ ] `timeout` set; errors mapped to HTTP status codes
- [ ] `offline: true` / `allowedDomains` for user-supplied HTML
- [ ] Fonts installed (especially Arabic / CJK / emoji)
- [ ] Container has enough shared memory (`--disable-dev-shm-usage` is on by default)

## Docker

```dockerfile
# Dockerfile
FROM node:22-slim

# Chrome system dependencies + fonts (Latin, Arabic, CJK, emoji)
RUN apt-get update && apt-get install -y --no-install-recommends \
      ca-certificates fonts-liberation fonts-noto-core fonts-noto-cjk fonts-noto-color-emoji fonts-kacst \
      libasound2 libatk-bridge2.0-0 libatk1.0-0 libcups2 libdbus-1-3 libdrm2 libgbm1 libgtk-3-0 \
      libnss3 libx11-xcb1 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libxss1 libxshmfence1 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
ENV PUPPETEER_CACHE_DIR=/app/.cache/puppeteer
COPY package*.json ./
RUN npm ci --omit=dev          # downloads Chrome into /app/.cache/puppeteer
COPY . .

# run as non-root
RUN groupadd -r app && useradd -r -g app -G audio,video app && chown -R app:app /app
USER app

ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "server.js"]
```

**Alpine** alternative: install `chromium` from apk and point pdfelix at it:

```dockerfile
FROM node:22-alpine
RUN apk add --no-cache chromium nss freetype harfbuzz ttf-freefont font-noto font-noto-arabic
ENV PUPPETEER_SKIP_DOWNLOAD=1 PDFELIX_CHROME_PATH=/usr/bin/chromium-browser
```

Run with enough memory:

```bash
docker run --init -p 3000:3000 --memory=1g --shm-size=512m my-pdf-app
```

`--init` reaps Chrome's zombie processes.

## Linux servers (Ubuntu/Debian, no Docker)

```bash
sudo apt-get install -y fonts-noto-core fonts-noto-cjk fonts-kacst libnss3 libatk-bridge2.0-0 \
  libgbm1 libgtk-3-0 libxss1 libasound2
npx puppeteer browsers install chrome     # if the install-time download was skipped
```

With PM2:

```bash
pm2 start server.js --name pdf-api --max-memory-restart 1G
```

## Graceful shutdown

```js
const elix = createPdfElix();
const server = app.listen(3000);

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, async () => {
    server.close();
    await elix.close();
    process.exit(0);
  });
}
```

## Serverless (AWS Lambda, Vercel, Netlify)

The full Chrome is too large for most serverless limits. Use `puppeteer-core` with [`@sparticuz/chromium`](https://github.com/Sparticuz/chromium):

```bash
npm install @hamzakhaled/pdfelix puppeteer-core @sparticuz/chromium
```

```js
const chromium = require('@sparticuz/chromium');
const { createPdfElix } = require('@hamzakhaled/pdfelix');

let elix; // reused across warm invocations
exports.handler = async (event) => {
  elix ??= createPdfElix({
    executablePath: await chromium.executablePath(),
    launch: { args: chromium.args, headless: chromium.headless },
    maxConcurrency: 1,
  });
  const pdf = await elix.generate(event.html);
  return { statusCode: 200, isBase64Encoded: true, headers: { 'Content-Type': 'application/pdf' }, body: pdf.toString('base64') };
};
```

Give the function at least **1024 MB** of memory, and match the `@sparticuz/chromium` version to your `puppeteer-core` version.

## Remote browser (browserless, docker chrome)

Keep Chrome out of your app container:

```js
createPdfElix({ browserWSEndpoint: process.env.CHROME_WS }); // e.g. ws://browserless:3000?token=...
```

## Windows / macOS

Works out of the box after `npm install`. On Windows, use `C:\\path\\to\\file.html` or forward slashes for file inputs.
