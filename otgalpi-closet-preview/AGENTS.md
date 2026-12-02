# Repository Guidelines

## Project Structure & Module Organization

This folder is the active 옷갈피 app and showcase workspace. `prototype/app/app.js` contains the application UI, state and interactions; `app.css` contains its visual styles, and `wardrobe-engine.js` manages catalog, closet and outfits. `prototype/serve.cjs` serves `prototype/app`. The neighboring `otgalpi` folder is an older working tree: do not overwrite it or assume it is the active app.

## Development & Recording

Use Node.js. Start the app on the recorder's expected port with `npm run start --` after setting `OTGALPI_PORT=4174`; the server defaults to 4173. Install recording dependencies with `npm install` and `npx playwright install chromium`. Record with `npm run demo:home`, `npm run demo:mood` or `npm run demo:onboarding`. Recorders seed an isolated browser context; preserve actual user localStorage and app behavior. Timings and scenarios live under `demo/timelines` and `demo/scenarios`; output and extracted verification frames are in `demo/exports`.

The preferred home and mood recordings use a 430×794 CSS viewport without CSS zoom, capture actual Playwright video at 25 fps in the original environment, and upscale to 860×1588. Verify the actual frame rate on another machine; never claim 60 fps for upscaled or interpolated footage. Assertions must fail recordings when the intended navigation, swipe or state change does not occur. Inspect key frames before delivery.

## Product & Design Context

The user prefers minimal, bright editorial layouts, restrained text and natural, confident motion. Respect existing app design and the actual mobile layout. The OOTD details card stays fixed while the photo follows a horizontal swipe; the home mood sheet and world move together. Product details should show useful personal-color, body/fit and wardrobe information, and a visible price. `prototype/app/assets/ChosunGu.ttf` is the user-provided 조선굴림체; prominent product headings use it locally, without relying on a CDN.

Unresolved: some OOTD photos do not correspond to listed garments; current wardrobe pairing photos have been criticized as too generic. Inspect available assets and preserve truthful item associations. If an asset folder or specific intent cannot be inferred, ask rather than inventing it. Onboarding is a demo flow and uses an isolated gallery fixture. Do not push or publish unless requested.

## Current Handoff

Recent work restored `이 옷으로 코디하기` in the product detail via `popMix`; the user wants to see this action in a video, but cancelled that recording to switch accounts. Continue from there. `demo/exports/mood-detail.mp4` shows mood exploration, photo-only OOTD swipe, product details and prices. `demo/exports/closet-folder.mp4` shows a long press on an item in another person's closet and saving it to a folder. The product-price comparison for non-real catalog items is generated demo data, not verified live prices. The user wants attractive clothing photos from existing folders; the latest detail shows owned knit and shoulder bag, but visual preference may need further iteration. Avoid claiming the full video request is complete until the actual mix transition is captured and checked.
