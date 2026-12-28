# Pages Online contracts

A buildless, static GitHub Pages editor. Read `todo/master_plan.md` for the design, `TASKS.md` for the work left (see Work tracking), and `README.md` for development. Work directly on `main` and push completed changes as requested in that plan. Shared deployment is gated on the reusable test workflow.

## Preview isolation

- `#preview` loads the trusted `preview.html` host, which renders user code **only** in the `srcdoc` of its opaque `#preview-content` child. Never add `allow-same-origin` or `allow-top-navigation` to that child. The host itself never executes user HTML or expressions; it only relays bounded, source/token-checked messages.
- Keep the editor CSP restrictive. The preview host has its own policy, inherited by user content, so user scripts/handlers/eval keep working. `pages-preview-url` configures the trusted host URL; add its exact origin to `frame-src` for a separate-domain deployment. Origin checks and postMessage target origins must match that URL. Test both local and cross-origin hosts, plus offline rendering.
- Never open user HTML through a same-origin blob/data URL in a top-level tab. Open the app's `?view` link. Keep its user-content strip outside the iframe.
- Parent message handlers must check the iframe's `contentWindow`, the per-render token, type, shape and size. Use `textContent` for user messages, paths, titles and console values.
- The editor holds no HashBin credentials. Never show HashBin prompts or prices inside the preview.
- The runtime's storage shims are in memory and reset on every render. Do not imply persistence. External resources are not cached for preview frames.

## Project and bundler

- `{files:[{name,text}],entry,active}`; case-sensitive safe relative names, supported text extensions only, at most 50 files/5 MiB. Keep at least one HTML/Markdown page. Validate imports and decoded links through `Project.validate`.
- The HashBin envelope is `{format:'hashbin-diagram',version:1,type:'pages',src,pages}`. Its full serialized size must also fit 5 MiB. `src` duplicates the entry page for compatibility.
- Local styles, SVG assets, project JS and modules are bundled. User scripts are self-contained data URLs inside the opaque iframe, preserving native script order/global scope. WebKit redacts inline-srcdoc errors; data scripts expose diagnostics, mapped back through `data-pages-file`/the import map. ES modules use an import map with absolute synthetic URLs mapped to data URLs. Local module entry scripts use exactly the same data URL as their map entry, so circular dependencies share module identity.
- Acorn instrumentation inserts no newlines, preserving line numbers; columns shift. Syntax errors are passed through for native browser reporting. HTML inline scripts get original line padding. Exported HTML omits runtime and loop guards.
- Loop guards interrupt continuous loops around one second; they do not protect inline event attributes, eval, huge allocations or regex backtracking. Crash-safe mode is the backstop. A clean navigation during rendering clears that instance's pending flag; a hung tab leaves it behind.
- Renaming does not rewrite references. Markdown default styling is replaced by sibling `style.css` or front-matter CSS. ZIP downloads preserve original text files, including Markdown source.

## Browser assets and generated files

Shared UI and document adapters use native ES modules from the immutable Fragment Kit pin. App-owned project/preview modules retain IIFEs and CommonJS/global exports. No production build step or runtime npm dependencies. Read `vendor/fragment-kit-v0.12.1/docs/contracts.md` for shared contracts.

Pinned vendored libraries: Ace 1.44.0, marked 18.1.1, acorn 8.19.0, lz-string 1.5.0 (inside the kit). Keep licenses alongside them and the Nayuki MIT notice in the kit QR encoder. Preserve `LICENSE-graphvizonline` and lineage credit.

Edit `examples/<id>/` and its `meta.json`, then run these in order:

```
npm run examples
npm run gallery:pages # original real sandbox screenshots
npm run gallery       # shared covers from those previews
npm run offline       # after every shipped asset edit, including screenshots
npm test
npm run check
```

`npm run check` verifies JS syntax, the catalog, preview fingerprints and content hashes. Do not hand-edit generated catalogs/hashes to bypass checks. `npm run test:browser` starts its own static server. Set `BROWSER=chromium`, `firefox`, or `webkit`. Test the preview security boundary for bundler/runtime changes. Firefox 1555 can fail to launch on recent macOS with “Could not find profile folder”; run its CI job on Ubuntu rather than hiding/skipping the failure.

The service worker installs a content-versioned complete cache before activation. Cache names start `pagesonline-`; never delete unrelated app caches. Preserve the project before update reload.

## HashBin configuration

