# DealSleuth — Real Black Friday deals, checked today

[![black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/PFAN17/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/PFAN17/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

A static deal-finder site of 30 real Black Friday and Cyber Monday deals, each
found and checked on 28 November 2026. Every deal shows its product, store, store
link, sale price, usual price, discount, the time its price was checked, and the
source that showed it — plus an honest verdict: **NEW LOW**, **STRONG DEAL**, or
**ROUTINE**.

Search and filter by category, store and discount; sort by biggest discount,
biggest saving, lowest price, or new lows first. Works on desktop and phone,
fully offline (no network requests; the deals live in `app/data.js`).

## How we check

Each price was read at the store or in a deals source that names the store on
28 November 2026. A deal is a **new low** when the sources have never seen it
cheaper, **strong** when the cut is big and near the lowest seen, and **routine**
when the cut is real but small. If a price could not be verified, the deal is
not listed.

## Run it

```sh
node serve.ts   # serves app/ at http://localhost:8080
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes
`dossier.json` with the kit's `vendor/makefun-frontend.ts`.
