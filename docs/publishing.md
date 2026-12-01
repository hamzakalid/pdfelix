# Publishing to npm & GitHub

A complete, step-by-step guide to putting **pdfelix** (or your fork of it) on GitHub, publishing the docs on GitHub Pages, and releasing it on npm, first by hand and then automatically.

```
 your machine ──git push──▶ GitHub repo ──▶ CI (tests on every push / PR)
                                   │
                                   ├──▶ docs.yml    ──▶ GitHub Pages  (https://<user>.github.io/pdfelix)
                                   └──▶ Release v1.2.0 ──▶ publish.yml ──▶ npm (npm install @hamzakhaled/pdfelix)
```

## 0. Prerequisites

| Tool | Check | Get it |
|---|---|---|
| Node.js 22.12+ | `node -v` | https://nodejs.org |
| git | `git --version` | https://git-scm.com |
| GitHub account | | https://github.com/signup |
| npm account (with 2FA) | `npm whoami` | https://www.npmjs.com/signup |
| GitHub CLI (optional) | `gh --version` | https://cli.github.com |

?> Turn on two-factor authentication for both npm and GitHub. npm requires 2FA, or a token, to publish.

## 1. Personalize the package

### 1.1 Choose a name

```bash
npm view @hamzakhaled/pdfelix          # "404 Not Found" means the name is free
```

If the name is taken, either pick another one or use a **scoped** name that is always yours:
`@your-npm-username/pdfelix`. Update `"name"` in `package.json`.

### 1.2 Replace the placeholders

The project uses `hamzakalid` as the GitHub user. Replace it everywhere:

```bash
# macOS
grep -rl "hamzakalid" --exclude-dir=node_modules . | xargs sed -i '' 's/hamzakalid/YOUR_GITHUB_USER/g'
# Linux / Git Bash on Windows
grep -rl "hamzakalid" --exclude-dir=node_modules . | xargs sed -i 's/hamzakalid/YOUR_GITHUB_USER/g'
```

Also check in `package.json`: `author`, `description`, `keywords`, `homepage`, `repository`, `bugs`. Update the name and year in `LICENSE`.

### 1.3 Check what will be published

```bash
npm install
npm test                 # unit + integration tests
npm run examples         # renders every example into examples/output/
npm pack --dry-run       # lists the files that would go to npm
```

Only `src/`, `bin/`, `types/`, `README.md`, `LICENSE` and `CHANGELOG.md` are published (the `"files"` field in `package.json`). Tests, docs and examples stay on GitHub.

### 1.4 Try it as a real dependency (optional, recommended)

```bash
npm pack                                   # creates hamzakhaled-pdfelix-1.0.0.tgz
cd ../some-test-project
npm install ../pdfelix/hamzakhaled-pdfelix-1.0.0.tgz
node -e "require('@hamzakhaled/pdfelix').toFile('<h1>ok</h1>','ok.pdf')"
npx @hamzakhaled/pdfelix --version
```

## 2. Put the code on GitHub

### Option A: GitHub CLI

```bash
cd pdfelix
git init -b main
git add .
git commit -m "feat: initial release of pdfelix"
gh auth login
gh repo create pdfelix --public --source=. --remote=origin --push \
  --description "HTML to PDF for Node.js"
```

### Option B: website

1. Go to https://github.com/new, name it `pdfelix`, make it **Public**, and do **not** add a README or license (you already have them).
2. Then run:

```bash
git init -b main
git add .
git commit -m "feat: initial release of pdfelix"
git remote add origin https://github.com/YOUR_GITHUB_USER/pdfelix.git
git push -u origin main
```

Open the **Actions** tab. The **CI** workflow runs the tests on Node 22 and 24, on Linux, macOS and Windows.

### Recommended repository settings

- **Settings → General → Features:** enable Issues and Discussions.
- **About** (gear icon on the repo page): add the description, the website URL `https://YOUR_GITHUB_USER.github.io/pdfelix/`, and topics such as `pdf`, `html-to-pdf`, `puppeteer`, `nodejs`.
- **Settings → Branches → Add rule** for `main`: require the CI checks to pass before merging.

## 3. Publish the documentation on GitHub Pages

