'use strict';

const fs = require('fs');
const fsp = require('fs/promises');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { EventEmitter } = require('events');
const { Readable } = require('stream');
const { pathToFileURL, fileURLToPath } = require('url');

const { normalizeOptions, DEFAULT_LAUNCH_OPTIONS } = require('./options');
const { applyHeaderFooter } = require('./headerFooter');
const { postProcess, mergePdfs, getPdfInfo } = require('./postprocess');
const { compile } = require('./template');
const { InputError, BrowserError, TimeoutError, PdfElixError } = require('./errors');

let puppeteerModule = null;
function loadPuppeteer() {
  if (puppeteerModule) return puppeteerModule;
  for (const name of ['puppeteer', 'puppeteer-core']) {
    try {
      puppeteerModule = require(name);
      return puppeteerModule;
    } catch (err) {
      if (err.code !== 'MODULE_NOT_FOUND') throw err;
    }
  }
  throw new BrowserError('pdfelix needs "puppeteer" (or "puppeteer-core") installed. Run: npm install puppeteer');
}

/** Small promise-based semaphore to cap concurrent pages. */
class Semaphore {
  constructor(max) {
    this.max = Math.max(1, max);
    this.active = 0;
    this.queue = [];
  }
  async acquire() {
    if (this.active < this.max) {
      this.active += 1;
      return;
    }
    await new Promise((resolve) => this.queue.push(resolve));
    this.active += 1;
  }
  release() {
    this.active -= 1;
    const next = this.queue.shift();
    if (next) next();
  }
}

const PDF_OPTION_KEYS = [
  'format', 'width', 'height', 'landscape', 'printBackground', 'scale', 'margin',
  'preferCSSPageSize', 'pageRanges', 'tagged', 'outline', 'omitBackground',
];

/**
 * The main pdfelix engine. Keeps one headless Chrome alive and renders
 * HTML / URLs / files / templates into PDF documents.
 *
 * @example
 *   const { PdfElix } = require('@hamzakhaled/pdfelix');
 *   const elix = new PdfElix();
 *   const pdf = await elix.generate('<h1>Hello</h1>');
 *   await elix.close();
 */
class PdfElix extends EventEmitter {
  /**
   * @param {import('../types').PdfElixConfig} [config]
   */
  constructor(config = {}) {
    super();
    this.config = {
      maxConcurrency: 4,
      idleTimeout: 0,
      retries: 0,
      defaults: {},
      launch: {},
      ...config,
    };
    // Validate defaults early so mistakes are reported at construction time.
    normalizeOptions({}, this.config.defaults);
    this._browser = null;
    this._launching = null;
    this._idleTimer = null;
    this._semaphore = new Semaphore(this.config.maxConcurrency);
    this._closed = false;
  }

  // -------------------------------------------------------------------------
  // Browser lifecycle
  // -------------------------------------------------------------------------

  /** Launch the browser (called automatically on first render). */
  async launch() {
    if (this._browser && this._browser.connected !== false) return this._browser;
    if (this._launching) return this._launching;
    this._closed = false;

    this._launching = (async () => {
      try {
        let browser;
        if (this.config.browser) {
          browser = this.config.browser; // user supplied instance
        } else if (this.config.browserWSEndpoint) {
          browser = await loadPuppeteer().connect({ browserWSEndpoint: this.config.browserWSEndpoint });
        } else {
          const launch = { ...DEFAULT_LAUNCH_OPTIONS, ...this.config.launch };
          const exe =
            this.config.executablePath ||
            launch.executablePath ||
            process.env.PDFELIX_CHROME_PATH ||
            process.env.PUPPETEER_EXECUTABLE_PATH;
          if (exe) launch.executablePath = exe;
          browser = await loadPuppeteer().launch(launch);
        }
        browser.on('disconnected', () => {
          if (this._browser === browser) this._browser = null;
        });
        this._browser = browser;
        this.emit('launch', browser);
        return browser;
      } catch (err) {
        if (err instanceof PdfElixError) throw err;
        throw new BrowserError(
          `Could not launch Chrome: ${err.message}\n` +
            'Tip: install a browser with "npx puppeteer browsers install chrome" or set PDFELIX_CHROME_PATH.',
          { cause: err }
        );
      } finally {
        this._launching = null;
      }
    })();
    return this._launching;
  }

  /** Close the browser and free all resources. Safe to call multiple times. */
  async close() {
    this._closed = true;
    clearTimeout(this._idleTimer);
    const browser = this._browser || (this._launching ? await this._launching.catch(() => null) : null);
    this._browser = null;
    if (browser && !this.config.browser) {
      if (this.config.browserWSEndpoint) await browser.disconnect().catch(() => {});
      else await browser.close().catch(() => {});
    }
    this.emit('close');
  }

