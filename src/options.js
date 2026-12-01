'use strict';

const { OptionsError } = require('./errors');

/** Paper sizes supported natively by Chrome. */
const PAPER_FORMATS = ['Letter', 'Legal', 'Tabloid', 'Ledger', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6'];

const WAIT_UNTIL = ['load', 'domcontentloaded', 'networkidle0', 'networkidle2'];

/** Default options applied to every render. */
const DEFAULT_PDF_OPTIONS = Object.freeze({
  format: 'A4',
  landscape: false,
  printBackground: true,
  scale: 1,
  margin: '15mm',
  preferCSSPageSize: false,
  waitUntil: 'networkidle0',
  emulateMedia: 'print',
  timeout: 30000,
  waitForFonts: true,
  javascript: true,
  tagged: true,
  outline: false,
});

/** Options used only by the browser launcher. */
const DEFAULT_LAUNCH_OPTIONS = Object.freeze({
  headless: true,
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none'],
});

const UNIT_RE = /^\d+(\.\d+)?(px|in|cm|mm)$/;

function normalizeLength(value, name) {
  if (value === undefined || value === null) return undefined;
  if (typeof value === 'number') return `${value}px`;
  const v = String(value).trim();
  if (v === '0') return '0px';
  if (!UNIT_RE.test(v)) {
    throw new OptionsError(`Invalid length for "${name}": "${value}". Use a number (px) or a string like "20mm", "1in", "2cm", "96px".`);
  }
  return v;
}

/**
 * Accepts:
 *   "20mm"                                    -> all sides
 *   "10mm 20mm"                               -> vertical | horizontal
 *   "10mm 20mm 30mm"                          -> top | horizontal | bottom
 *   "10mm 20mm 30mm 40mm"                     -> top | right | bottom | left (CSS order)
 *   { top, right, bottom, left }
 */
function normalizeMargin(margin) {
  if (margin === undefined || margin === null) return undefined;
  if (typeof margin === 'number' || typeof margin === 'string') {
    const parts = String(margin).trim().split(/\s+/);
    const [t, r = t, b = t, l = r] = parts;
    return {
      top: normalizeLength(t, 'margin.top'),
      right: normalizeLength(r, 'margin.right'),
      bottom: normalizeLength(b, 'margin.bottom'),
      left: normalizeLength(l, 'margin.left'),
    };
  }
  if (typeof margin === 'object') {
    const out = {};
    for (const side of ['top', 'right', 'bottom', 'left']) {
      if (margin[side] !== undefined) out[side] = normalizeLength(margin[side], `margin.${side}`);
    }
    return out;
  }
  throw new OptionsError('"margin" must be a string, number or { top, right, bottom, left } object.');
}

function normalizeFormat(format) {
  if (format === undefined) return undefined;
  const match = PAPER_FORMATS.find((f) => f.toLowerCase() === String(format).toLowerCase());
  if (!match) throw new OptionsError(`Unknown paper format "${format}". Supported: ${PAPER_FORMATS.join(', ')}.`);
  return match;
}

/**
 * Validate & merge user options with defaults.
 * @param {object} options
 * @param {object} [defaults]
 */
function normalizeOptions(options = {}, defaults = {}) {
  const merged = { ...DEFAULT_PDF_OPTIONS, ...defaults, ...options };

  // width/height override format
  if (options.width || options.height) {
    if (!(options.width && options.height)) throw new OptionsError('"width" and "height" must be provided together.');
    merged.width = normalizeLength(options.width, 'width');
    merged.height = normalizeLength(options.height, 'height');
    delete merged.format;
  } else {
    merged.format = normalizeFormat(merged.format);
  }

  merged.margin = normalizeMargin(merged.margin);

  if (typeof merged.scale !== 'number' || merged.scale < 0.1 || merged.scale > 2) {
    throw new OptionsError('"scale" must be a number between 0.1 and 2.');
  }
  if (!WAIT_UNTIL.includes(merged.waitUntil)) {
    throw new OptionsError(`"waitUntil" must be one of: ${WAIT_UNTIL.join(', ')}.`);
  }
  if (merged.emulateMedia && !['print', 'screen'].includes(merged.emulateMedia)) {
    throw new OptionsError('"emulateMedia" must be "print", "screen" or null.');
  }
  if (typeof merged.timeout !== 'number' || merged.timeout < 0) {
    throw new OptionsError('"timeout" must be a positive number of milliseconds (0 disables it).');
  }
  if (merged.watermark && typeof merged.watermark === 'string') {
    merged.watermark = { text: merged.watermark };
  }
  return merged;
}

module.exports = {
  PAPER_FORMATS,
  DEFAULT_PDF_OPTIONS,
  DEFAULT_LAUNCH_OPTIONS,
  normalizeOptions,
  normalizeMargin,
  normalizeLength,
};