The docs are a [Docsify](https://docsify.js.org) site in `docs/`: plain Markdown with no build step.

1. Go to **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Push any change to `docs/` (or run **Actions → Deploy docs → Run workflow**).
4. After about a minute the site is live at **`https://YOUR_GITHUB_USER.github.io/pdfelix/`**.

Preview locally:

```bash
npm run docs:serve        # http://localhost:3000
```

?> **Custom domain:** add a `docs/CNAME` file containing `pdf.yourdomain.com`, create a DNS `CNAME` record pointing to `YOUR_GITHUB_USER.github.io`, then set the domain in Settings → Pages and enable **Enforce HTTPS**.

## 4. First publish to npm (manual)

```bash
npm login                 # opens the browser; complete 2FA
npm whoami                # shows your username

npm publish               # unscoped name
# scoped name (@you/pdfelix) is private by default, so make it public:
npm publish --access public
```

`prepublishOnly` runs the tests first, so a broken build never reaches npm.

Check it:

```bash
npm view @hamzakhaled/pdfelix
open https://www.npmjs.com/package/@hamzakhaled/pdfelix
```

Anyone can now run `npm install @hamzakhaled/pdfelix`. 🎉

## 5. Automate releases with GitHub Actions

`.github/workflows/publish.yml` publishes to npm whenever you **publish a GitHub Release**, with [provenance](https://docs.npmjs.com/generating-provenance-statements) (a verified "built on GitHub Actions" badge on npm). Pick one way to authenticate:

### Option A: Trusted publishing (recommended, no secrets)

1. On npmjs.com open your package → **Settings → Trusted Publisher → GitHub Actions**.
2. Fill in: organization/user `YOUR_GITHUB_USER`, repository `pdfelix`, workflow filename `publish.yml`.
3. Save. The workflow authenticates with a short-lived OIDC token, so there is nothing to store or rotate.

?> Trusted publishing works for packages that already exist, so do the manual first publish (step 4) once.

### Option B: npm access token

1. npmjs.com → avatar → **Access Tokens → Generate New Token → Granular Access Token**.
2. Permissions: **Read and write**, limited to the `@hamzakhaled/pdfelix` package. Set an expiry date.
3. GitHub repo → **Settings → Secrets and variables → Actions → New repository secret**:
   name `NPM_TOKEN`, value the token.

The workflow uses `NPM_TOKEN` when it exists and falls back to trusted publishing when it doesn't.

## 6. Releasing a new version

pdfelix follows [Semantic Versioning](https://semver.org):

| Change | Command | Example |
|---|---|---|
| Bug fix, no API change | `npm version patch` | 1.0.0 → 1.0.1 |
| New feature, backwards compatible | `npm version minor` | 1.0.1 → 1.1.0 |
| Breaking change | `npm version major` | 1.1.0 → 2.0.0 |
| Pre-release | `npm version prerelease --preid=beta` | 2.0.0-beta.0 |

Release flow:

```bash
# 1. update CHANGELOG.md (move "Unreleased" items under the new version)
git add CHANGELOG.md && git commit -m "docs: changelog for 1.1.0"

# 2. bump version: updates package.json, commits, creates tag v1.1.0
npm version minor

# 3. push commit + tag
git push --follow-tags

# 4. create the GitHub Release -> triggers publish.yml -> npm
gh release create v1.1.0 --generate-notes
#    (or on GitHub: Releases -> Draft a new release -> choose tag v1.1.0 -> Publish)
```

Pre-releases are published under the `next` tag automatically when the release is marked **pre-release**, so `npm install @hamzakhaled/pdfelix` keeps giving users the stable version, while `npm install @hamzakhaled/pdfelix@next` gets the beta.

## 7. After publishing

- **Badges:** the README already has npm version, CI, downloads and license badges. They work once the placeholders are replaced.
- **Deprecate a bad version:** `npm deprecate @hamzakhaled/pdfelix@1.0.1 "Broken header rendering, use 1.0.2"`
- **Unpublish:** only possible within 72 hours and with no dependents (`npm unpublish @hamzakhaled/pdfelix@1.0.1`). Prefer `deprecate` plus a new patch.
- **dist-tags:** `npm dist-tag add @hamzakhaled/pdfelix@2.0.0 latest`
- **Ownership:** `npm owner add other-user @hamzakhaled/pdfelix`
- **Who uses it:** npm "Dependents" tab, GitHub "Used by".

## 8. Release checklist

- [ ] `npm test` passes locally and CI is green
- [ ] `npm run examples` renders correctly (open a few PDFs)
- [ ] `CHANGELOG.md` updated
- [ ] README/docs reflect new options
- [ ] `types/index.d.ts` updated for API changes
- [ ] `npm pack --dry-run` shows only the intended files
- [ ] `npm version <patch|minor|major>` → `git push --follow-tags` → GitHub Release
- [ ] Package page on npm shows the new version and provenance

## Troubleshooting publishing

| Error | Fix |
|---|---|
| `403 You do not have permission to publish "pdfelix"` | The name is taken or similar to an existing one. Use a scoped name |
| `402 Payment Required` | Scoped package published without `--access public` |
| `E401 / need auth` | `npm login` again, or the token has expired. Check the `NPM_TOKEN` secret |
| `EOTP` | Pass the 2FA code: `npm publish --otp=123456` |
| `cannot publish over previously published version` | Bump the version (`npm version patch`) |
| Workflow: `Unable to authenticate (OIDC)` | Trusted publisher fields must match exactly (user, repo, `publish.yml`). The workflow needs `id-token: write` |
| Pages shows 404 | Settings → Pages source must be **GitHub Actions**. Wait for the "Deploy docs" run |
