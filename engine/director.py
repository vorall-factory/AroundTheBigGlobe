"""Gives every picture its moment, and repairs what is wrong or missing, so a small mistake never stops a video (the views are in studio/stage.js)."""
from __future__ import annotations

import re

from .show import path

_read = lambda f: open(path("studio", f), encoding="utf-8").read()
_stage, _people = _read("stage.js"), _read("people.js")
VIEWS = tuple(re.findall(r"^  (?:.*?, )??(\w+): \{ (?:from|mood)", _stage, re.M)) + tuple(re.findall(r", (\w+): \{ mood", _stage.split("export const VIEWS")[0]))
VIEWS = tuple(dict.fromkeys(re.findall(r"(\w+): \{ (?:from:|mood:)", _stage.split("const VIEW = {")[1].split("export const VIEWS")[0])))
THINGS = tuple(re.findall(r"^  (\w+)\(g\) \{", _read("props.js"), re.M))
_do = _people.split("export const DO = {")[1].split("\n};")[0]
DOES = tuple(dict.fromkeys(re.findall(r"(\w+): \((?:t(?:, u)?)?\) =>", _do)))
FACES = tuple(re.findall(r"(\w+): \{", _people.split("export const FACE = {")[1].split("\n};")[0]))
CAST = tuple(re.findall(r"^  (\w+): \{ skin", _people, re.M)) + ("titan",)
FX = ("grow", "shrink", "shout", "sneeze", "shake", "pop", "boom", "sleep", "wig")
TIMES = ("day", "sunset", "night", "dawn")
FEELS = ("fun", "calm", "night", "sad", "scary", "rush", "hush", "big")
MOVES = ("still", "bounce", "float", "spin", "shake", "dance", "fall", "walk", "chase", "pop")
THING_FACES = ("calm", "happy", "star", "flat", "huge", "dizzy", "evil", "dot", "shut")
NEEDS = ("thing", "huge", "many")
MORE = {"street": "close", "close": "street", "hero": "close", "skyline": "close", "up": "hero", "pocket": "hero", "listen": "close", "around": "crowd", "crowd": "close", "run": "crowd", "beach": "close", "sleep": "hero", "drive": "close", "chase": "drive",
        "bus": "hero", "shop": "close", "thing": "street", "huge": "close", "many": "crowd", "fly": "close", "tiny": "tiny", "empty": "skyline", "sea": "beach", "top": "up", "poster": "close"}


def pick(x, allowed, other=""):
    x = re.sub(r"[^\w]", "", str(x or "").strip().lower())
    return x if x in allowed else other


def _who(asked, cast: dict) -> list[str]:
    out = []
    for q in asked if isinstance(asked, list) else [asked] if asked else []:
        name, does, face = (str(q).lower().split(":") + ["", ""])[:3]
        name = re.sub(r"[^a-z0-9]", "", name)
        if name in cast or name in CAST or re.fullmatch(r"x\d+", name):
            out.append(":".join([name, pick(does, DOES, "stand")] + ([pick(face, FACES)] if pick(face, FACES) else [])))
    return out[:4]


def shot(asked: dict, story: dict, line: int) -> dict:
    s: dict = {"on": line, "view": pick(asked.get("view"), VIEWS, "street"), "who": _who(asked.get("who"), story["cast"])}
    if s["view"] == "beach" and all(w.startswith("boby") for w in s["who"]):
        s["view"] = "skyline"                                     # alone at the beach: from far enough away to see all of him
    if s["view"] in ("up", "listen", "around", "sleep", "bus", "pocket", "top") and not any(w.startswith("boby") for w in s["who"]):
        s["who"] = ["boby:stand"] + s["who"][:3]                 # these are always about him
    if not s["who"] and s["view"] not in ("empty", "huge", "many", "thing", "crowd", "around", "run") and not (s["view"] == "poster" and asked.get("thing")):
        s["who"] = ["boby:stand"]
    if thing := pick(asked.get("thing"), THINGS, story.get("thing", "") if s["view"] in NEEDS else ""):
        s["thing"] = thing
    elif s["view"] in NEEDS:
        s["view"] = "street"
    for key, allowed in (("fx", FX), ("time", TIMES), ("feel", FEELS), ("tmove", MOVES), ("tface", THING_FACES), ("do", DOES), ("face", FACES)):
        if q := pick(asked.get(key), allowed):
            s[key] = q
    for key in ("size", "tsize", "count", *story["cast"], *CAST):
        if isinstance(asked.get(key), (int, float)) and asked[key] > 0:
            s[key] = min(asked[key], 60)
    for key in ("sign", "sfx", "say", "grows", "word"):
        if asked.get(key):
            s[key] = str(asked[key])
    if s["view"] == "shop" and not s.get("sign"):
        s["sign"] = "SHOP"
    return s


def weirdest(story: dict) -> dict:
    """OWNER RULE: the thumbnail is the weirdest character on the screen: a thing with a face, or Titan, before any normal person."""
    shots = [q for l in story.get("lines") or [] for q in l.get("shots") or [] if isinstance(q, dict)]
    faces = [q for q in shots if q.get("thing") in THINGS and q.get("tface")]
    if faces:
        best = max({q["thing"] for q in faces}, key=lambda n: sum((q["thing"] == n) * (3 if q["view"] == "huge" else 1) for q in faces))
        return {"view": "poster", "thing": best, "tface": next((q["tface"] for q in faces if q["thing"] == best and q["tface"] in ("huge", "dizzy", "evil", "star")), "dizzy")}
    return {"view": "poster", "who": ["titan:hands:dizzy" if any("titan" in str(q.get("who")) for q in shots) else "boby:hands:dizzy"]}


def build(story: dict, lines: list[dict]) -> dict:
    """The film: one picture after another. lines = the recorded voice with its times."""
    story = story | {"cast": story.get("cast") or {}}
    shots: list[dict] = []
    time = story.get("time", "day")
    for i, l in enumerate(lines):
        asked = [a for a in story["lines"][i].get("shots") or [] if isinstance(a, dict)] or [{}]
        end = lines[i + 1]["start"] if i + 1 < len(lines) else l["end"] + 2.6
        length = end - l["start"]
        some = [shot(a, story, i) for a in asked[:max(1, int(length / .8))]]
        if len(some) == 1 and length > 3.9 and not some[0].get("fx") and i + 1 < len(lines):
            some.append({**{k: v for k, v in some[0].items() if k in ("who", "thing", "size", "time", "sign", "tface")}, "view": MORE[some[0]["view"]], "on": i})
        at, words = l["start"], [(re.sub(r"[^a-z0-9']", "", w.lower()), t) for w, t in l["words"]]
        for k, s in enumerate(some):
            word = re.sub(r"[^a-z0-9']", "", s.pop("word", "").lower())
            if k:
                left = len(some) - k
                even = at + (end - at) / (left + 1)
                when = next((t - .06 for w, t in words if w == word and t > at + .5), even)
                at = min(max(when, at + .55), end - .5 * left)
                s["at"] = round(at - l["start"], 3)
            time = s.setdefault("time", time)
            shots.append(s)
    return {"cast": story["cast"], "size": story.get("size", 7), "seed": story.get("n", 1), "shots": shots}
