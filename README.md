# BrushBytes Games website

Static site served by GitHub Pages at www.brushbytesgames.com. No build step.

## Add or edit a game

1. Add an entry to `games.json`. Only list the platforms the game is on:
   - `web: true` means the game is playable on its own page, `/games/<id>/`.
   - `googlePlay`, `appStore`, `steam`, `youtube` take store URLs.
   - `cover` is an optional image path (square works best); without it `color` is shown.
   - `page: true` shows a "Game page" link in the modal.
2. For a game page, copy `games/sample-game/` to `games/<id>/` and edit its
   `data-game-id`, title, description and player. Store buttons are filled in from `games.json`.

Platforms (labels, icons, hover colours, button priority) are defined in `PLATFORMS` in `assets/js/site.js`.

## Brand

`assets/brand/` holds the logo as outlined SVG: wordmark (light, dark, mono),
wordmark with GAMES, and the Bb icon. `favicon.svg` is the Bb icon on blue.
