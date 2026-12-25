# What you paid for

A satirical UK tax calculator. Put in your pay and it works out how much tax you pay, then shows you which bit of silly government spending it covered.

- `public/index.html`: the whole site, in one file. The spending items are one per line in the list called `D`, each with its cost, payer and source. The drawings are in `ART`.
- `public/_worker.js`: serves the page and counts "Vote worst" votes. It stores one number per item and nothing about who voted.
- `public/preview.png`: the picture shown when the link is shared.
- `migrations/`: the one table the votes live in.

To add an item, add a line to `D`, a drawing to `ART`, and its key to `KEYS` in `_worker.js`.

## Run it on your computer

    npx wrangler d1 migrations apply what-you-paid-for --local
    npx wrangler pages dev

## Put changes live

    npx wrangler pages deploy
