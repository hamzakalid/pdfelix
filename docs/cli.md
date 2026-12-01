# CLI

pdfelix installs a `pdfelix` command.

```bash
npx @hamzakhaled/pdfelix --help                 # without installing globally
npm install -g @hamzakhaled/pdfelix             # or install globally
```

## Convert

```bash
pdfelix page.html                                  # -> page.pdf
pdfelix page.html -o out/report.pdf
pdfelix https://example.com -o site.pdf --media screen
cat page.html | pdfelix - -o page.pdf              # from stdin
pdfelix a.html b.html c.html -o out/               # one PDF per input
```

## Common options

```bash
pdfelix report.html -o report.pdf \
  --format A4 --landscape --margin "20mm 15mm" \
  --header "ACME Inc." --footer "Page {{page}} of {{pages}}" \
  --title "Q4 Report" --author "Finance" \
  --watermark DRAFT --watermark-opacity 0.1
```

## Templates with JSON data

```bash
pdfelix invoice.html --data invoice.json -o invoice.pdf
```

`invoice.html` is rendered with the [template engine](templates.md) using `invoice.json`.

## Merge & inspect

```bash
pdfelix merge cover.pdf body.pdf appendix.pdf -o book.pdf
pdfelix info book.pdf
```

## All flags

| Flag | Description |
|---|---|
| `-o, --output <path>` | Output file, or folder for several inputs |
| `-f, --format <name>` | Paper format (default A4) |
| `--width <len>` `--height <len>` | Custom page size |
| `-l, --landscape` | Landscape |
| `-m, --margin <css>` | Margins, CSS shorthand |
| `--scale <n>` | 0.1–2 |
| `--page-ranges <r>` | e.g. `1-3,5` |
| `--no-background` | Do not print backgrounds |
| `--css-page-size` | Use CSS `@page` size |
| `--media <type>` | `print` or `screen` |
| `--rtl` | Right-to-left document |
| `--header <text>` `--footer <text>` | Header/footer with tokens |
| `-d, --data <file.json>` | Render input as a template |
| `--css <file\|css>` | Extra CSS (repeatable) |
| `--base-url <url\|dir>` | Base for relative links |
| `--wait-until <event>` | `load`, `domcontentloaded`, `networkidle0`, `networkidle2` |
| `--wait-for <selector>` | Wait for an element |
| `--delay <ms>` | Extra wait |
| `--timeout <ms>` | Render timeout |
| `--no-js` | Disable JavaScript |
| `--offline` | Block network requests |
| `--title` `--author` | Metadata |
| `--watermark <text>` `--watermark-opacity <n>` | Watermark |
| `--chrome <path>` | Chrome executable |
| `-v, --version` / `-h, --help` | |

## In npm scripts

```json
{
  "scripts": {
    "build:pdf": "pdfelix docs/handbook.html -o dist/handbook.pdf --footer \"{{page}}/{{pages}}\""
  }
}
```
