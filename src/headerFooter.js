'use strict';

/**
 * Builds Chrome header/footer templates from friendly inputs.
 *
 * Chrome renders headers/footers in an isolated context: page CSS does NOT
 * apply, external resources do NOT load, and the default font size is tiny.
 * This module takes care of those quirks for you.
 *
 * Tokens (usable in strings and in { left, center, right } objects):
 *   {{page}}   current page number
 *   {{pages}}  total number of pages
 *   {{date}}   formatted print date
 *   {{title}}  document <title>
 *   {{url}}    document location
 */

const TOKENS = {
  page: '<span class="pageNumber"></span>',
  pages: '<span class="totalPages"></span>',
  date: '<span class="date"></span>',
  title: '<span class="title"></span>',
  url: '<span class="url"></span>',
};

function replaceTokens(str) {
  return String(str).replace(/\{\{\s*(page|pages|date|title|url)\s*\}\}/g, (_, t) => TOKENS[t]);
}

const BASE_STYLE =
  // NOTE: single quotes only - this string is placed inside a style="..." attribute.
  "width:100%;box-sizing:border-box;padding:0 {{hpad}};font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,'Noto Sans Arabic',sans-serif;-webkit-print-color-adjust:exact;";

/**
 * @param {string | { left?: string, center?: string, right?: string, html?: string } | undefined} input
 * @param {{ fontSize?: string, color?: string, horizontalPadding?: string, direction?: 'ltr'|'rtl' }} style
 */
function buildTemplate(input, style = {}) {
  if (input === undefined || input === null || input === false) return '<span></span>';
  const fontSize = style.fontSize || '9px';
  const color = style.color || '#555';
  const hpad = style.horizontalPadding || '15mm';
  const dir = style.direction || 'ltr';
  const base = BASE_STYLE.replace('{{hpad}}', hpad) + `font-size:${fontSize};color:${color};`;

  // Full custom HTML: user is responsible for styling, we only swap tokens.
  if (typeof input === 'object' && input.html) {
    return replaceTokens(input.html);
  }

  if (typeof input === 'string') {
    // A raw HTML string containing Chrome classes is passed through.
    if (/class="(pageNumber|totalPages|date|title|url)"/.test(input) || /^\s*</.test(input)) {
      return replaceTokens(input);
    }
    return `<div dir="${dir}" style="${base}text-align:center;">${replaceTokens(input)}</div>`;
  }

  // left/center/right are PHYSICAL positions, also in RTL documents:
  // the flex row stays LTR and only the text inside each cell gets dir.
  const { left = '', center = '', right = '' } = input;
  return (
    `<div dir="ltr" style="${base}display:flex;justify-content:space-between;align-items:center;">` +
    `<div dir="${dir}" style="flex:1;text-align:left;">${replaceTokens(left)}</div>` +
    `<div dir="${dir}" style="flex:1;text-align:center;">${replaceTokens(center)}</div>` +
    `<div dir="${dir}" style="flex:1;text-align:right;">${replaceTokens(right)}</div>` +
    `</div>`
  );
}

/**
 * Translate pdfelix header/footer options into Puppeteer PDF options.
 * Also guarantees enough top/bottom margin for the header/footer to be visible.
 */
function applyHeaderFooter(opts, pdfOptions) {
  const hasHeader = opts.header !== undefined && opts.header !== null && opts.header !== false;
  const hasFooter = opts.footer !== undefined && opts.footer !== null && opts.footer !== false;
  if (!hasHeader && !hasFooter) return pdfOptions;

  const style = { direction: opts.direction, ...(opts.headerFooterStyle || {}) };
  pdfOptions.displayHeaderFooter = true;
  pdfOptions.headerTemplate = buildTemplate(hasHeader ? opts.header : undefined, style);
  pdfOptions.footerTemplate = buildTemplate(hasFooter ? opts.footer : undefined, style);

  const margin = { ...(pdfOptions.margin || {}) };
  const min = '18mm';
  if (hasHeader && toMm(margin.top) < 18) margin.top = min;
  if (hasFooter && toMm(margin.bottom) < 18) margin.bottom = min;
  pdfOptions.margin = margin;
  return pdfOptions;
}

function toMm(len) {
  if (!len) return 0;
  const n = parseFloat(len);
  if (len.endsWith('mm')) return n;
  if (len.endsWith('cm')) return n * 10;
  if (len.endsWith('in')) return n * 25.4;
  if (len.endsWith('px')) return (n * 25.4) / 96;
  return n;
}

module.exports = { buildTemplate, applyHeaderFooter, replaceTokens };