  _scheduleIdleClose() {
    if (!this.config.idleTimeout) return;
    clearTimeout(this._idleTimer);
    this._idleTimer = setTimeout(() => {
      if (this._semaphore.active === 0) this.close();
    }, this.config.idleTimeout);
    if (this._idleTimer.unref) this._idleTimer.unref();
  }

  // -------------------------------------------------------------------------
  // Input handling
  // -------------------------------------------------------------------------

  /**
   * Turns any supported input into { kind, value }.
   * @param {import('../types').PdfInput} input
   */
  async _resolveInput(input) {
    if (input === undefined || input === null || input === '') {
      throw new InputError('No input provided. Pass an HTML string, a URL, a file path or { html | url | file | template }.');
    }

    if (Buffer.isBuffer(input)) return { kind: 'html', value: input.toString('utf8') };

    if (typeof input === 'string') {
      if (/^(https?|file|data):/i.test(input.trim())) return { kind: 'url', value: input.trim() };
      if (!input.includes('<') && input.length < 4096 && /\.x?html?$/i.test(input.trim())) {
        return { kind: 'file', value: input.trim() };
      }
      return { kind: 'html', value: input };
    }

    if (typeof input === 'object') {
      if (input.url) return { kind: 'url', value: input.url };
      if (input.file) return { kind: 'file', value: input.file };
      if (input.html !== undefined) {
        return { kind: 'html', value: input.data ? compile(String(input.html), { helpers: input.helpers })(input.data) : String(input.html) };
      }
      if (input.template !== undefined || input.templateFile) {
        let source = input.template;
        if (input.templateFile) {
          source = await fsp.readFile(input.templateFile, 'utf8').catch((err) => {
            throw new InputError(`Cannot read template file "${input.templateFile}": ${err.message}`, { cause: err });
          });
        }
        const html = compile(source, { helpers: input.helpers })(input.data || {});
        // Resolve relative assets next to the template file by default.
        const baseUrl = input.templateFile ? path.dirname(path.resolve(input.templateFile)) : undefined;
        return { kind: 'html', value: html, baseUrl };
      }
    }
    throw new InputError('Unsupported input. Expected a string, Buffer or { html | url | file | template | templateFile }.');
  }

  // -------------------------------------------------------------------------
  // Rendering
  // -------------------------------------------------------------------------

  /**
   * Render input to a PDF Buffer.
   * @param {import('../types').PdfInput} input
   * @param {import('../types').PdfOptions} [options]
   * @returns {Promise<Buffer>}
   */
  async generate(input, options = {}) {
    const opts = normalizeOptions(options, this.config.defaults);
    const resolved = await this._resolveInput(input);
    const attempts = (options.retries ?? this.config.retries) + 1;
    let lastErr;
    for (let attempt = 1; attempt <= attempts; attempt += 1) {
      try {
        return await this._renderOnce(resolved, opts);
      } catch (err) {
        lastErr = err;
        const retryable = err instanceof BrowserError || /Target closed|Session closed|Protocol error|detached/i.test(err.message);
        if (!retryable || attempt === attempts) break;
        this.emit('retry', { attempt, error: err });
        this._browser = null; // force relaunch
      }
    }
    throw lastErr;
  }

