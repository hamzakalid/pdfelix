'use strict';

/**
 * Base error for everything thrown by pdfelix.
 */
class PdfElixError extends Error {
  constructor(message, { code = 'PDFELIX_ERROR', cause } = {}) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    if (cause) this.cause = cause;
  }
}

/** Thrown when the input (html / url / file / template) is missing or invalid. */
class InputError extends PdfElixError {
  constructor(message, opts = {}) {
    super(message, { code: 'PDFELIX_INPUT', ...opts });
  }
}

/** Thrown when an option has an invalid value. */
class OptionsError extends PdfElixError {
  constructor(message, opts = {}) {
    super(message, { code: 'PDFELIX_OPTIONS', ...opts });
  }
}

/** Thrown when the browser could not be launched or crashed. */
class BrowserError extends PdfElixError {
  constructor(message, opts = {}) {
    super(message, { code: 'PDFELIX_BROWSER', ...opts });
  }
}

/** Thrown when rendering exceeds the configured timeout. */
class TimeoutError extends PdfElixError {
  constructor(message, opts = {}) {
    super(message, { code: 'PDFELIX_TIMEOUT', ...opts });
  }
}

/** Thrown when the template could not be parsed or rendered. */
class TemplateError extends PdfElixError {
  constructor(message, opts = {}) {
    super(message, { code: 'PDFELIX_TEMPLATE', ...opts });
  }
}

module.exports = {
  PdfElixError,
  InputError,
  OptionsError,
  BrowserError,
  TimeoutError,
  TemplateError,
};
