# black-friday-deal-finder-01

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Sid4436/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Sid4436/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

**Tagwise** is a Black Friday 2026 deal finder: 92 real deals across 12 US stores, each with its sale price,
usual price, discount, the time and source where the price was read (Nov 27 2026), a link to the product at
that store, and a verdict on whether it is really a deal — *New low*, *Strong*, *Routine* or *Inflated "was"* —
with the evidence behind it. Search, category, store, discount and verdict filters live in the address, so every
view can be bookmarked. Deals sold by several stores get a side-by-side price table.

- `app/` — the static site (no build step, works offline): `data/deals.js`, `data/sources.js`, `js/` modules, one stylesheet.
- `main.ts` — copies `app/` and `screenshots/` to the output folder and writes `dossier.json`.
- `serve.ts` — local preview server; `shoot.sh` — retakes the screenshots with headless Chromium.

Prices change quickly during the sale; confirm at checkout.

## Run it

```sh
node serve.ts            # open http://localhost:8080
MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=bzy4wq1r&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
