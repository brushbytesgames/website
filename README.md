# BrushBytes Games website

Static site served by GitHub Pages at www.brushbytesgames.com. No build step.

## Games

The site has no scripts. Game releases are published by the release workflow of each game repo
(for example `brushbytesgames/game-project-1`): it copies the files below and updates `games.json`.

```
games.json                  list of games shown in the library
games/<id>/index.html       the web build (single HTML file); /games/<id>/ is the game alone
games/<id>/cover.png        card image
```

`games.json` entry; list only the platforms the game is on:

```json
{
  "id": "grumpys-station",
  "title": "Grumpy's Station",
  "description": "One line about the game.",
  "cover": "/games/grumpys-station/cover.png",
  "color": "#1F3FD1",
  "links": { "web": true, "googlePlay": "https://play.google.com/store/apps/details?id=..." }
}
```

- `web: true`: the game is at `games/<id>/index.html`. "Play now" in the game's window opens it full screen.
- `googlePlay`, `appStore`, `steam`, `youtube`: store URLs.
- `cover` is optional; without it `color` is shown.
- `screenshots`: optional list of images (portrait, 540 × 960) shown in a sideways strip in the game's window.

A store-only game needs only its `games.json` entry.

## Brand

`assets/brand/` holds the logo as outlined SVG: wordmark (light, dark, mono),
wordmark with GAMES, and the Bb icon. `favicon.svg` is the Bb icon on blue.
`og-image.png` (1200 × 630) is the link preview image (Open Graph tags in `index.html`).

## Cache

GitHub Pages lets browsers keep files for 10 minutes. `index.html` loads `site.css` and `site.js` with a
version (`?v=20261205-3`): change it (today's date, with `-2`, `-3` ... for more changes that day) in both places whenever either file changes, so visitors
get the new file at once.
