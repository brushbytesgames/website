#!/usr/bin/env python3
"""Add or update a game on the BrushBytes website from a zip file.

What it does:
  1. Unpacks the zip into games/<id>/play/ (if it holds a web build, i.e. an index.html).
  2. Copies a cover image to games/<id>/ (from --cover, or cover.png/jpg/webp in the zip).
  3. Writes games/<id>/index.html from scripts/game-page.template.html.
  4. Adds or updates the game's entry in games.json.

Examples:
  python3 scripts/add_game.py ~/Downloads/space-cats.zip --title "Space Cats" \
      --description "Herd cats across the galaxy." \
      --google-play "https://play.google.com/store/apps/details?id=com.brushbytes.spacecats"

  # Store-only game (no web build in the zip, or skip it):
  python3 scripts/add_game.py cats.zip --title "Space Cats" --no-web --steam "https://store.steampowered.com/app/123"

Uses only the Python standard library (Python 3.8+).
"""
import argparse
import html
import json
import random
import re
import shutil
import stat
import sys
import tempfile
import zipfile
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parent.parent
GAMES_DIR = ROOT / "games"
GAMES_JSON = ROOT / "games.json"
TEMPLATE = ROOT / "scripts" / "game-page.template.html"

MAX_UNPACKED_BYTES = 1024 * 1024 * 1024  # 1 GiB; GitHub Pages sites should stay well under this.
COVER_NAMES = ("cover.png", "cover.jpg", "cover.jpeg", "cover.webp")
COLORS = ["#F4B183", "#A9B8F5", "#9FDCC0", "#F2A7C3", "#F5DB8A", "#C9B8F0", "#9ED4E8"]
# games.json "links" key -> command-line flag
STORE_FLAGS = {"googlePlay": "google_play", "appStore": "app_store", "steam": "steam", "youtube": "youtube"}


def fail(msg):
    sys.exit(f"Error: {msg}")


def slugify(text):
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug or "game"


def ask(prompt, default=""):
    if not sys.stdin.isatty():
        return default
    suffix = f" [{default}]" if default else ""
    answer = input(f"{prompt}{suffix}: ").strip()
    return answer or default


def safe_members(zf):
    """Yield (info, relative path) for regular files; refuse anything that could escape the target folder."""
    total = 0
    for info in zf.infolist():
        name = info.filename.replace("\\", "/")
        if name.endswith("/"):
            continue
        p = PurePosixPath(name)
        if p.is_absolute() or ".." in p.parts or re.match(r"^[A-Za-z]:", name):
            fail(f"unsafe path in zip: {info.filename}")
        mode = info.external_attr >> 16
        if stat.S_ISLNK(mode):
            fail(f"zip contains a symlink, refusing: {info.filename}")
        if p.parts[0] in ("__MACOSX",) or p.name in (".DS_Store", "Thumbs.db"):
            continue
        total += info.file_size
        if total > MAX_UNPACKED_BYTES:
            fail("zip unpacks to more than 1 GiB")
        yield info, p


def find_build_root(paths):
    """Return the folder (as a tuple of parts) that holds index.html, preferring the shallowest one."""
    candidates = [p.parent.parts for p in paths if p.name.lower() == "index.html"]
    if not candidates:
        return None
    return min(candidates, key=len)


def extract(zip_path, dest, root_parts, skip=None):
    with zipfile.ZipFile(zip_path) as zf:
        for info, p in safe_members(zf):
            if p.parts[: len(root_parts)] != root_parts or p == skip:
                continue
            rel = PurePosixPath(*p.parts[len(root_parts):])
            target = dest.joinpath(*rel.parts)
            target.parent.mkdir(parents=True, exist_ok=True)
            with zf.open(info) as src, open(target, "wb") as out:
                shutil.copyfileobj(src, out)


def build_warnings(play_dir):
    notes = []
    files = [p for p in play_dir.rglob("*") if p.is_file()]
    if any(p.suffix in (".br", ".unityweb") for p in files):
        notes.append("Brotli-compressed files (.br/.unityweb) found. GitHub Pages cannot serve these "
                     "correctly: rebuild with Compression Format = Disabled or Gzip + Decompression Fallback.")
    big = [p for p in files if p.stat().st_size > 100 * 1024 * 1024]
    for p in big:
        notes.append(f"{p.relative_to(ROOT)} is over 100 MB: GitHub rejects files this large.")
    if any(p.suffix == ".pck" for p in files):
        notes.append("Godot build detected. GitHub Pages cannot send the headers Godot's threaded export needs: "
                     "export with Thread Support turned off.")
    return notes


def render_page(game_id, title, description, has_web, portrait=False):
    tpl = TEMPLATE.read_text(encoding="utf-8")
    if has_web:
        cls = "player portrait" if portrait else "player"
        player = (f'<div class="{cls}"><iframe src="play/index.html" title="{html.escape(title)}" '
                  'allow="fullscreen; autoplay; gamepad" allowfullscreen loading="lazy"></iframe></div>')
    else:
        player = "<!-- No web build. Add one with: python3 scripts/add_game.py <zip> --id " + game_id + " -->"
    return (tpl.replace("{{ID}}", html.escape(game_id))
               .replace("{{TITLE}}", html.escape(title))
               .replace("{{DESCRIPTION}}", html.escape(description))
               .replace("{{PLAYER}}", player))


