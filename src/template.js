'use strict';

/**
 * A tiny, dependency-free, Mustache/Handlebars-style template engine.
 *
 * Supported syntax:
 *   {{ name }}                 escaped value (dot paths allowed: {{ user.address.city }})
 *   {{{ html }}}               raw / unescaped value
 *   {{ helper arg1 "text" 3 }} call a helper with arguments
 *   {{#if cond}} ... {{else}} ... {{/if}}
 *   {{#unless cond}} ... {{/unless}}
 *   {{#each list}} {{this}} {{@index}} {{@number}} {{@first}} {{@last}} {{/each}}
 *   {{#each object}} {{@key}}: {{this}} {{/each}}
 *   {{#with obj}} {{prop}} {{/with}}
 *   {{! comment }}
 *
 * Variable lookup walks up the context stack, so inside {{#each}} you can still
 * read top-level values. Use {{ ../name }} to explicitly read the parent scope.
 */

const { TemplateError } = require('./errors');

const TAG_RE = /\{\{(\{?)([\s\S]+?)\}?\}\}/g;

const HTML_ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  '`': '&#96;',
};

function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[&<>"'`]/g, (c) => HTML_ESCAPES[c]);
}

/** Built-in helpers available in every template. */
const builtInHelpers = {
  upper: (v) => String(v ?? '').toUpperCase(),
  lower: (v) => String(v ?? '').toLowerCase(),
  json: (v) => JSON.stringify(v),
  default: (v, fallback) => (v === undefined || v === null || v === '' ? fallback : v),
  eq: (a, b) => a === b,
  ne: (a, b) => a !== b,
  gt: (a, b) => a > b,
  lt: (a, b) => a < b,
  and: (...args) => args.every(Boolean),
  or: (...args) => args.some(Boolean),
  not: (v) => !v,
  add: (a, b) => Number(a) + Number(b),
  subtract: (a, b) => Number(a) - Number(b),
  multiply: (a, b) => Number(a) * Number(b),
  divide: (a, b) => Number(a) / Number(b),
  length: (v) => (v == null ? 0 : v.length ?? Object.keys(v).length),
  /** {{ number value 2 }} -> fixed decimals with locale grouping */
  number: (v, decimals = 2, locale = 'en-US') =>
    Number(v).toLocaleString(locale, {
      minimumFractionDigits: Number(decimals),
      maximumFractionDigits: Number(decimals),
    }),
  /** {{ currency total "USD" "en-US" }} */
  currency: (v, currency = 'USD', locale = 'en-US') =>
    new Intl.NumberFormat(locale, { style: 'currency', currency }).format(Number(v)),
  /** {{ date createdAt "en-GB" }} */
  date: (v, locale = 'en-US') => {
    const d = v ? new Date(v) : new Date();
    return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleDateString(locale);
  },
};

// ---------------------------------------------------------------------------
// Parsing
// ---------------------------------------------------------------------------

function tokenize(source) {
  const tokens = [];
  let last = 0;
  let match;
  TAG_RE.lastIndex = 0;
  while ((match = TAG_RE.exec(source)) !== null) {
    if (match.index > last) tokens.push({ type: 'text', value: source.slice(last, match.index) });
    const raw = match[1] === '{';
    const body = match[2].trim();
    const pos = match.index;
    if (body.startsWith('!')) {
      // comment
    } else if (body.startsWith('#')) {
      const [name, ...rest] = splitArgs(body.slice(1));
      tokens.push({ type: 'open', name, args: rest, pos });
    } else if (body.startsWith('/')) {
      tokens.push({ type: 'close', name: body.slice(1).trim(), pos });
    } else if (body === 'else') {
      tokens.push({ type: 'else', pos });
    } else {
      tokens.push({ type: 'var', raw, parts: splitArgs(body), pos });
    }
    last = TAG_RE.lastIndex;
  }
  if (last < source.length) tokens.push({ type: 'text', value: source.slice(last) });
  return tokens;
}

/** Splits `helper arg "quoted string" 3` respecting quotes. */
function splitArgs(str) {
  const out = [];
  const re = /"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|(\S+)/g;
  let m;
  while ((m = re.exec(str)) !== null) {
    if (m[1] !== undefined) out.push({ literal: m[1].replace(/\\(.)/g, '$1') });
    else if (m[2] !== undefined) out.push({ literal: m[2].replace(/\\(.)/g, '$1') });
    else out.push(m[3]);
  }
  return out;
}

