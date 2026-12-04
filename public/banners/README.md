# Banner artwork

Drop finished artwork in this folder, then point to it in `src/data/banners.js`.
Nothing else needs changing — no component, no CSS.

## Files and sizes

| File | Size | Where it shows |
|---|---|---|
| `weekend-offer.jpg`   | 1080 × 1560 | Homepage rail, card 1 |
| `shop-by-carton.jpg`  | 1080 × 1560 | Homepage rail, card 2 |
| `cleany-genie.jpg`    | 1080 × 1560 | Homepage rail, card 3 |
| `trade-accounts.jpg`  | 1080 × 1560 | Homepage rail, card 4 |
| `hero-reset.jpg`      | 1080 × 1440 | Full-width hero, mobile (variant B) |
| `hero-reset-wide.jpg` | 2400 × 1200 | Full-width hero, desktop (variant B) |

The files sitting here now are marked placeholders showing the exact size and
the safe area. Overwrite them with the real artwork, keeping the same names,
and the site picks them up with no code change.

## Safe area

**Keep the bottom 45% clear.** The kicker, headline, body copy and the button
sit there. The top-left corner holds the kicker pill, so leave that clear too.
A product shot reads best in the upper two thirds, slightly right of centre.

The placeholder files draw this line for you.

## Turning a banner on

In `src/data/banners.js`:

```js
{
  id: 'weekend-offer',
  image: '/banners/weekend-offer.jpg',   // was null
  textOn: 'ink',     // 'ink' for light artwork, 'white' for dark artwork
  focal: '50% 35%',  // nudges the crop without re-exporting
  overlay: 0.3,      // readability wash, 0 to 1. Use 0 for flat artwork.
}
```

Set `image` back to `null` and that banner falls back to the original gradient
with product cut-outs, so a slot is never broken while artwork is in progress.

Prepared by McCollins Media.
