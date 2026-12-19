---
name: update-visual-snapshots
description: Use when a UI change makes the visual regression tests in tests/visual differ and the baselines may need updating, or when adding a new screenshot test.
---

# Update visual snapshots

Baselines live in `tests/visual/visual.spec.ts-snapshots/`, one file per name, browser project and platform
(`dashboard-empty-chromium-linux.png`, ...).

- `*-linux.png` belong to CI. Every CI run regenerates them on Ubuntu and pushes `ci: update Linux visual snapshots [skip ci]`.
  Never run `--update-snapshots` (or `npm run snapshots:update`) locally, and never commit or hand-edit `*-linux.png`:
  a local Linux run (Fedora included) writes the same file names with different fonts.

Steps:
1. Run `npx playwright test tests/visual/ --project=chromium` and open the diff (`npm run test:report`). Local renders differ
   from the CI baselines in fonts and anti-aliasing, so judge only whether the intended UI change shows up and nothing else
   broke (a layout bug, a missing book, a `data-testid` that moved). For a render close to CI, run the same command inside the
   `mcr.microsoft.com/playwright` Docker image whose tag matches the `@playwright/test` version in `package-lock.json`.
2. Run `git status`: no snapshot file may have changed. If one did, restore it with `git restore tests/visual/visual.spec.ts-snapshots/`.
3. Commit and push the UI or test change only. CI regenerates the Linux baselines and then runs the visual comparison.

New screenshot test: use `visualPage` (fixed user per browser, serial mode), wait for the content (`waitForSelector` on a
`data-testid`, `networkidle`), and call `toHaveScreenshot('<name>.png', ...)` with the options already used in
`tests/visual/visual.spec.ts`. Keep data deterministic: fixed titles and authors, no timestamps on screen. Its first
baseline is created by CI; a local run fails with a missing snapshot, which is expected.
