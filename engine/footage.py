"""Finds the picture for every scene. OWNER RULE: a video is NEVER stopped for a missing picture.

Each scene tries, in order, until one works:
  1. a Pixabay VIDEO CLIP of the place (real footage)
  2. a Pixabay PHOTO of the place (shown with a slow camera move)
  3. a FLUX picture made for the scene (Cloudflare, this channel's own free account)
  4. a picture DRAWN BY CODE: a map of the place, or a globe card - this step cannot fail

Scenes the writer marked "map" or "card" go straight to the drawing (a planned map / number card).

Right place only: when a scene is about a named place ("Medellin, Colombia"), a Pixabay result is used only if
its tags name that city or country - so a Medellin scene never shows Mexico City.
No repeats: every Pixabay id used is remembered (state.json "used_media"), so no clip or photo is reused in
another video. Pixabay content is free for commercial use without attribution (Pixabay Content License).
"""
from __future__ import annotations

import io
import os
import re
import time
import unicodedata
from dataclasses import dataclass, field

import requests
from PIL import Image

from . import aiart, drawn

API_PHOTO = "https://pixabay.com/api/"
API_VIDEO = "https://pixabay.com/api/videos/"
CACHE = os.environ.get("FOOTAGE_CACHE", "/tmp/footage_cache")
_search_cache: dict = {}
_last_call = [0.0]
_off = [False]
COUNTS = {"clip": 0, "photo": 0, "flux": 0, "map": 0, "card": 0, "drawn": 0}


@dataclass
class Media:
    kind: str                         # clip | photo | flux | map | card | drawn
    image: Image.Image | None = None  # still picture (photo, flux, map, card, drawn) or a clip's preview frame
    path: str = ""                    # clip file
    label: str = ""                   # what it shows (for the thumbnail pick)
    pid: str = ""                     # "v123" / "p456" Pixabay id
    tags: list = field(default_factory=list)


def _n(s: str) -> str:
    s = unicodedata.normalize("NFKD", str(s or "")).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9 ]", " ", s)


def place_words(place: str) -> list[str]:
    """Words a Pixabay result's tags must contain to count as this place ('' -> no check)."""
    city, country = drawn.parse_place(place)
    words = []
    if city:
        words.append(_n(city[0]).strip())
    if country:
        words += [_n(country["name"]).strip(), _n(country["admin"]).strip()]
    if not words:                                       # a place not on the map (an island, a lake, a tribe)
        words = [w for w in (_n(p).strip() for p in str(place or "").split(",")) if len(w) > 2]
    return list(dict.fromkeys(w for w in words if w))


def _matches(tags: str, words: list[str]) -> bool:
    if not words:
        return True
    t = " " + " ".join(_n(tags).split()) + " "
    return any(f" {w} " in t or (len(w) > 5 and w in t) for w in words)


def _api(url: str, params: dict) -> list[dict]:
    key = os.environ.get("PIXABAY_API_KEY", "").strip()
    if not key or _off[0]:
        return []
    ck = (url, tuple(sorted(params.items())))
    if ck in _search_cache:
        return _search_cache[ck]
    hits = []
    for attempt in range(3):
        wait = 0.7 - (time.time() - _last_call[0])           # stay far below 100 requests a minute
        if wait > 0:
            time.sleep(wait)
        _last_call[0] = time.time()
        try:
            r = requests.get(url, params={"key": key, "safesearch": "true", "per_page": 30, **params}, timeout=30)
            if r.status_code == 429:
                time.sleep(30)
                continue
            if r.status_code in (400, 401, 403) and "key" in r.text.lower():
                print(f"[footage] Pixabay refused the key ({r.status_code}) - using Flux and drawings")
                _off[0] = True
                break
            r.raise_for_status()
            hits = r.json().get("hits", [])
            break
        except Exception as e:
            print(f"[footage] Pixabay search '{params.get('q')}' try {attempt + 1}: {str(e)[:120]}")
            time.sleep(3)
    _search_cache[ck] = hits
    return hits


def _download(url: str, name: str) -> str | None:
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, name)
    if os.path.exists(path) and os.path.getsize(path) > 10000:
        return path
    for attempt in range(2):
        try:
            with requests.get(url, timeout=120, stream=True) as r:
                r.raise_for_status()
                with open(path, "wb") as f:
                    for chunk in r.iter_content(1 << 16):
                        f.write(chunk)
            if os.path.getsize(path) > 10000:
                return path
        except Exception as e:
            print(f"[footage] download failed ({str(e)[:100]})")
    return None


