# How to store, run, and share this archive

This preservation is **fully self-contained**. Nothing here depends on `matrix.stanslegacy.com` — if that site suffers catastrophic failure, everything below still works from your hard drive, a USB stick, a static host, or GitHub. Pick whichever path fits.

---

## 1. Cold storage (hard drive / USB / NAS)

Keep **`stanslegacy-vic-matrix-COMPLETE.zip`** somewhere safe (external drive, NAS, second location). That single file is the whole archive — calculators, the runnable mirror, the raw front-end capture, the formulas workbook, and all documentation. To use it, just unzip; no installation.

Good practice for a catastrophic-failure backup: keep **two copies in two places** (e.g. one local drive + one cloud drive or second USB). Re-verify it opens once a year.

---

## 2. Use it offline, right now, no server

**Fastest — the clean calculator suite:** unzip **`VIC-Matrix-Calculators-offline.zip`**, double-click **`index.html`**. It opens in any browser and computes 13 calculators (7 verified against the original server, 6 exact electrical-engineering). No internet, no install, no login.

**The original app, offline:** in the complete archive, the `offline-app/` folder is the real Stan Meyer front end. It needs to be *served* (not double-clicked) because browsers block local module scripts from `file://`. Easiest ways:
- Install [Node](https://nodejs.org), then in a terminal: `npx serve offline-app` → open the address it prints.
- Or use any static server (Python: `python -m http.server` inside the folder).
- Open pages from the landing page or by direct URL (`resonant-q.html`, `dual-switchover.html`, …). Every page loads and **computes** offline — the built-in shim answers the calculator API locally.

**The formulas:** open **`VIC_Matrix_Formulas.xlsx`**. Every calculator is a live-formula sheet — change the blue input cells and results recompute. Works in Excel, LibreOffice, Google Sheets, or Numbers.

---

## 3. Put it on the public web (a live URL you own)

You have two easy hosting routes; both give a public link and neither touches the old domain.

**Netlify (drag-and-drop, ~2 minutes, free):**
1. Make a free account at netlify.com.
2. Unzip **`VIC-Matrix-Netlify-deploy.zip`** — you get a folder with an `index.html`.
3. Go to Netlify → "Add new site" → "Deploy manually" → **drag the folder** onto the drop zone.
4. Netlify gives you a public URL instantly (e.g. `your-name.netlify.app`). You can rename it, or point your own domain at it.
Because the app carries its offline shim, the calculators work on the hosted site with no backend or database.

**GitHub Pages (from the repo you already have):**
1. On github.com/SecureSupplies/stanslegacy-vic-matrix-preservation → **Settings → Pages**.
2. Source: "Deploy from a branch" → branch `main`, folder `/ (root)`.
3. Wait ~1 minute; GitHub gives you `https://securesupplies.github.io/stanslegacy-vic-matrix-preservation/`.
4. The app lives under `/offline-app/` on that URL. (Tip: to make it the site's front page, set the Pages folder to `/offline-app` instead — or copy `offline-app/` to a `docs/` folder and publish that.)

---

## 4. Share it with other people

- **Send the file:** email or share **`VIC-Matrix-Calculators-offline.zip`** — the recipient double-clicks `index.html` and it just works. Nothing to install.
- **Share a link:** send them your Netlify or GitHub Pages URL from section 3.
- **Share the source:** point them at the public GitHub repo — anyone can clone or download the whole archive.
- **Hand off the master:** give someone `stanslegacy-vic-matrix-COMPLETE.zip` for their own cold storage. This is how the preservation survives independently of you.

---

## 5. With GitHub vs. without GitHub

| You want to… | With GitHub | Without GitHub |
|---|---|---|
| Keep a backup | The public repo is one copy | The COMPLETE zip on your drive is another |
| Run it offline | Clone/download, then `npx serve offline-app` | Unzip the COMPLETE (or Calculators) zip and open |
| Host it publicly | GitHub Pages (section 3) | Netlify drag-drop (section 3) |
| Share with someone | Send the repo link | Send them a zip |
| Edit / update | Commit & push | Edit files locally, re-zip |

**None of these need the original `matrix.stanslegacy.com` to exist.** The repo, the zips, the Netlify site, and the Excel are each a complete, independent copy.

---

## What's in each download

- **`stanslegacy-vic-matrix-COMPLETE.zip`** — everything (cold-storage master).
- **`VIC-Matrix-Calculators-offline.zip`** — the turnkey calculator suite; double-click `index.html`.
- **`VIC-Matrix-Netlify-deploy.zip`** — the runnable offline mirror, ready to drag onto Netlify.
- **`VIC_Matrix_Formulas.xlsx`** — every calculator as a live-formula spreadsheet.

Preserved with care for the Stan Meyer research community.
