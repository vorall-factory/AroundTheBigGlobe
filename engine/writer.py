"""Writes the daily video: narration split into scenes (each with a picture description), plus the Short, thumbnail and YouTube texts."""
from __future__ import annotations

import re

from . import plain
from .gemini import ask

PROMPT = """You write the daily video for the YouTube travel channel "{channel}": an EDUCATIONAL travel channel -
the cheapest and best places to retire, live or move abroad, hidden tribes and cultures, and things people don't
know about the world.
Style: one warm, friendly American narrator talking to ONE viewer ("you") like a well-travelled friend who did the
homework. Real footage of the places on screen, and ONE caption per scene (a short line from what he says, with
1-3 key words underlined in gold).

TOPIC: {topic}
THE ANGLE: {angle}
WHAT THE VIEWER WANTS TO KNOW: {question}
Popular videos that prove the demand (inspiration only, never copy them): {examples}

Write a ~{minutes}-minute video: {words_lo}-{words_hi} words of narration in total, split into {scenes_lo}-{scenes_hi} scenes.

STRUCTURE
1. Hook (first 3-4 scenes, under 25 seconds): a surprising fact or number that makes people stay
   ("You can live here on less than your car payment back home."). No "welcome to the channel", no "in this video".
2. 4-8 sections with short headings (they become YouTube chapters). Countdown topics ("10 cheapest countries")
   get one section per place. Each place: where it is, what life is really like, money numbers, safety, healthcare,
   how people are treated, the good AND the bad.
3. Useful: real monthly costs (rent, food, transport, doctor), visas in simple words, who it suits and who it doesn't.
4. Once around the middle, ask a question for the comments ("Would you move here? Tell me below.").
5. End with a clear summary, a memorable closing line, then one gentle line inviting them to subscribe.

{plain_rule}

RULES (never break them)
- TRUE FACTS ONLY. Money: give rounded ranges in US dollars ("about $500 to $700 a month")
  and say once that prices change. Visa rules: describe simply and tell viewers to check the official embassy site.
  If you are not sure of a fact, leave it out or keep it general. Never invent statistics, laws or quotes.
- Amazing numbers (records, "the only", "the most", breath-holding, ages, distances): give the typical, measured
  number scientists or official sources report, and call legends and rumours what they are ("some stories say...,
  but scientists measured about..."). The title and thumbnail must never promise more than the script proves.
- Fair and honest: every place has good and bad sides - say both (safety, scams, healthcare, racism, bureaucracy).
- If a video is about how a place treats a specific group (e.g. Black travellers, women, retirees, families), speak
  with warmth and respect; share how people from that group describe their experience, the welcome and the
  problems, without stereotypes about any country or group.
- Tribes and cultures: dignity first. Real facts from anthropology and the people's own voices; no mocking, no
  "primitive", "savage" or "weird"; explain WHY a custom exists and what it means to them. Uncontacted peoples
  (e.g. the Sentinelese): explain why outsiders must stay away (disease can kill them; it is illegal to go there).
  Never encourage anyone to visit them.
- No hate, no politics, no medical, legal or investment advice, no promise of guaranteed results.
- Original writing only. Never reuse another creator's title, phrasing or structure.
- Never say or imply the video was made with AI.
- Short sentences, everyday American English.
- Each scene: 1-3 sentences of narration (8-40 words).
- caption: a short line the viewer READS (3-12 words), usually the key sentence of that scene, word for word or tightened.
- underline: 1-3 consecutive words copied exactly from the caption (the key words), or "" for none.
- place: where this scene is, as "City, Country" or "Country" (e.g. "Medellin, Colombia", "Ghana", "Puno, Peru"),
  or "" for a general scene. Use English country names.
- search: 2-4 English words to find REAL stock footage of what is said, place first when there is one
  (e.g. "medellin skyline night", "accra market", "lake titicaca reed boats", "retired couple beach").
  Things stock sites really have: skylines, streets, markets, food, beaches, mountains, nature, buses, people walking.
- backup: 2-3 broader words if the search finds nothing (e.g. "colombia city", "west africa market", "andes lake").
- image: if no footage exists, one photorealistic picture to make instead (15-40 words): subject, place, light,
  camera angle. People shown with dignity and accurately (their real clothing, boats, homes and tools). NEVER ask for text, signs or logos. No real famous people.
- visual: "footage" for most scenes; "map" when the scene says WHERE a place is (once per place, usually its first
  scene); "card" when the scene gives 3+ numbers (a monthly budget, rent vs food vs transport) - at most 1 card
  per section.
- card (only when visual is "card"): {{"title": "Monthly budget in Medellin", "rows": [["Rent (1 bedroom)", "$500-700"],
  ["Food", "$250"], ...]}} - 3-6 rows, short labels, the same numbers the narration says.
- layout: "full" (footage with the caption at the bottom) for most scenes; "center" (big caption over darkened
  footage) for 4-7 key moments (the biggest surprise, the main answer, the closing line).

ALSO WRITE
- title: max 65 characters, curiosity + a clear promise (e.g. "10 Cheapest Countries to Retire on $1,500 a Month",
  "The Best Countries to Retire Overseas", "The Tribe Where Women Run Everything"). No clickbait lies.
- place: the main place of the whole video ("" if many).
- Never use emoji or the characters < and > anywhere (the font can't draw emoji; YouTube rejects < >).
- thumbnail (OWNER RULE: it must STOP THE SCROLL - impossible to ignore, never explicit):
  text: 2-4 huge words (different from the title) that tease a surprise the video answers - e.g. "ONLY $900/MONTH?",
  "THEY LEFT THE USA", "NO ONE GOES HERE", "WOMEN RULE HERE". Everyday words. The highlight = the 1-2 strongest words.
  place: the place it shows. search: 2-4 words for a stunning real photo of it (e.g. "medellin city view").
  image: a stunning photorealistic picture of it, bright and colourful, a clear subject on the RIGHT side
  (the words go on the left). Show people and places accurately: a traditional people with their real clothing,
  boats, homes and tools (e.g. free divers with simple wooden goggles, never scuba gear), never a costume or a
  modern tourist look unless the story is about that.
- short: a stand-alone 40-55 second vertical Short with the most surprising fact from the video (95-125 words in
  5-8 scenes), a strong hook in the first sentence, ending with a line that makes people want the full video.
  Same scene fields (layout ignored). Its title: max 70 characters.
- youtube.description: 3 short paragraphs. Line 1 = a hook that repeats the main search phrase naturally (it shows in
  search). Then what the viewer will learn, then a question to answer in the comments. No links.
- youtube.hashtags: 3-5 hashtags (e.g. #retireabroad #expatlife #medellin #travel), strictly about this video.
- youtube.tags: 15-25 search phrases people type for this exact topic (e.g. "cheapest countries to retire").

- voice: the narrator for THIS video, one of: {voices}. Use the main voice (am_echo) unless another clearly
  suits this video better.

Return JSON:
{{"title": "...", "voice": "am_echo", "place": "...", "sections": [{{"heading": "...", "scenes": [{{"narration": "...", "caption": "...",
   "underline": "...", "place": "...", "search": "...", "backup": "...", "image": "...", "visual": "footage",
   "layout": "full"}}]}}],
  "thumbnail": {{"text": "...", "underline": "...", "place": "...", "search": "...", "image": "..."}},
  "short": {{"title": "...", "scenes": [{{"narration": "...", "caption": "...", "underline": "...", "place": "...",
   "search": "...", "backup": "...", "image": "...", "visual": "footage"}}]}},
  "youtube": {{"description": "...", "hashtags": ["#..."], "tags": ["..."]}}}}
"""


