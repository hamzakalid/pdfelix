# Headers & footers

## Tokens

| Token | Output |
|---|---|
| `{{page}}` | current page number |
| `{{pages}}` | total pages |
| `{{date}}` | print date (locale of the browser) |
| `{{title}}` | the document `<title>` |
| `{{url}}` | the document URL |

## 1. Plain text (centered)

```js
{ header: 'ACME Inc.', footer: 'Page {{page}} of {{pages}}' }
```

## 2. Three columns

```js
{
  header: { left: '{{title}}', right: '{{date}}' },
  footer: { left: 'Confidential', center: 'acme.com', right: '{{page}} / {{pages}}' },
  headerFooterStyle: { fontSize: '10px', color: '#1e3a8a', horizontalPadding: '20mm' },
}
```

`left` / `center` / `right` are **physical** positions, in RTL documents too.

## 3. Your own HTML

```js
{
  margin: { top: '30mm', bottom: '25mm' },
  header: {
    html: `<div style="width:100%; margin:0 15mm; border-bottom:2px solid #2563eb;
                       font-size:11px; font-family:Arial; display:flex; justify-content:space-between">
             <b>ACME</b><span>{{title}}</span>
           </div>`,
  },
  footer: { html: '<div style="width:100%;text-align:center;font-size:9px">— {{page}} —</div>' },
}
```

## Things Chrome does differently in headers/footers

!> These rules come from Chrome itself, not from pdfelix.

1. **Your page CSS does not apply.** Use inline `style="…"` attributes.
2. **The default font size is tiny.** pdfelix sets `9px` for text and column modes; set `font-size` yourself in `{ html }` mode.
3. **External resources do not load** (no `<img src="https://…">`, no web fonts). Use a base64 data URI for logos:
   ```js
   const logo = fs.readFileSync('logo.png').toString('base64');
   header: { html: `<img src="data:image/png;base64,${logo}" style="height:20px;margin-left:15mm">` }
   ```
4. **Margins make room.** The header lives inside the top margin and the footer inside the bottom margin. pdfelix raises them to at least `18mm`; use more for taller content.
5. **No JavaScript** runs inside them.

## Different first page?

Chrome uses the same header on every page. Common workarounds:

- Put the cover page in its own render and [merge](post-processing.md#merging) it with the body.
- Render the body with `pageRanges` / headers, and the cover without.
