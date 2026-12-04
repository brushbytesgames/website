# BrushBytes Games website

Static site served by GitHub Pages at www.brushbytesgames.com. No build step.

## Games

The site has no scripts. Game releases are published by the release workflow of each game repo
(for example `brushbytesgames/game-project-1`): it copies the files below and updates `games.json`.

```
games.json                  list of games shown in the library
games/<id>/index.html       copy of assets/game-page.html (shared game page)
games/<id>/play/index.html  the web build (single HTML file), shown in the player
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
  "page": true,
  "portrait": true,
  "links": { "web": true, "googlePlay": "https://play.google.com/store/apps/details?id=..." }
}
```

- `web: true`: playable on `/games/<id>/` (needs `play/index.html`). The PLAY button opens it full screen.
- `googlePlay`, `appStore`, `steam`, `youtube`: store URLs.
- `cover` is optional; without it `color` is shown.
- `page: true` shows a "Game page" link in the modal. `portrait: true` uses a phone-shaped player.

### Add a store-only game by hand

Add an entry to `games.json` with store links only. For a game page, also copy
`assets/game-page.html` to `games/<id>/index.html`; title, text and buttons come from `games.json`.

## Brand

`assets/brand/` holds the logo as outlined SVG: wordmark (light, dark, mono),
wordmark with GAMES, and the Bb icon. `favicon.svg` is the Bb icon on blue.