The `hashbin-client-id` meta value contains the registered public Pages Online client ID. This static browser app uses no client secret; never add one to the repository, browser assets, or preview. Canonical and recovery return URLs come from fragment-kit.config.json and must match the public registration. Saves use the pinned SDK's `publish()` (HashBin Publish draws price and approval); never reintroduce OAuth tokens on this shared origin. Upgrade the SDK URL and its published SRI hash together in `src/fragment-config.mjs`; do not replace the integrity-checked module script with a plain import. `publish()` must run synchronously in the click, after `init()`. Redirect saves return as `#hashbin_publish=…` with the project in `clientState`. Links never silently replace stored work, and stale loads/saves cannot overwrite newer edits. Tests mock the SDK and spend no balance; explicitly clear the test store's client ID when exercising the missing-configuration error.

## URL identity and draft recovery

Explicit program, source, example and CID URLs always load their document, independent of browser drafts. Never gate URL loading on a replacement confirmation. The bare homepage opens the default document. Preserve local drafts separately with LocalDrafts and offer Resume saved work. Opening or running a URL must not overwrite saved work; edits retain the previous draft for recovery. Keep stale-load guards and execution isolation.

## Work tracking

Work is tracked in [TASKS.md](TASKS.md), a
[Tasklines](https://github.com/curtcox/todo/blob/v0.2.0/docs/formats/tasklines.md) list:
the only record of what is done, in progress and left.
Plans in `todo/` hold the design; their tasks link to them.
Run the command line as `npx tasklines` (below as `tl`).
Use it instead of editing the list by hand when it can make the change: its edits are read back and refused if anything else would change.

1. At the start, `tl next --who claude` lists what you can do (a hook prints it).
   `tl show REF` explains a task.
2. Before working on a listed task, claim it: `tl start REF --who claude`. Commit
   the claim on its own.
3. Add a note for the next session only when there is something it needs:
   `tl note REF "…"`, one line.
4. Finish with evidence, in the commit with the work: `tl done REF --note "…"`.
   Or give it back with a reason: `tl release REF --who claude --note "…"`. Name
   the task's `^id` in the commit message.
5. New work found along the way: `tl add "Title" [fields]`, with `after:` or
   `needs:` if it waits on something. Don't start it unless asked.

- When the owner answers a decision task in a session, tick it and quote the answer. "Not now"
  is an answer too: `tl defer REF --until DATE`, or `--after NAME` for what it waits for.
- `[/]` means someone is working on it now. When work stops, release it and say what is left.
- Put notes in single quotes, or the shell replaces `$` and backquotes.
- Never tick a task assigned to someone else, or tagged `#external`; add a note
  instead. Tasks needing secrets, dashboards, payment or legal decisions are
  `who:curt`: prepare what can be prepared in code, then say what is left.
- Never use `--force` to get past a refusal without saying why in a note.
- Steps within one session stay in the session's own todo list, not here.
- Never put secrets in the list. Name what is needed: `needs:"npm token"`.
- CI runs `tl check --strict`, so the list must stay free of warnings.

## Ecosystem principles

This repository is part of the 256t ecosystem and follows
[PRINCIPLES.md](https://github.com/curtcox/Tools-for-pages-with-state-in-URL-fragments/blob/main/PRINCIPLES.md).
Where these instructions and the principles disagree, the principles win unless a deviation below
says otherwise. Do not add an undeclared deviation: if a task needs one, ask the owner, and record
it here once approved (PRINCIPLES.md §13).

### Deviations

From the first audit against the default branch on 2026-12-09. Each entry is backed by evidence in
this repository; rules not yet checked are listed separately. Remove an entry when it is fixed.

- **§5.1, §5.2** `legacyWriter` writes new links with the document in the query (`?compressed=` or
  `?doc=`) instead of the `#v1.` fragment. Plan: remove `legacyWriter`, since the fleet's 0.8.1
  readers accept `#v1.` (docs/contracts.md "legacyWriter").
  The project moves to the fragment only above 7,000 characters. Task: `^legacy-writer`.
- **§3.2.1, §12.1.1** `domain-migration.js` hard-codes a fleet-wide origin map (`curtcox.github.io/*`
  to `*.hashbin.page`), and the same copy is kept in several apps. Plan: build the map from config, or
  move the module into the kit, or retire it when the migration window ends (owner to decide). Task: `^domain-migration`.

Not yet audited: §5.5 (ZIP import), §7.6, §10.1, §11.