RULES_VERSION = 2          # raise this whenever the writing rules change: older saved drafts are written again


_EMOJI = re.compile("[\U0001F000-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D]")


def txt(v, limit: int | None = None) -> str:
    """Plain, safe text: no emoji (the font can't draw them), no < > (YouTube rejects them), no stray spaces."""
    t = _EMOJI.sub("", str(v or ""))
    t = re.sub(r"</?[A-Za-z][^<>]*>", "", t)              # stray HTML tags: drop them
    t = re.sub(r"\s*>\s*", " over ", t)                  # "Freedom > Money" -> "Freedom over Money"
    t = re.sub(r"\s*<\s*", " under ", t)
    t = re.sub(r"[\x00-\x08\x0b-\x1f]", "", t)
    t = re.sub(r"[ \t]+", " ", t).strip()
    return t[:limit].strip() if limit else t


def hashtag(h) -> str:
    """'#future of work' -> '#futureofwork' (YouTube hashtags can't hold spaces or symbols)."""
    core = re.sub(r"[^0-9A-Za-z]", "", str(h or ""))
    return "#" + core if core and not core.isdigit() else ""


def _clean_scene(s: dict, vertical: bool = False) -> dict:
    layout = str(s.get("layout") or "full").lower()
    if layout not in ("full", "center"):
        layout = "full"
    cap = txt(re.sub(r"\s+", " ", str(s.get("caption") or "")))
    narr = txt(re.sub(r"\s+", " ", str(s.get("narration") or "")))
    if not cap:
        cap = " ".join(narr.split()[:9])
    if len(cap.split()) > 14:
        cap = " ".join(cap.split()[:14])
    ul = txt(s.get("underline"))
    if ul and ul.lower() not in cap.lower():
        ul = ""
    place = txt(s.get("place"), 80)
    search = txt(s.get("search"), 80) or (place.split(",")[0] if place else "travel")
    img = txt(s.get("image"), 400) or f"a beautiful travel photograph of {place or 'a colourful city street'}, {cap}"
    visual = str(s.get("visual") or "footage").lower()
    if visual not in ("footage", "map", "card"):
        visual = "footage"
    card = None
    c = s.get("card")
    if visual == "card" and isinstance(c, dict):
        rows = [[txt(r[0], 28), txt(r[1], 18)] for r in (c.get("rows") or [])
                if isinstance(r, (list, tuple)) and len(r) >= 2 and txt(r[0]) and txt(r[1])][:6]
        if len(rows) >= 2:
            card = {"title": txt(c.get("title"), 40) or cap, "rows": rows}
    if visual == "card" and not card:
        visual = "footage"
    out = {"narration": narr, "caption": cap, "underline": ul, "image": img, "place": place, "search": search,
           "backup": txt(s.get("backup"), 80), "visual": visual, "layout": "vertical" if vertical else layout}
    if card:
        out["card"] = card
    return out