function parse(source) {
  const tokens = tokenize(source);
  const root = { type: 'root', children: [] };
  const stack = [root];
  for (const tok of tokens) {
    const parent = stack[stack.length - 1];
    if (tok.type === 'text' || tok.type === 'var') {
      (parent.inElse ? parent.elseChildren : parent.children).push(tok);
    } else if (tok.type === 'open') {
      const node = { type: 'block', name: tok.name, args: tok.args, children: [], elseChildren: [], inElse: false, pos: tok.pos };
      (parent.inElse ? parent.elseChildren : parent.children).push(node);
      stack.push(node);
    } else if (tok.type === 'else') {
      if (parent.type !== 'block') throw new TemplateError(`Unexpected {{else}} at position ${tok.pos}`);
      parent.inElse = true;
    } else if (tok.type === 'close') {
      if (parent.type !== 'block' || parent.name !== tok.name) {
        throw new TemplateError(
          `Unexpected {{/${tok.name}}} at position ${tok.pos}` +
            (parent.type === 'block' ? ` (expected {{/${parent.name}}})` : '')
        );
      }
      stack.pop();
    }
  }
  if (stack.length > 1) {
    const open = stack[stack.length - 1];
    throw new TemplateError(`Unclosed block {{#${open.name}}} opened at position ${open.pos}`);
  }
  return root;
}

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------

function lookup(path, scopes) {
  if (typeof path === 'object' && path !== null && 'literal' in path) return path.literal;
  if (path === 'true') return true;
  if (path === 'false') return false;
  if (path === 'null') return null;
  if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);

  let depth = scopes.length - 1;
  while (path.startsWith('../')) {
    depth -= 1;
    path = path.slice(3);
  }
  if (depth < 0) depth = 0;

  const top = scopes[depth];
  if (path === 'this' || path === '.') return top.ctx;
  if (path.startsWith('@')) return top.meta ? top.meta[path.slice(1)] : undefined;

  const segments = path.replace(/^this\./, '').split('.');
  const explicitThis = path.startsWith('this.');
  for (let i = depth; i >= 0; i -= 1) {
    const ctx = scopes[i].ctx;
    if (ctx !== null && typeof ctx === 'object' && segments[0] in Object(ctx)) {
      return segments.reduce((acc, key) => (acc == null ? undefined : acc[key]), ctx);
    }
    if (explicitThis) break;
  }
  return undefined;
}

function evaluate(parts, scopes, helpers) {
  const [head, ...args] = parts;
  if (typeof head === 'string' && helpers[head] && (args.length > 0 || lookup(head, scopes) === undefined)) {
    return helpers[head](...args.map((a) => lookup(a, scopes)));
  }
  return lookup(head, scopes);
}

function isTruthy(v) {
  if (Array.isArray(v)) return v.length > 0;
  return Boolean(v);
}

function renderNodes(nodes, scopes, helpers) {
  let out = '';
  for (const node of nodes) {
    if (node.type === 'text') {
      out += node.value;
    } else if (node.type === 'var') {
      const value = evaluate(node.parts, scopes, helpers);
      out += node.raw ? (value == null ? '' : String(value)) : escapeHtml(value);
    } else if (node.type === 'block') {
      out += renderBlock(node, scopes, helpers);
    }
  }
  return out;
}

function renderBlock(node, scopes, helpers) {
  const value = node.args.length ? evaluate(node.args, scopes, helpers) : undefined;
  switch (node.name) {
    case 'if':
      return renderNodes(isTruthy(value) ? node.children : node.elseChildren, scopes, helpers);
    case 'unless':
      return renderNodes(!isTruthy(value) ? node.children : node.elseChildren, scopes, helpers);
    case 'with':
      return value == null
        ? renderNodes(node.elseChildren, scopes, helpers)
        : renderNodes(node.children, [...scopes, { ctx: value }], helpers);
    case 'each': {
      if (value == null || (typeof value !== 'object')) return renderNodes(node.elseChildren, scopes, helpers);
      const entries = Array.isArray(value) ? value.map((v, i) => [i, v]) : Object.entries(value);
      if (entries.length === 0) return renderNodes(node.elseChildren, scopes, helpers);
      return entries
        .map(([key, item], i) =>
          renderNodes(
            node.children,
            [
              ...scopes,
              {
                ctx: item,
                meta: { index: i, number: i + 1, key, first: i === 0, last: i === entries.length - 1 },
              },
            ],
            helpers
          )
        )
        .join('');
    }
    default:
      throw new TemplateError(`Unknown block helper {{#${node.name}}}`);
  }
}

/**
 * Compile a template once and render it many times.
 * @param {string} source
 * @param {{ helpers?: Record<string, Function> }} [options]
 * @returns {(data?: object) => string}
 */
function compile(source, options = {}) {
  if (typeof source !== 'string') throw new TemplateError('Template source must be a string');
  const tree = parse(source);
  const helpers = { ...builtInHelpers, ...(options.helpers || {}) };
  return (data = {}) => renderNodes(tree.children, [{ ctx: data }], helpers);
}

/**
 * Render a template string with data.
 * @param {string} source
 * @param {object} [data]
 * @param {{ helpers?: Record<string, Function> }} [options]
 */
function render(source, data = {}, options = {}) {
  return compile(source, options)(data);
}

module.exports = { compile, render, escapeHtml, builtInHelpers };