def main():
    ap = argparse.ArgumentParser(description="Add or update a game from a zip file.")
    ap.add_argument("zip", type=Path, help="the game zip (web build, cover, or both)")
    ap.add_argument("--id", help="URL id, e.g. space-cats -> /games/space-cats/ (default: from the zip name)")
    ap.add_argument("--title", help="game name shown on the site")
    ap.add_argument("--description", help="one or two sentences")
    ap.add_argument("--cover", type=Path, help="cover image file (square works best)")
    ap.add_argument("--color", help="fallback card colour, e.g. #F4B183")
    ap.add_argument("--google-play", dest="google_play", help="Google Play URL")
    ap.add_argument("--app-store", dest="app_store", help="App Store URL")
    ap.add_argument("--steam", help="Steam URL")
    ap.add_argument("--youtube", help="YouTube Playables URL")
    ap.add_argument("--portrait", action="store_true", help="the web build is portrait (phone-shaped player)")
    ap.add_argument("--no-web", action="store_true", help="do not install a web build even if the zip has one")
    ap.add_argument("--force", action="store_true", help="replace an existing web build")
    ap.add_argument("--dry-run", action="store_true", help="show what would happen, change nothing")
    args = ap.parse_args()

    if not args.zip.is_file():
        fail(f"zip not found: {args.zip}")
    if not zipfile.is_zipfile(args.zip):
        fail(f"not a zip file: {args.zip}")

    data = json.loads(GAMES_JSON.read_text(encoding="utf-8"))
    games = data.setdefault("games", [])

    game_id = slugify(args.id or args.zip.stem)
    existing = next((g for g in games if g.get("id") == game_id), None)

    title = args.title or (existing or {}).get("title") or ask("Title", args.zip.stem.replace("-", " ").replace("_", " ").title())
    description = args.description or (existing or {}).get("description") or ask("Short description", "")

    with zipfile.ZipFile(args.zip) as zf:
        paths = [p for _, p in safe_members(zf)]
    build_root = None if args.no_web else find_build_root(paths)
    has_web = build_root is not None
    zip_cover = next((p for p in paths if len(p.parts) == 1 and p.name.lower() in COVER_NAMES), None)

    game_dir = GAMES_DIR / game_id
    play_dir = game_dir / "play"

    print(f"Game:  {title}  ->  /games/{game_id}/" + ("  (updating existing entry)" if existing else "  (new)"))
    print(f"Web build: {'yes, from ' + ('/'.join(build_root) or 'zip root') if has_web else 'no'}")

    if has_web and play_dir.exists() and not args.force:
        fail(f"{play_dir.relative_to(ROOT)} already exists. Use --force to replace it.")
    if args.dry_run:
        print("Dry run: nothing changed.")
        return

    game_dir.mkdir(parents=True, exist_ok=True)

    # 1. Web build
    if has_web:
        with tempfile.TemporaryDirectory(dir=game_dir) as tmp:
            tmp_play = Path(tmp) / "play"
            extract(args.zip, tmp_play, tuple(build_root), skip=zip_cover)  # the cover is copied next to the page instead
            if play_dir.exists():
                shutil.rmtree(play_dir)
            shutil.move(str(tmp_play), str(play_dir))

    # 2. Cover
    cover_url = (existing or {}).get("cover", "")
    if args.cover:
        if not args.cover.is_file():
            fail(f"cover not found: {args.cover}")
        dest = game_dir / ("cover" + args.cover.suffix.lower())
        shutil.copyfile(args.cover, dest)
        cover_url = f"/games/{game_id}/{dest.name}"
    elif zip_cover:
        dest = game_dir / ("cover" + zip_cover.suffix.lower())
        with zipfile.ZipFile(args.zip) as zf, zf.open(str(zip_cover)) as src, open(dest, "wb") as out:
            shutil.copyfileobj(src, out)
        cover_url = f"/games/{game_id}/{dest.name}"

    # 3. Game page (keep a hand-edited page unless it was generated by this script)
    page = game_dir / "index.html"
    if not page.exists() or "Generated by scripts/add_game.py" in page.read_text(encoding="utf-8"):
        page.write_text(render_page(game_id, title, description, has_web or (existing or {}).get("links", {}).get("web") is True, args.portrait), encoding="utf-8")
    else:
        print(f"Kept hand-made page: {page.relative_to(ROOT)}")

    # 4. games.json
    entry = existing if existing is not None else {"id": game_id}
    links = dict(entry.get("links", {}))
    if has_web:
        links["web"] = True
    for key, flag in STORE_FLAGS.items():
        value = getattr(args, flag)
        if value:
            links[key] = value
    entry.update({
        "title": title,
        "description": description,
        "cover": cover_url,
        "color": args.color or entry.get("color") or random.choice(COLORS),
        "page": True,
        "links": links,
    })
    if existing is None:
        games.insert(0, entry)  # newest first
    GAMES_JSON.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    print("Done:")
    print(f"  games/{game_id}/index.html")
    if has_web:
        print(f"  games/{game_id}/play/  ({sum(1 for p in play_dir.rglob('*') if p.is_file())} files)")
    if cover_url:
        print(f"  cover: {cover_url}")
    print("  games.json updated")
    for note in build_warnings(play_dir) if has_web else []:
        print(f"Warning: {note}")
    print(f"\nPreview: python3 -m http.server 8000  ->  http://localhost:8000/games/{game_id}/")


if __name__ == "__main__":
    main()
