# BrushBytes Games website

Static site served by GitHub Pages at www.brushbytesgames.com. No build step.

## Add a game from a zip (recommended)

```bash
python3 scripts/add_game.py path/to/game.zip --title "Space Cats" --description "Herd cats across the galaxy." \
  --google-play "https://play.google.com/store/apps/details?id=..." --steam "https://store.steampowered.com/app/..."
```

- If the zip contains an `index.html` (web build), it is unpacked to `games/<id>/play/` and shown on the game page.
- A `cover.png` / `cover.jpg` / `cover.webp` at the zip root (or `--cover file`) becomes the card image.
- The id comes from the zip name (`space-cats.zip` -> `/games/space-cats/`); override with `--id`.
- Running it again for the same id updates the entry; use `--force` to replace the web build.
- Store-only flags: `--google-play`, `--app-store`, `--steam`, `--youtube`. `--no-web` skips the build. `--dry-run` changes nothing.

## Add or edit a game by hand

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