def normalise(script: dict) -> dict:
    secs = []
    for sec in script.get("sections") or []:
        if not isinstance(sec, dict):
            continue
        scenes = [_clean_scene(s) for s in (sec.get("scenes") or [])
                  if isinstance(s, dict) and str(s.get("narration") or "").strip()]
        if scenes:
            secs.append({"heading": txt(sec.get("heading"), 60) or "Part", "scenes": scenes})
    script["sections"] = secs
    sh = script.get("short") if isinstance(script.get("short"), dict) else {}
    sscenes = [_clean_scene(s, vertical=True) for s in (sh.get("scenes") or [])
               if isinstance(s, dict) and str(s.get("narration") or "").strip()]
    script["short"] = {"title": txt(sh.get("title") or script.get("title", ""), 88), "scenes": sscenes}
    th = script.get("thumbnail") if isinstance(script.get("thumbnail"), dict) else {}
    script["place"] = txt(script.get("place"), 80)
    tplace = txt(th.get("place"), 80) or script["place"]
    script["thumbnail"] = {"text": txt(th.get("text") or script.get("title", ""), 40),
                           "underline": txt(th.get("underline")),
                           "place": tplace,
                           "search": txt(th.get("search"), 80) or (tplace.split(",")[0] if tplace else ""),
                           "image": txt(th.get("image"), 400) or f"a stunning colourful travel photograph of {tplace or 'a tropical city'}"}
    yt = script.get("youtube") if isinstance(script.get("youtube"), dict) else {}
    script["youtube"] = {"description": txt(yt.get("description"), 3500),
                         "hashtags": [h for h in (hashtag(x) for x in (yt.get("hashtags") or [])) if h][:5],
                         "tags": [t for t in (txt(x, 60).replace(",", " ") for x in (yt.get("tags") or [])) if t][:40]}
    script["voice"] = txt(script.get("voice"), 20)
    script["title"] = txt(script.get("title"), 100) or "Places Most People Never Hear About"
    return script


def scenes_count(script: dict) -> int:
    return sum(len(sec["scenes"]) for sec in script["sections"])


def words(script: dict) -> int:
    return sum(len(s["narration"].split()) for sec in script["sections"] for s in sec["scenes"])


