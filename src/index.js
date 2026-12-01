'use strict';

const { PdfElix } = require('./PdfElix');
const { compile, render, escapeHtml } = require('./template');
const { mergePdfs, getPdfInfo } = require('./postprocess');
const { PAPER_FORMATS, DEFAULT_PDF_OPTIONS } = require('./options');
const errors = require('./errors');

// ---------------------------------------------------------------------------
// Shared instance for the one-line helpers. It launches lazily and closes
// itself after 2s of inactivity, so scripts exit cleanly without close().
// ---------------------------------------------------------------------------
let shared = null;
function getShared() {
  if (!shared) shared = new PdfElix({ idleTimeout: 2000 });
  return shared;
}

/**
 * Create a configured, reusable instance (recommended for servers).
 * @param {import('../types').PdfElixConfig} [config]
 */
function createPdfElix(config) {
  return new PdfElix(config);
}

/** Render any input (HTML string, URL, file path or object) to a PDF Buffer. */
const generate = (input, options) => getShared().generate(input, options);

/** Render an HTML string to a PDF Buffer. */
const htmlToPdf = (html, options) => getShared().generate({ html: String(html) }, options);

/** Render a web page to a PDF Buffer. */
const urlToPdf = (url, options) => getShared().generate({ url }, options);

/** Render a local .html file to a PDF Buffer (relative assets work). */
const fileToPdf = (file, options) => getShared().generate({ file }, options);

/** Render a template string with data to a PDF Buffer. */
const templateToPdf = (template, data, options) => getShared().generate({ template, data }, options);

/** Render any input and save it to `outputPath`. Returns the absolute path. */
const toFile = (input, outputPath, options) => getShared().toFile(input, outputPath, options);

/** Render any input and return a Readable stream. */
const toStream = (input, options) => getShared().toStream(input, options);

/** Render many jobs in parallel. */
const batch = (jobs, options) => getShared().batch(jobs, options);

/** Close the shared browser immediately (optional - it auto-closes when idle). */
async function closeBrowser() {
  if (shared) await shared.close();
  shared = null;
}

module.exports = {
  // classes & factories
  PdfElix,
  createPdfElix,
  // one-liners
  generate,
  htmlToPdf,
  urlToPdf,
  fileToPdf,
  templateToPdf,
  toFile,
  toStream,
  batch,
  closeBrowser,
  // pdf utilities
  merge: mergePdfs,
  mergePdfs,
  getPdfInfo,
  // templating
  compile,
  render,
  escapeHtml,
  // constants
  PAPER_FORMATS,
  DEFAULT_PDF_OPTIONS,
  // errors
  ...errors,
};

module.exports.default = module.exports;