  async _renderOnce(resolved, opts) {
    await this._semaphore.acquire();
    clearTimeout(this._idleTimer);
    const started = Date.now();
    let page;
    let tmpFile;
    this.emit('render:start', { kind: resolved.kind });

    const work = (async () => {
      const browser = await this.launch();
      page = await browser.newPage();
      if (opts.timeout) {
        page.setDefaultTimeout(opts.timeout);
        page.setDefaultNavigationTimeout(opts.timeout);
      }
      if (opts.viewport) await page.setViewport(opts.viewport);
      if (opts.javascript === false) await page.setJavaScriptEnabled(false);
      if (opts.userAgent) await page.setUserAgent(opts.userAgent);
      if (opts.headers) await page.setExtraHTTPHeaders(opts.headers);
      if (opts.authentication) await page.authenticate(opts.authentication);
      if (opts.cookies && opts.cookies.length) await page.setCookie(...opts.cookies);
      await this._setupRequestFiltering(page, opts);
      if (opts.emulateMedia) await page.emulateMediaType(opts.emulateMedia);
      if (typeof opts.beforeLoad === 'function') await opts.beforeLoad(page);

      // ---- load content ----
      const waitUntil = opts.waitUntil;
      if (resolved.kind === 'url') {
        const res = await page.goto(resolved.value, { waitUntil });
        if (res && opts.failOnHttpError !== false && res.status() >= 400) {
          throw new InputError(`Request to ${resolved.value} failed with HTTP ${res.status()}.`);
        }
      } else if (resolved.kind === 'file') {
        const abs = path.resolve(resolved.value);
        if (!fs.existsSync(abs)) throw new InputError(`File not found: ${abs}`);
        await page.goto(pathToFileURL(abs).href, { waitUntil });
      } else {
        let html = resolved.value;
        const baseUrl = opts.baseUrl || resolved.baseUrl;
        if (baseUrl && !/^https?:/i.test(baseUrl)) {
          // Local base directory: write a temp file so relative file:// assets load.
          const baseDir = baseUrl.startsWith('file:') ? fileURLToPath(baseUrl) : path.resolve(baseUrl);
          const baseHref = pathToFileURL(baseDir).href.replace(/\/?$/, '/');
          html = injectHead(html, `<base href="${baseHref}">`);
          tmpFile = path.join(os.tmpdir(), `pdfelix-${crypto.randomUUID()}.html`);
          await fsp.writeFile(tmpFile, html, 'utf8');
          await page.goto(pathToFileURL(tmpFile).href, { waitUntil });
        } else {
          if (baseUrl) html = injectHead(html, `<base href="${baseUrl}">`);
          await page.setContent(html, { waitUntil });
        }
      }

      // ---- inject assets ----
      for (const css of toArray(opts.css)) {
        if (/^(https?:|file:)/.test(css) || /\.css$/i.test(css)) {
          if (/^https?:/.test(css)) await page.addStyleTag({ url: css });
          else await page.addStyleTag({ content: await fsp.readFile(css.replace(/^file:\/\//, ''), 'utf8') });
        } else {
          await page.addStyleTag({ content: css });
        }
      }
      if (opts.direction === 'rtl') {
        await page.evaluate(() => document.documentElement.setAttribute('dir', 'rtl'));
      }
      for (const js of toArray(opts.scripts)) {
        if (/^https?:/.test(js)) await page.addScriptTag({ url: js });
        else await page.addScriptTag({ content: js });
      }

      // ---- wait conditions ----
      if (opts.waitForSelector) await page.waitForSelector(opts.waitForSelector, { visible: true });
      if (opts.waitForFunction) await page.waitForFunction(opts.waitForFunction, { polling: 100 });
      if (opts.delay) await new Promise((r) => setTimeout(r, opts.delay));
      if (opts.waitForFonts) await page.evaluate(() => (document.fonts ? document.fonts.ready.then(() => true) : true));
      if (typeof opts.beforePdf === 'function') await opts.beforePdf(page);

      // ---- build pdf options ----
      const pdfOptions = { timeout: opts.timeout };
      for (const key of PDF_OPTION_KEYS) if (opts[key] !== undefined) pdfOptions[key] = opts[key];
      applyHeaderFooter(opts, pdfOptions);

      let buffer = Buffer.from(await page.pdf(pdfOptions));

      // Use the page <title> as PDF title when none is given.
      const metadata = opts.metadata ? { ...opts.metadata } : undefined;
      if (metadata && !metadata.title && opts.autoTitle !== false) {
        metadata.title = await page.title().catch(() => undefined);
      }
      buffer = await postProcess(buffer, { ...opts, metadata });
      return buffer;
    })();

    try {
      const result = opts.timeout
        ? await withTimeout(work, opts.timeout + 5000, `Rendering exceeded ${opts.timeout}ms`)
        : await work;
      this.emit('render:done', { kind: resolved.kind, ms: Date.now() - started, bytes: result.length });
      return result;
    } catch (err) {
      const wrapped =
        err instanceof PdfElixError
          ? err
          : err && (err.name === 'TimeoutError' || /timeout/i.test(err.message))
            ? new TimeoutError(`Timed out after ${opts.timeout}ms: ${err.message}`, { cause: err })
            : /Target closed|Session closed|Browser closed|Protocol error/i.test(err.message)
              ? new BrowserError(err.message, { cause: err })
              : err;
      this.emit('render:error', wrapped);
      throw wrapped;
    } finally {
      if (page) await page.close().catch(() => {});
      if (tmpFile) await fsp.unlink(tmpFile).catch(() => {});
      this._semaphore.release();
      if (this._semaphore.active === 0) this._scheduleIdleClose();
    }
  }

  async _setupRequestFiltering(page, opts) {
    const { allowedDomains, blockedDomains, offline, requestFilter, blockResourceTypes } = opts;
    if (!allowedDomains && !blockedDomains && !offline && !requestFilter && !blockResourceTypes) return;
    await page.setRequestInterception(true);
    page.on('request', async (req) => {
      if (req.isInterceptResolutionHandled && req.isInterceptResolutionHandled()) return;
      const url = req.url();
      let allow = true;
      const local = /^(data|blob|about|file):/i.test(url);
      if (!local) {
        let host = '';
        try {
          host = new URL(url).hostname;
        } catch {
          allow = false;
        }
        const matches = (list) => list.some((d) => host === d || host.endsWith(`.${d}`));
        if (offline) allow = false;
        if (allow && allowedDomains) allow = matches(allowedDomains);
        if (allow && blockedDomains) allow = !matches(blockedDomains);
      }
      if (allow && blockResourceTypes && blockResourceTypes.includes(req.resourceType())) allow = false;
      if (allow && requestFilter) allow = Boolean(await requestFilter(url, req));
      if (allow) req.continue().catch(() => {});
      else req.abort('blockedbyclient').catch(() => {});
    });
  }

  // -------------------------------------------------------------------------
  // Convenience outputs
  // -------------------------------------------------------------------------

  /**
   * Render and write the PDF to disk. Creates parent folders if needed.
   * @returns {Promise<string>} absolute output path
   */
  async toFile(input, outputPath, options = {}) {
    if (!outputPath) throw new InputError('toFile() requires an output path.');
    const buffer = await this.generate(input, options);
    const abs = path.resolve(outputPath);
    await fsp.mkdir(path.dirname(abs), { recursive: true });
    await fsp.writeFile(abs, buffer);
    return abs;
  }

  /** Render and return a Node.js Readable stream (handy for HTTP responses). */
  async toStream(input, options = {}) {
    const buffer = await this.generate(input, options);
    return Readable.from([buffer]);
  }

  /** Render and return a base64 string (handy for JSON APIs / emails). */
  async toBase64(input, options = {}) {
    return (await this.generate(input, options)).toString('base64');
  }

  /**
   * Render many documents in parallel (bounded by maxConcurrency).
   * Never throws for a single failed job: check `result.ok`.
   *
   * @param {Array<import('../types').BatchJob>} jobs
   * @param {{ concurrency?: number, onProgress?: (p: { done: number, total: number, result: any }) => void }} [options]
   */
  async batch(jobs, options = {}) {
    const total = jobs.length;
    const results = new Array(total);
    const limit = Math.max(1, options.concurrency || this.config.maxConcurrency);
    let cursor = 0;
    let done = 0;
    const worker = async () => {
      while (cursor < total) {
        const index = cursor++;
        const job = jobs[index];
        const startedAt = Date.now();
        try {
          let output;
          if (job.output) output = await this.toFile(job.input, job.output, job.options);
          else output = await this.generate(job.input, job.options);
          results[index] = { ok: true, index, id: job.id, ms: Date.now() - startedAt, ...(job.output ? { path: output } : { buffer: output }) };
        } catch (error) {
          results[index] = { ok: false, index, id: job.id, ms: Date.now() - startedAt, error };
        }
        done += 1;
        if (options.onProgress) options.onProgress({ done, total, result: results[index] });
      }
    };
    await Promise.all(Array.from({ length: Math.min(limit, total) }, worker));
    return results;
  }

  /** Merge PDFs (Buffers or paths) into one Buffer. */
  merge(inputs, options) {
    return mergePdfs(inputs, options);
  }

  /** Read page count, size and metadata from a PDF. */
  info(input) {
    return getPdfInfo(input);
  }
}

PdfElix.merge = mergePdfs;
PdfElix.info = getPdfInfo;

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

function toArray(v) {
  if (!v) return [];
  return Array.isArray(v) ? v : [v];
}

function injectHead(html, tag) {
  if (/<head[^>]*>/i.test(html)) return html.replace(/<head[^>]*>/i, (m) => `${m}${tag}`);
  if (/<html[^>]*>/i.test(html)) return html.replace(/<html[^>]*>/i, (m) => `${m}<head>${tag}</head>`);
  return `<head>${tag}</head>${html}`;
}

function withTimeout(promise, ms, message) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new TimeoutError(message)), ms);
    }),
  ]).finally(() => clearTimeout(timer));
}

module.exports = { PdfElix, Semaphore };
