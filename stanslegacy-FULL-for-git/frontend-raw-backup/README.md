# Raw front-end backup

Byte-for-byte capture of matrix.stanslegacy.com's front end.
- `pages/` — 24 server-rendered pages (each with its Inertia data-page payload)
- `build/assets/` — 82 of 91 compiled Vite chunks (Vue components + vendors + CSS)

The client-side simulator engines (EDL, VIC Transformer, 8XA, VIC5 PLL, VIC Simulator, Signal Generator) are fully contained in these chunks. See ../RESTORE-GUIDE.md.
