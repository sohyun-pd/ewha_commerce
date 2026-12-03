# Repository Guidelines

## Current source

The application lives in `prototype/app/`; start it from the repository root with `npm start` at `http://127.0.0.1:4174`. `main` is the development baseline. Do not restore archived screens or copy an older checkout over the current application.

Read `README.md`, `PROJECT-INDEX.md`, `PRODUCT-STATUS.md`, `06_IA_PRD/PRD.md` and `docs/DEVELOPMENT.md` before changing behavior. Public documentation is organized in the ten numbered project folders.

## Implementation

`app.js` owns screens, routing and interaction state. `app.css` owns visual styles and motion. `wardrobe-engine.js` owns catalog and outfit rules. `onboarding-looks.js` owns the look-widget content. Keep images and fonts local under `prototype/app/assets/` when already supplied.

Keep the OOTD details card fixed while only its photo follows a horizontal swipe. Preserve selected garments when generating alternatives. Keep the mascot, onboarding outfit registration, completion dialog and diary flow working. Respect reduced-motion preferences. Bump the relevant query version in `index.html` after changing JavaScript or CSS.

## Verification

Run `npm run check`. For gesture or registration changes, run `npm run verify:onboarding` and `npm run verify:app` against the running server after installing the development dependencies. Use isolated browser contexts; preserve real user localStorage. Visually inspect affected screens and recording transitions. Capture outputs belong in ignored `demo/exports/`.

## Research and scope

Preserve participant counts, question denominators and source provenance. Keep direct quotations separate from summaries, goals separate from measurements, and technical checks separate from user studies. Do not invent research responses or describe demonstration data as live integrations. Keep current requirements and validation documents aligned with changes.

## Repository hygiene

Commit application source, required assets, reproducible tools and public project documents. Keep personal working notes, raw recordings, temporary exports, credentials and historical copies out of the current tracked tree. Preserve Git history and avoid force pushes.
