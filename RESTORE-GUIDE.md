# Restore & Rebuild Guide

This archive preserves the VIC Matrix suite at three levels of fidelity. Pick the one you need.

## Level 1 — Use the offline calculators right now
Open `offline-calculators/index.html` in any browser. No server, no internet. The verified calculators compute live; every simulator shows its documented equations. Deploy the folder to Netlify/GitHub Pages for a hosted copy.

## Level 1.5 — Run the *original* app offline (calculators included)
Serve `offline-app/` with any static file server (`npx serve offline-app`, Netlify, GitHub Pages). The captured Inertia/Vue SPA boots from the local copy of all 91 chunks, and `vic-offline-shim.js` (auto-loaded on every page) intercepts the `/api/*/calculate` calls and returns results from the **verified** formulas — so all eight server-side calculators compute with **no backend**. The client-side simulators (EDL, VIC Transformer, 8XA, VIC5 PLL, VIC Simulator, Signal Generator) already run from their chunks. Net result: the real front end, computing everything, fully offline. (Client-side page-to-page Inertia navigation still expects a server; open pages by their direct URL, e.g. `/resonant-q.html`.)

## Level 2 — Restore the exact front end
`frontend-raw-backup/` contains the real application's pages and compiled assets.
- `pages/*.html` — the 24 server-rendered pages (each carries its Inertia `data-page` payload).
- `build/assets/*` — all 91 Vite chunks (Vue components, vendor bundles, CSS) — complete.

Because the app is a Vite/Inertia SPA, these files expect to be served at a web root with the `/build/assets/` path intact and (for navigation and the server-side calculators) a Laravel backend answering the Inertia + `/api/*` routes. The **client-side simulators** (EDL, VIC Transformer, 8XA, VIC5 PLL, VIC Simulator, Signal Generator) contain their full math in these chunks and will compute without the backend once the SPA boots.

All 91 chunks are present (the 9 Breeze `*.vue_vue_type_*` auth/profile + chart helpers were recovered from the live Vite manifest), so the compiled front end is complete.

## Level 3 — Redeploy the whole application (server + client)
The calculators that POST to `/api/*/calculate*` need the original Laravel backend (the math is server-side PHP, not in this archive). To fully restore:
1. Recover the Laravel repository (source of `matrix.stanslegacy.com`).
2. `composer install && npm install && npm run build` — regenerates the exact chunks in this backup.
3. Restore the database (component/core/water-profile tables) and `.env`.
4. The `api-vectors/` samples let you regression-test that a rebuilt backend reproduces the original numbers.

## How each calculator was preserved

| Calculator | Compute | Preservation |
|---|---|---|
| Resonant Q, Step Charging, Dielectric Breakdown, Multi-Cell Array, Resonant Action, Steam Resonator, Dual Switchover | server | Reimplemented + **verified** vs live API (`api-vectors/server-calculators-verified.json`) |
| Impedance Matching, LC, Inductor, Capacitor, Choke, Wire Gauge | mixed | Reimplemented exactly (standard EE + formulas/tables copied from chunks) |
| EDL, VIC Transformer, 8XA, VIC5 PLL, VIC Simulator, Signal Generator | client | Full engine preserved verbatim in `frontend-raw-backup` chunks |

## Capture provenance
Captured 2026 from an authenticated session via browser automation (the container had no direct network route to the domain). Pages and assets pulled same-origin; server calculators probed through the live API with a CSRF token. Nothing was modified on the live site.
