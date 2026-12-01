# Security

Rendering HTML means running a real browser. If **any part of the HTML or URL comes from users**, treat it like running untrusted code.

## Main risks

| Risk | Example | Defence |
|---|---|---|
| **SSRF** (requests to internal services) | `<img src="http://169.254.169.254/latest/meta-data/">`, `<iframe src="http://localhost:8080/admin">` | `offline: true` or `allowedDomains` |
| **Local file reading** | `<iframe src="file:///etc/passwd">` | Render untrusted HTML as `{ html }` (not files); avoid `baseUrl` pointing at sensitive folders; run in a container |
| **HTML/script injection** | User name `<script>…</script>` in a template | Use `{{ }}` (escaped), never `{{{ }}}` for user data; `javascript: false` |
| **Resource exhaustion** | Huge pages, infinite loops | `timeout`, `maxConcurrency`, container memory limits |
| **Open URL rendering** | `/pdf?url=` that fetches anything | Validate URLs against an allow-list |

## Recommended defaults for user content

```js
const elix = createPdfElix({
  maxConcurrency: 4,
  defaults: {
    offline: true,      // no network at all
    javascript: false,  // no scripts (when you don't need charts)
    timeout: 15000,
  },
});
```

Need some external assets (e.g. your CDN)? Allow just those:

```js
{ allowedDomains: ['cdn.mycompany.com', 'fonts.gstatic.com', 'fonts.googleapis.com'] }
```

Custom rules:

```js
{
  requestFilter: (url) => {
    const { protocol, hostname } = new URL(url);
    return protocol === 'https:' && !/^(localhost|127\.|10\.|192\.168\.|169\.254\.)/.test(hostname);
  },
}
```

## Accepting URLs from users

```js
const ALLOWED = new Set(['example.com', 'docs.example.com']);
const u = new URL(req.query.url);
if (u.protocol !== 'https:' || !ALLOWED.has(u.hostname)) return res.status(400).end();
await elix.generate({ url: u.href }, { allowedDomains: [...ALLOWED] });
```

## Sandbox

The default launch flags include `--no-sandbox`, because most Docker images need it. When you can, enable Chrome's sandbox and run as a non-root user instead. See [Deployment](deployment.md#docker). Running pdfelix in its own container (with no access to secrets or internal networks) is the strongest isolation.
