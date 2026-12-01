# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.0.1] - 2026-12-01

No code changes. This release updates what is shown on npm and on the documentation site.

### Changed
- README: one-paragraph definition, at-a-glance facts, when to use it and when not to, a task index, inputs, options with defaults, error codes, security, requirements, usage notes and an FAQ
- npm description and keywords are more specific

### Added
- `llms.txt` and `llms-full.txt` on the documentation site: the docs as plain text for AI tools
- A no-JavaScript fallback on the documentation site

## [1.0.0] - 2026-12-01

### Added
- HTML string, URL, local file, template and template-file inputs
- Paper formats, custom sizes, CSS `@page`, margin shorthand, landscape, scale, page ranges, tagged PDF, outline
- Headers & footers with `{{page}}`, `{{pages}}`, `{{date}}`, `{{title}}`, `{{url}}`, 3-column and custom HTML modes
- Built-in template engine (`{{var}}`, `{{{raw}}}`, `#if`, `#unless`, `#each`, `#with`, helpers)
- Text and image watermarks, PDF metadata, merging, PDF info
- Browser reuse, concurrency limit, `batch()`, retries, timeouts, idle auto-close
- Security options: `offline`, `allowedDomains`, `blockedDomains`, `blockResourceTypes`, `requestFilter`, `javascript`
- RTL support (`direction: 'rtl'`)
- `beforeLoad` / `beforePdf` hooks and lifecycle events
- Typed errors (`InputError`, `OptionsError`, `TimeoutError`, `BrowserError`, `TemplateError`)
- CLI (`pdfelix`) with convert, merge and info commands
- TypeScript definitions, CommonJS + ESM

[Unreleased]: https://github.com/hamzakalid/pdfelix/compare/v1.0.1...HEAD
[1.0.1]: https://github.com/hamzakalid/pdfelix/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/hamzakalid/pdfelix/releases/tag/v1.0.0
