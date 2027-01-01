# Pages Online: work

The work list for this repository, in [Tasklines](https://github.com/curtcox/todo/blob/v0.2.0/docs/formats/tasklines.md):
the only record of what is done and what is left. [todo/master_plan.md](todo/master_plan.md) holds the
design; [todo/implementation.md](todo/implementation.md) the implementation notes and verification;
[todo/security_followups.md](todo/security_followups.md) the security record. Agents: see "Work
tracking" in [AGENTS.md](AGENTS.md).

Implemented on 2026-10-24 and published at https://curtcox.github.io/pages/; B1 is deployed at
`pages.hashbin.page`, with previews on the separate origin `pages.hashbin.us`.

- @curt Owner can:decide,review,release,secrets,ops,legal
- @claude Coding agent can:js,css,html,tests,docs
- @fk Fragment Kit, in ../Tools-for-pages-with-state-in-URL-fragments

## Phases

From the master plan's "Phases". Each was one or a few commits pushed to `main`.

- [x] Skeleton and deploy: buildless skeleton, pinned browser dependencies, independent GitHub Pages deployment and test workflows ^skeleton done:2026-10-24
- [x] Project model and editor: validated file projects, Ace modes and workers, starters, file actions, splitter, live/manual rendering, local restore and crash recovery ^editor done:2026-10-24
- [x] Preview engine: HTML/Markdown bundling, CSS imports, SVG assets, module imports and cycles, virtual fetch/XHR, storage shim, navigation, title reporting, loop guards ^preview done:2026-10-24
- [x] Console panel ^console done:2026-10-24
- [x] Sharing, QR and view-only mode ^sharing done:2026-10-24
- [x] HashBin: document shape, CID load, hosted `publish()` saves with redirect restore, token revocation, stale-operation guards ^hashbin done:2026-10-24
  The registered public client ID was configured on 2026-10-25.
- [x] Downloads and file import ^downloads done:2026-10-24
- [x] Mobile layout ^mobile done:2026-10-24
- [x] Gallery, guide and docs links ^gallery done:2026-10-24
- [x] Offline/PWA ^offline done:2026-10-24
- [x] Tests, CI and docs ^tests-docs done:2026-10-24

## Follow-ups

From the master plan's "Risks and open items". The v2 ideas there (binary assets, `.zip`
import, Emmet, Prettier, collaborative editing) are not planned.

- [-] Check touch editing with Ace on phones in WebKit; if it tests poorly, fall back to a plain `<textarea>` on phones, keeping tabs and undo ^ace-phones needs:review who:curt
  Owner 2026-12-31 (asked in session): close the small device checks and say in the docs what has not been tried on real hardware. A bug report reopens it.

## Ecosystem principles

One task per declared deviation's plan (AGENTS.md, "Deviations"). When a task is done, remove
its deviation from AGENTS.md in the same commit.

- [x] Remove `legacyWriter`, so new links carry the document in the `#v1.` fragment ^legacy-writer done:2026-12-31
  §5.1, §5.2. It writes `?compressed=` or `?doc=` today; the fleet's 0.8.1 readers accept `#v1.` (docs/contracts.md "legacyWriter").
  Done 2026-12-31: new links carry the document in the `#v1.` fragment at any size; `?compressed=`, `?doc=` and plain-envelope links still load. The AGENTS.md deviation is removed. Tests: tests/share-links.test.js and the browser and contract suites.
- [ ] Build `domain-migration.js`'s origin map from config, move it into the kit, or retire it when the migration window ends ^domain-migration needs:js
  §3.2.1, §12.1.1. The same fleet-wide map is copied in several apps.
  Owner 2026-12-16 (asked in session): retire it now. Show a notice first, since unmoved drafts must then be exported by hand; then delete the module and its deviation. Same in every app with a copy

## Architecture

From the DRY and module-boundary review of 2026-12-20: put each constant, rule and protocol in one
declared place, then add checks to `npm run check` and CI that would have flagged the drift.

- [x] Describe each supported file type once in `project.js` (extension → page, inlined asset, MIME type, Ace mode) and derive every other list from it ^file-types needs:js done:2026-12-31
  Today in five places: EXTENSIONS and PAGE in project.js, the asset regex and MIME choice in bundler.js, a second MIME map in preview-runtime.js, the Ace mode map in app.js selectFile, plus loose /\.html?$/ and /\.md$/ tests.
  Done 2026-12-31: TYPES in src/project.js describes each type once (page, asset, script, MIME type, editor mode); the editor, bundler, preview and link code read it. The preview runtime receives it in its settings. XML files put inside a page are now application/xml, as the preview already served them.
- [x] Declare the preview message protocol once (channel, message types, fields, size limits) and check every message against it in `preview.js`, `preview-host.js` and `preview-runtime.js` ^preview-protocol needs:js done:2026-12-31
  Limits drift today: 64 MiB twice, 100000 vs 110000, console levels, eval 10000, title 200, hash 1000. Security boundary: the host still runs no user code; run the preview security tests in chromium, firefox and webkit.
  Done 2026-12-31: src/preview-protocol.js lists every message (sender, fields, limits) and has the one check that the editor, the host and the preview make; the preview gets a copy of its source. The browser checks pass in chromium, firefox and webkit.
