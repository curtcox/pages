# Pages Online

A small workspace for the web. Edit HTML, CSS, JavaScript, and Markdown in your browser and see your page live.

**[Open Pages Online](https://curtcox.github.io/pages/)** · **[Sample gallery](https://curtcox.github.io/pages/gallery.html)** · **[Guide](https://curtcox.github.io/pages/?example=guide&view)**

- A small file project with Ace syntax modes, lint workers, starters, imports, file tabs, and local restore.
- Live previews after a 500 ms pause, or manual Run / Ctrl+Enter (Command+Enter on Mac).
- Linked Markdown pages, GFM, front matter, local CSS imports, SVG assets, ES modules, and virtual `fetch`/XHR for project data.
- Console output with expandable objects, repeat counts, error annotations, file/line navigation, and expression evaluation.
- Compressed editor/page-only links, QR SVG/PNG downloads, optional is.gd shortening, and HashBin CID loading.
- Current-file, self-contained HTML, and project ZIP downloads.
- Phone tabs, desktop device widths, a draggable keyboard-accessible splitter, and a gallery of 18 samples plus a guide.
- Offline/PWA support after the footer confirms **Available offline**.

User code runs in an opaque-origin sandboxed iframe, isolated from the editor and other projects on the shared GitHub Pages origin. Page-only links keep a visible user-content label and an Edit link outside the iframe. Continuous loops in project scripts are guarded around one second, and a previous unfinished render triggers a manual-run recovery mode.

## Run locally

The site has **no build step**. Serve the repository root:

```sh
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000/). A web server is needed for service workers and browser editor assets; opening `index.html` directly as a file is not supported.

For development and tests, use Node 22.12 or later and Python 3:

```sh
npm ci
npx playwright install chromium firefox webkit
npm test
npm run check
BROWSER=chromium npm run test:browser
BROWSER=firefox npm run test:browser
BROWSER=webkit npm run test:browser
```

Browser tests start an isolated local server, use mocked HashBin/shortening services, and spend no account funds. On this macOS host, the installed Firefox build can fail before the app loads with “Could not find profile folder”; the GitHub Actions matrix runs all three engines on Ubuntu. Failure screenshots are saved in `test-results/`.

## Edit samples and offline assets

Each `examples/<id>/` directory contains an original project and a `meta.json` with its title, tags, description, and MDN reference. Regenerate after changing samples:

```sh
npm run examples
npm run gallery:pages
npm run gallery
npm run offline
```

`gallery` captures actual sandboxed pages as 480×270 PNG covers. Its `--check` mode verifies source fingerprints and image hashes without launching a browser. Run `npm run offline` after **any** shipped asset change. The offline manifest hashes its inventory and the service worker; updates are complete before activation.

## HashBin setup

**Pages Online** is registered with HashBin, and its public client ID is configured in the `hashbin-client-id` meta tag in `index.html`. Choose **Share**, select **Editor** or **Page only**, then **Save to HashBin**: HashBin Publish shows the size, retention, exact price and your balance, and you approve the save on hashbin.org. The saved link appears in the same Share dialog and follows its destination and **Don’t run on open** choices. This app never holds a HashBin credential. If the popup is blocked, projects up to 512 KiB go through a redirect to the exact return URL **`https://curtcox.github.io/pages/`**, and the project is restored on return. Larger projects require enabling popups and retrying. Cancelled redirect saves restore the project too. The SDK is pinned to `https://hashbin.org/sdk/v0.6.0/hashbin.js` and loaded with the release's published Subresource Integrity hash; a substituted SDK is rejected. Upgrade the URL and integrity hash together using the [SDK release manifest](https://hashbin.org/sdk/v0.6.0/integrity.json). CID loading works without signing in: paste a CID or saved link into **More → HashBin → Load**, or open a `#<cid>` link.

Documents use the sibling apps' `hashbin-diagram` envelope with `type: "pages"`, `src` containing the entry page, and `pages` containing the project. Editing invalidates a saved CID link and restores a complete source link. Explicit links open their document while prior drafts remain available for recovery.

The editor's Content Security Policy forbids inline scripts and JavaScript evaluation, and permits scripts only from its own origin and the pinned SDK release. Previews load through `preview.html`, a small trusted host with its own policy. It puts bundled user content in an opaque child frame and relays bounded, source/origin/token-checked messages, which `src/preview-protocol.js` lists with their limits. User scripts, inline handlers, external libraries, modules and console evaluation run inside that child, without inheriting the editor's script restrictions. The verified offline inventory includes the host and its script.

For a separate preview domain, deploy `preview.html`, `src/preview-protocol.js` and `src/preview-host.js` at the same relative paths on that static host. Set `pages-preview-url` in `index.html` to its exact HTTPS URL (for example `https://pages-preview.example.net/preview.html`) and add only that origin to the editor's `frame-src`. The host needs its own permissive preview policy; do not apply the editor CSP to it through global response headers. Local development defaults to `./preview.html`, still with an opaque user frame and an independent policy. When offline, the editor uses its packaged, verified local host, preserving the opaque user frame. Online renders use the configured separate host. Keep HashBin callbacks on the editor domain. Domain selection/DNS remain an owner task; [the tracked follow-up](todo/security_followups.md) records the remaining rollout.

## Limits

Projects contain at most **50 text files and 5 MiB**. Supported extensions: `.html .htm .css .js .mjs .md .json .svg .txt .csv .xml`. File paths are case-sensitive; renaming does not rewrite references. HashBin also checks the full serialized envelope, which can be larger because it duplicates entry text.

Preview local/session storage is an **in-memory shim that resets on every render**; cookies are a no-op. Exported pages use their host's normal storage. External URLs load normally and are not included in the preview's offline cache. Binary assets and ZIP imports are deferred; use external image URLs or project SVG files.

A one-page HTML download includes its local styles/scripts/assets and leaves links to other pages as written. Download the project ZIP for all source files. Markdown source needs conversion before a generic static host can render it as HTML.

Loop instrumentation preserves source line numbers; inserted code shifts columns. It does not cover inline event attributes, eval, huge allocations, or expensive regexes. The sandbox allows networking; do not include secrets in shared projects. Browser storage is best-effort; download a backup of work you want to keep.

## Not tried on real hardware

The code editor's touch controls were tested with simulated phones, not on real ones. If you see a problem there, please open an issue.

## Deployment and credits

Pushes to `main` use the shared, test-gated GitHub Pages workflow. PRs run unit/generated-file checks, independent published-pin verification, shared contracts and the original real-preview suites in Chromium, Firefox and WebKit.

Inspired by GraphvizOnline, [ManimOnline](https://curtcox.github.io/ManimOnline/), [Gnuplot Online](https://curtcox.github.io/GnuplotOnline/), and [Python Online](https://curtcox.github.io/PythonOnline/). GraphvizOnline's license is preserved in `LICENSE-graphvizonline`. Vendored Ace (BSD-3), marked (MIT), acorn (MIT), lz-string (MIT), and Project Nayuki's QR encoder (MIT) retain their licenses. Gallery samples are original; your pages are your own.

The implementation design is in [`todo/master_plan.md`](todo/master_plan.md); future contributors should read [`AGENTS.md`](AGENTS.md).

## Canonical HashBin address

The production app is [https://pages.hashbin.page/](https://pages.hashbin.page/). The GitHub Pages copy is kept for moving old drafts through **Move saved work** or **Download backup**. Transfers copy only this app's documents and public settings, keep the old copy, and never copy HashBin credentials or Python filesystem permissions. Deployment is managed by [HashBin's first-party deployment tool](https://github.com/curtcox/hashbin.org/blob/main/scripts/deploy-owned-apps.mjs).

### URLs and saved work

Program URLs always open the linked document, regardless of browser history or local drafts. The homepage opens the default example. Use **Resume saved work** in the editor controls to recover local drafts. Viewing or running a link keeps saved work; editing it retains the previous draft for recovery.

## Fragment Kit migration

Shared tools now use the published v0.3.3 pin: [guide](docs/index.md), [migration notes](docs/fragment-kit-migration.md). Pages retains its project validator, bundler, Markdown, loop guards, console, trusted preview host and opaque user frame. Publish keeps SRI script loading. Its old-client transactions and page/view/run choices remain readable; new transaction keys are prefixed. The original screenshot producer is `gallery:pages`; `gallery` renders shared covers. The native project ZIP/export/import code remains app-owned.

## Compact interface

This app uses released Fragment Kit v0.3.5 for compact controls, readable dialogs,
and individual-pane or split workspace views. On phones, primary feedback stays
visible while status details are available in More.
Current deployment evidence is recorded in the [shared rollout status](https://github.com/curtcox/Tools-for-pages-with-state-in-URL-fragments/blob/main/todo/rollout-status.md).

Optional AI: Ask/review/undo, gallery suggestions and model comparison use the published Fragment Kit 0.4.3 entry point. See [AI guidance](docs/ai.md). Budgets start at zero; accepted source waits for explicit Run, Render or Check. The bundled synthetic [suite](ai-suite.json) and [75-result report](ai-comparison.json) measure source assertions and document invariants, not runtime quality or a model winner.