def _clip_preview(path: str, at: float = 1.0) -> Image.Image | None:
    import subprocess
    try:
        out = subprocess.run(["ffmpeg", "-loglevel", "error", "-ss", str(at), "-i", path, "-frames:v", "1",
                              "-f", "image2pipe", "-vcodec", "mjpeg", "-"], capture_output=True, timeout=60).stdout
        im = Image.open(io.BytesIO(out))
        im.load()
        return im.convert("RGB")
    except Exception:
        return None


def find_clip(queries: list[str], words: list[str], used: set, min_seconds: float = 4.0) -> Media | None:
    for q in queries:
        hits = _api(API_VIDEO, {"q": q[:95], "video_type": "film", "order": "popular"})
        for h in hits:
            pid = f"v{h.get('id')}"
            if pid in used or not _matches(h.get("tags", ""), words):
                continue
            if float(h.get("duration") or 0) < min_seconds:
                continue
            vids = h.get("videos") or {}
            pick = next((vids[k] for k in ("medium", "large", "small") if (vids.get(k) or {}).get("url")
                         and int(vids[k].get("width") or 0) >= 1280), None)
            if not pick:
                continue
            path = _download(pick["url"], f"{pid}.mp4")
            if not path:
                continue
            prev = _clip_preview(path)
            if prev is None:
                continue
            used.add(pid)
            COUNTS["clip"] += 1
            return Media("clip", prev, path, f"video clip: {h.get('tags', '')}", pid, str(h.get("tags", "")).split(", "))
    return None


def find_photo(queries: list[str], words: list[str], used: set, min_width: int = 1600) -> Media | None:
    for q in queries:
        hits = _api(API_PHOTO, {"q": q[:95], "image_type": "photo", "orientation": "horizontal",
                                "min_width": min_width, "order": "popular"})
        for h in hits:
            pid = f"p{h.get('id')}"
            if pid in used or not _matches(h.get("tags", ""), words):
                continue
            url = h.get("largeImageURL") or h.get("webformatURL")
            path = _download(url, f"{pid}.jpg") if url else None
            if not path:
                continue
            try:
                im = Image.open(path).convert("RGB")
            except Exception:
                continue
            if im.width < 1000:
                continue
            used.add(pid)
            COUNTS["photo"] += 1
            return Media("photo", im, "", f"photo: {h.get('tags', '')}", pid, str(h.get("tags", "")).split(", "))
    return None


def _queries(scene: dict) -> list[str]:
    city, country = drawn.parse_place(scene.get("place", ""))
    qs = [scene.get("search", "")]
    if city:
        qs.append(city[0])
    if country:
        qs.append(f"{country['name']} {scene.get('search', '').split()[-1] if scene.get('search') else 'city'}")
        qs.append(country["name"])
    qs.append(scene.get("backup", ""))
    return [q for q in dict.fromkeys(" ".join(_n(q).split()) for q in qs) if q]


def for_scene(scene: dict, used: set, seed: int = 0, allow_clip: bool = True) -> Media:
    """The best available picture for one scene. Never returns None, never raises."""
    visual = str(scene.get("visual") or "footage").lower()
    place = scene.get("place", "")
    try:
        if visual == "card" and scene.get("card"):
            c = scene["card"]
            COUNTS["card"] += 1
            return Media("card", drawn.card_picture(c.get("title", ""), c.get("rows", [])), label="number card")
        if visual == "map":
            m = drawn.map_picture(place)
            if m is not None:
                COUNTS["map"] += 1
                return Media("map", m, label=f"map of {place}")
        words = place_words(place)
        qs = _queries(scene)
        if allow_clip:
            m = find_clip(qs, words, used)
            if m:
                return m
        m = find_photo(qs, words, used)
        if m:
            return m
        img = aiart.generate(scene.get("image") or scene.get("caption", ""), seed=seed)
        if img is not None:
            COUNTS["flux"] += 1
            return Media("flux", img, label=f"AI picture: {scene.get('image', '')[:160]}")
        m = drawn.map_picture(place)
        if m is not None:
            COUNTS["map"] += 1
            return Media("map", m, label=f"map of {place}")
    except Exception as e:
        print(f"[footage] scene picture error ({str(e)[:150]}) - using a drawing")
    COUNTS["drawn"] += 1
    return Media("drawn", drawn.plain_picture(place.split(",")[0] if place else "", seed), label="globe drawing")


def summary() -> str:
    return ", ".join(f"{v} {k}" for k, v in COUNTS.items() if v) or "none"