def write(topic: dict, cfg: dict, model: str, plan: dict | None = None) -> dict:
    plan = plan or {}
    minutes = int(plan.get("minutes") or cfg["schedule"]["minutes"])
    wpm = 145
    ex = "; ".join(f'"{e["title"]}" ({e["views"]:,} views)' for e in topic.get("popular_examples", [])) or "n/a"
    prompt = PROMPT.format(voices="; ".join(f"{k} = {v}" for k, v in (cfg.get("voices") or {cfg.get("voice", "am_echo"): "main"}).items()),
                           
                           plain_rule=plain.RULE, channel=cfg["channel"]["name"], topic=topic["topic"],
                           angle=topic.get("angle", ""), question=topic.get("audience_question", ""), examples=ex,
                           minutes=minutes, words_lo=int(minutes * wpm * 1.0), words_hi=int(minutes * wpm * 1.12),
                           scenes_lo=int(minutes * 6), scenes_hi=int(minutes * 7.5))
    recent = cfg.get("recent_thumbs") or []
    if recent:                                     # OWNER RULE: every video gets its own thumbnail
        prompt += ("\nTHUMBNAIL WORDS ALREADY USED on this channel - never repeat or closely copy any of these, and "
                   "make the thumbnail picture a different scene from earlier videos: " + "; ".join(recent[-60:]))
    best = None
    for attempt in range(3):
        out = ask(prompt, model, temperature=0.9)
        if isinstance(out, list):                  # the 'lite' fallback model sometimes wraps the answer in a list
            out = next((x for x in out if isinstance(x, dict) and x.get("sections")), None)
        if not isinstance(out, dict) or not out.get("sections"):
            continue
        sc = normalise(out)
        n = words(sc)
        print(f"[writer] draft {attempt + 1}: \"{sc['title']}\" - {n} words, "
              f"{sum(len(s['scenes']) for s in sc['sections'])} scenes, short {len(sc['short']['scenes'])} scenes")
        if scenes_count(sc) < 40:                      # too thin to be a real 10-15 minute video
            continue
        if best is None or abs(n - minutes * wpm) < abs(words(best) - minutes * wpm):
            best = sc
        if minutes * wpm * 0.88 <= n <= minutes * wpm * 1.3 and len(sc["short"]["scenes"]) >= 3:
            break
    if not best:
        raise RuntimeError("Gemini did not write a usable script (3 tries)")
    best["topic"] = topic
    best["rules_v"] = RULES_VERSION
    best["plan"] = {"minutes": minutes}
    best["words"] = words(best)
    return best


def make_plain(script: dict, cfg: dict, model: str) -> None:
    """OWNER RULE (all channels): easy to understand - same quality, simpler words (see engine/plain.py).
    Rewrites only the lines that read too hard, before the voice is recorded. Never raises."""
    ch = cfg["channel"]["name"]
    scenes = [s for sec in script.get("sections", []) for s in sec.get("scenes", [])]
    plain.simplify(scenes, ask, model, ch, label="main video")
    short = script.get("short") if isinstance(script.get("short"), dict) else {}
    if short.get("scenes"):
        plain.simplify(short["scenes"], ask, model, ch, label="Short")
    yt = script.get("youtube") if isinstance(script.get("youtube"), dict) else {}
    if yt.get("description"):
        yt["description"] = plain.simplify_text(yt["description"], ask, model, ch, label="description")
    script["words"] = words(script)


def fresh_thumbnail(script: dict, recent: list[str], model: str) -> None:
    """OWNER RULE: never the same thumbnail twice. If this video's thumbnail words match a recent video's,
    ask for new words (and a new picture idea) for this video. Never raises."""
    th = script.get("thumbnail") or {}
    norm = lambda t: "".join(ch for ch in str(t).upper() if ch.isalnum())
    used = {norm(t) for t in recent if t}
    if not th.get("text") or norm(th["text"]) not in used:
        return
    try:
        out = ask("A YouTube thumbnail for the video \"" + str(script.get("title", "")) + "\" repeats words already "
                  "used on the channel. Write NEW ones that stop the scroll: 2-4 huge everyday words that tease a "
                  "surprise the video answers (different from all of these: " + "; ".join(recent[-60:]) + "), the 1-2 "
                  "strongest words to highlight, and a new stunning, colourful picture idea of the place (clear subject "
                  "on the right).\nReturn JSON: {\"text\": \"...\", \"underline\": \"...\", \"image\": \"...\"}",
                  model, temperature=0.9)
        if isinstance(out, list):
            out = out[0] if out and isinstance(out[0], dict) else {}
        if isinstance(out, dict) and out.get("text") and norm(out["text"]) not in used:
            th.update(text=txt(out["text"], 40), underline=txt(out.get("underline") or "", 40),
                      image=txt(out.get("image") or th.get("image", ""), 400))
            if th["underline"] and th["underline"].lower() not in th["text"].lower():
                th["underline"] = ""
            script["thumbnail"] = th
            print(f"[thumbnail] words were already used - new ones: {th['text']}")
    except Exception as e:
        print(f"[thumbnail] could not refresh repeated words ({str(e)[:80]})")