- [x] Keep the 50-file and 5 MiB project limits in one place and use it in `Project.validate`, the `export.js` import check and its messages ^project-limits needs:js done:2026-12-31
  Repeated in project.js:14,23 and export.js:13; state how they relate to config.maxBytes for the envelope.
  Done 2026-12-31: MAX_FILES, MAX_BYTES and LIMITS in src/project.js, used by validate(), the import check and their messages; a test keeps config.maxBytes equal to MAX_BYTES.
- [x] Make the preview runtime's path resolver from `Project.resolve`'s own source instead of a hand-kept copy ^shared-resolve needs:js after:file-types done:2026-12-31
  Done 2026-12-31: each preview gets the source of Project.resolve itself; the hand-kept copy is gone.
- [ ] Split `app.js` state handling: one `canAutoRun()` rule, one URL writer, one begin-navigation step for the cancel sequence, `fingerprint()` reused, and a state object instead of loose flags ^app-state needs:js after:file-types
  'auto&&!aiHold' is repeated 5-6 times, the urlState.write call 3 times, the cancel sequence 4 times; shareURLs recomputes the fingerprint by hand. Keep the stale-load guards and their tests.
- [ ] Make `index.html` match the kit shell, so `app.js` stops removing and moving markup at startup ^shell-markup needs:js,html after:app-state
- [ ] Identify tools that would have flagged these issues, try them on the current code and recommend which to add, with thresholds ^arch-tools-survey needs:js
  Candidates: copy-paste detection (jscpd), ESLint rules (complexity, max-statements, max-depth, max-len, no-magic-numbers), module-boundary rules (dependency-cruiser), a repo check for repeated literals such as 'pages-online' and 5*1024*1024. Dev dependencies only: no runtime deps or production build step.
- [x] Choose which recommended tools and thresholds to adopt, and whether they belong in this app or fleet-wide in the kit ^arch-tools-decide needs:decide who:curt after:arch-tools-survey done:2026-12-31
  Owner 2026-12-31 (asked in session): use the rule already chosen elsewhere. After the survey, adopt ESLint and jscpd at pinned versions plus custom scripts, as development tools only; baseline what exists today and fail the build only on new findings. Ask again only if the survey shows this does not fit.
- [ ] Add the chosen tools to `npm run check`, with a committed baseline that fails only on new findings ^arch-tools-check needs:js after:arch-tools-decide,arch-tools-survey
  Each architecture task above removes its baseline entries when it lands; the goal is an empty baseline.
- [ ] Gate deployment and releases on the new checks in the test workflow ^arch-tools-ci needs:js after:arch-tools-check
  test.yml calls the kit's reusable workflow@v2; confirm it runs npm run check, else add a step here or ask @fk to add one there.

## Diagnostics

- [x] Fragment Kit releases "Report a problem" (its ^diag-kit) ^diag-ready who:fk #external done:2026-12-27
  Fragment Kit v0.12.0 is released (2026-12-23) with it
  Finished in Tools-for-pages-with-state-in-URL-fragments as ^diag-kit on 2026-12-23 (tasklines audit --fix)
- [x] "Report a problem": send a diagnostic log through SubEtha ^diagnostics needs:tests who:claude after:diag-ready done:2026-12-23
  Owner decisions 2026-12-22. An app sends a log only when the person agrees: they press "Report a problem", or accept the offer made after an error. They see exactly what will be sent first. Tokens, keys and message contents are always removed. Reports are encrypted on the sender's device; only the topic's owner, and agents the owner gives a read-only key, can read them. Everyone can report, signed in or not. An unpaid user can send 5 reports an hour and 20 a day from one device; a report sent in parts counts once.
  Take it from the pinned Fragment Kit release, set this app's topic in its configuration (none in a fork until its owner sets one), and record this app's own steps and errors. Leave out the page's source unless the person adds it. Test that reporting works signed out, that planted secrets are removed, and that nothing is sent without agreement. Disclose it where the app says what it sends.
  Claimed with --force: ^diag-ready is external and stays open here, but Fragment Kit v0.12.0 is released
  Fragment Kit v0.12.0: button, offer after errors, steps (opened a project, ran the project, downloaded), docs/problem-reports.md. The kit's contract tests run here signed out against a fake relay: planted text, key and link are absent, nothing is sent before Send, no button without a topic; tests/browser/all.cjs also checks the query link, file names and the preview's console. Chromium and phone size here; CI runs the rest. Off until the owner makes a topic (subetha reports init @you/pages-reports) and sets feedback.problemReports in fragment-kit.config.json.
  Now on Fragment Kit v0.12.1: an error is reported without its message when the document can't be read, and the report panel loads its QR code only when used
- [x] Say in the docs what has not been tried on real hardware: touch editing with Ace on phones ^untested-hardware who:claude needs:docs done:2026-12-31
  Owner 2026-12-31 (asked in session): close the small device checks and say in the docs what has not been tried on real hardware. A bug report reopens it.
  Done 2026-12-31: README.md, "Not tried on real hardware".
