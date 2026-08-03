# Stan's Legacy — VIC Matrix Calculator: Offline Preservation Archive

A complete offline preservation of the **Stan Meyer VIC Matrix Research Suite** (`matrix.stanslegacy.com`) — the world's first comprehensive Voltage Intensifier Circuit simulator and Water Fuel Cell calculator suite. Captured 2026 as a catastrophic-failure backup so the tools, formulas, and interface survive even if the live site goes down.

## What's in here

| Folder | What it is |
|---|---|
| **`offline-calculators/`** | A clean, dependency-free calculator suite that **runs entirely offline** in any browser (open `index.html`). Ten calculators compute live — four (Resonant Q, Step Charging, Dielectric Breakdown, Multi-Cell Array) **verified against the live server API**, six (Impedance Matching, LC, Inductor, Capacitor, Choke, Wire Gauge) exact standard-EE; every remaining simulator is documented with its equations. Netlify-ready. |
| **`frontend-raw-backup/`** | A **byte-for-byte capture of the live application's entire front end** — all 24 pages + 82 of 91 JavaScript/CSS chunks. This is the true catastrophic backup: about half the simulators (EDL, VIC Transformer, 8XA, VIC5 PLL, VIC Simulator, Signal Generator) compute *client-side*, so their full numeric engines are preserved here exactly. Page HTML here retains the original **absolute** asset links (`https://matrix.stanslegacy.com/build/assets/…`) — it is the raw forensic capture. |
| **`offline-app/`** | The **deployable offline mirror** — the same 24 pages with asset links rewritten to **root-relative** (`/build/assets/…`) plus its own copy of the 82 chunks, so the real SPA boots and runs when the folder is served locally or on Netlify/GitHub Pages (no live domain needed). Use this to actually *run* the original front end offline; use `frontend-raw-backup/` for the untouched capture. |
| **`formulas/`** | `FORMULAS.md` — every calculator's equations extracted from the app. `VIC_Matrix_Formulas.xlsx` — a workbook with the verified formulas as **live Excel cells** (change inputs, results recompute). |
| **`api-vectors/`** | Verified input→output samples captured from the live server API (ground-truth reference for the server-side calculators). |
| **`RESTORE-GUIDE.md`** | How to redeploy the full application, and how each calculator was preserved. |

## The 20 calculators

**Simulators (13):** VIC Simulator, Resonant Q, VIC5 PLL, EDL Simulator, VIC Transformer, 8XA Choke-Only, Step Charging, Resonant Action, Impedance Matching, Multi-Cell Array, Dielectric Breakdown, Steam Resonator, Dual Switchover.
**Component tools (6):** Inductors, Cores, Capacitors, Transformers, Choke Designs, Water Profiles.
**Plus:** Signal Generator, Circuits, Notes, Forum Archive.

## How the app actually works (important for preservation)

- It is a **Laravel + Inertia + Vue** single-page app built with Vite.
- **~12 calculators compute client-side** — their math lives in the Vue component chunks in `frontend-raw-backup/build/assets/`. These are preserved *exactly*.
- **~8 calculators compute server-side** via `POST /api/<name>/calculate*` (Laravel backend). The server code is not publicly downloadable, so these are preserved via (a) the documented Theory-tab formulas and (b) verified input→output vectors from the live API. **Four of them — Resonant Q, Step Charging, Dielectric Breakdown, and Multi-Cell Array — have been reimplemented and verified to match the live server output exactly** (see `api-vectors/server-calculators-verified.json`); the remaining server simulators are documented from their Theory tabs and rebuildable bit-exact from the Laravel backend.

## Quick start

Open **`offline-calculators/index.html`** in any browser — no server, no internet. Or deploy the `offline-calculators/` folder to Netlify / GitHub Pages for a hosted offline mirror.

## Fidelity notes (honest)

- **Verified vs live server:** Resonant Q, Step Charging, Dielectric Breakdown, Multi-Cell Array — reimplemented and confirmed to reproduce the live server API output exactly for reference vectors.
- **Exact (standard EE):** Impedance Matching, LC Resonance, Inductor (AL), Capacitor (coaxial), Choke Design, Wire Gauge — plus all client-side simulator engines preserved verbatim in the raw backup.
- **Documented model:** the remaining server-side simulators' full numeric engines run on the backend; their equations are reproduced from the app's own Theory tabs and verified vectors. Rebuilding them bit-exact requires the Laravel backend (see RESTORE-GUIDE).
- **Missing:** 9 of 91 shared helper chunks (Laravel Breeze auth/profile components + 2 chart helpers) were not captured due to a download limit during capture; they are standard, non-unique, and re-fetchable.

*Preserved with care for the Stan Meyer research community.*
