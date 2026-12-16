# Pages Online: work

The work list for this repository, in [Tasklines](https://github.com/curtcox/todo/blob/v0.1.0/docs/formats/tasklines.md):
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

- [ ] Check touch editing with Ace on phones in WebKit; if it tests poorly, fall back to a plain `<textarea>` on phones, keeping tabs and undo ^ace-phones needs:review who:curt

## Ecosystem principles

One task per declared deviation's plan (AGENTS.md, "Deviations"). When a task is done, remove
its deviation from AGENTS.md in the same commit.

- [ ] Remove `legacyWriter`, so new links carry the document in the `#v1.` fragment ^legacy-writer
  §5.1, §5.2. It writes `?compressed=` or `?doc=` today; the fleet's 0.8.1 readers accept `#v1.` (docs/contracts.md "legacyWriter").
- [ ] Build `domain-migration.js`'s origin map from config, move it into the kit, or retire it when the migration window ends ^domain-migration needs:js
  §3.2.1, §12.1.1. The same fleet-wide map is copied in several apps.
  Owner 2026-12-16 (asked in session): retire it now. Show a notice first, since unmoved drafts must then be exported by hand; then delete the module and its deviation. Same in every app with a copy
