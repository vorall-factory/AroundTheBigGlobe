"""Writes a new story of Boby with Gemini: first every word, then the pictures. The stories in scripts/ are always the example."""
from __future__ import annotations

import json
import re

from . import director, gemini, stories

BEST = "gemini-flash-latest"
WORDS_A_SECOND = 3.6                 # measured on the first videos, pauses included

SHOW = """YOU WRITE FOR "BOBY": fast, funny, wild stories on YouTube Shorts. Every story is a new version of the same big sunny city by the sea, told by one narrator. Viewers are teens.
- Every world has ONE strange rule that works for everybody ("every time you tell a lie, a duck appears"). It is simple enough to understand in three seconds, and you want to know right away what YOU would do there.
- BOBY is a giant block man, as big as a building, with ginger hair, a beach shirt and gold chains. He is kind, a bit slow and very honest. The rule hits him differently from everybody else, because he is so big.
- The city: beach, palm trees, buses, sports cars, helicopters, police, shops, skyscrapers, rich people, traffic.
- The others: Dex (the friend with bad ideas, green cap, yellow overalls), Nia (clever, pink hair), Granny (sweet, and worse than everybody), the Mayor (vain, white suit, lies a lot), Titan (the strongest and meanest), the cop, the chef, the doctor, the boss, a mom, a kid."""
STYLE = """HOW IT SOUNDS:
- Very short sentences. Simple words. Present or past tense, always the same one. Every sentence is something we can SEE.
- The first line starts with exactly "In this world," and says the rule.
- Then show how the rule works with two or three funny people, each one in one line. Then Boby, who is the exception. Then he does one thing, and it goes wrong bigger and bigger.
- Every line leads to the next (but hardly ever write the word because). One problem from start to end.
- The jokes are dry and exact: numbers, small stupid details ("Ninety-one ducks." "It stepped on fourteen cars, and it was sorry about every single one.").
- Something from the beginning comes back at the end and solves it, and then the last line gives one more turn, funny or scary, that makes people watch again.
- No lesson, no moral, no "little did they know", no "but that's not all", no "suddenly".
- Nobody dies, no blood, no weapons, no crime that looks cool, nothing dangerous to copy, no romance, no religion or politics, no school, no real people, brands, games or films."""
NEVER_COPY = "Never use the plot, names or sentences of the examples or of any story, film, game or channel you know. Everything is new."


def _ask(prompt: str, temperature: float, key: str, light: bool = False) -> dict:
    out = gemini.ask(prompt, BEST, temperature, light=light)
    if isinstance(out, list):
        out = out[0] if len(out) == 1 and isinstance(out[0], dict) and key in out[0] else {key: out}
    if not isinstance(out, dict) or not out.get(key):
        raise RuntimeError("Gemini did not answer")
    return out


def _clean(x) -> str:
    x = re.sub(r"\([^)]*\)|\[[^\]]*\]|[*_\"“”]", "", str(x or "")).replace("—", ", ").replace("–", ", ").replace(" ,", ",")
    x = re.sub(r"\s+", " ", re.sub(r"\b[Ss]uddenly\b,? ?", "", x)).strip()       # never this word: the sentence is fine without it
    return x[:1].upper() + x[1:]


def count(lines: list[str]) -> int:
    return sum(len(x.split()) for x in lines)


def problems(lines: list[str], goal: int) -> list[str]:
    bad = []
    if not lines or not lines[0].startswith("In this world"):
        bad.append('the first line does not start with "In this world,"')
    if count(lines) < goal * 0.84:
        bad.append(f"it is too short: {count(lines)} words, it needs {goal}")
    if count(lines) > goal * 1.12:
        bad.append(f"it is too long: {count(lines)} words, it needs {goal}")
    if long := [x for x in lines if len(x.split()) > 32]:
        bad.append(f"these lines are too long to say in one breath: {long[:3]}")
    if re.search(r"\bstep (one|two|three|four|five|six|seven|eight|\d)", " ".join(lines).lower()):
        bad.append("it talks about the steps of the plan")
    if len(lines) > 12 and sum("because" in x.lower() for x in lines) > len(lines) * 0.25:
        bad.append('almost every sentence says "because": show what happens instead')
    if len(set(lines)) < len(lines):
        bad.append("a line is said twice")
    text = " ".join(lines).lower()
    for w in ("school", "teacher", "classroom", "roblox", "blood", "gun", "kill", "drug", "suddenly", "little did"):
        if re.search(rf"\b{w}", text):
            bad.append(f'the word "{w}" is not allowed')
    flat = lambda x: re.sub(r"[^a-z' ]", "", x.lower()).split()
    mine, w = " " + " ".join(flat(" ".join(l["say"] for s in stories.STORIES for l in s["lines"]))) + " ", flat(text)
    if same := {" ".join(w[i:i + 7]) for i in range(len(w) - 6) if f" {' '.join(w[i:i + 7])} " in mine}:
        bad.append(f"these words are copied from another story of ours: {sorted(same)[:4]}")
    if "boby" not in text:
        bad.append("Boby is not in it")
    return bad


def examples(seed: int, k: int) -> str:
    return "\n\n".join(f"{s['title']}\n" + "\n".join(l["say"] for l in s["lines"]) for s in stories.like(seed, k))


def in_steps(seconds: int, done: list[str], seed: int, goal: int) -> dict:
    """When the best model has no free room left, the light one writes: first every step of the story, then a few steps at a time."""
    n, parts = (9, 3) if seconds < 120 else (16, 4)
    plan = _ask(f"""{SHOW}

{STYLE}

{NEVER_COPY} These were already told, stay far away from them: {json.dumps(done[-80:] + [s["title"] for s in stories.STORIES], ensure_ascii=False)}
Invent one new rule for the world, and plan the story in exactly {n} steps. Every step is one thing we SEE happen, and it happens BECAUSE of the step before. Everything follows from the one rule, nothing else strange comes in.
1 = the rule, we see it work. 2-3 = how people live with it, one funny exact detail each. Then Boby, and why it is different for him.
In the middle Boby does one thing for a good reason, and because he is so big it goes wrong for the whole city, bigger and bigger.
Then somebody finds the way out, with something we saw in step 1 to 3. {n} = the last turn, one single picture.
Return JSON: {{"title": "3 to 6 plain words that say the rule, and one emoji", "idea": "one sentence that makes somebody want to watch, without the end", "steps": ["...", ...]}}""", 0.95, "steps")
    steps = [_clean(x) for x in plan["steps"]][:n]
    if len(steps) < n - 2:
        raise RuntimeError("the plan is not complete")
    lines: list[str] = []
    for i in range(parts):
        now = steps[round(i * len(steps) / parts):round((i + 1) * len(steps) / parts)]
        before, want = count(lines), goal // parts
        for more in range(3):                                   # it likes to stop too early: then it goes on with the same steps
            missing = want - (count(lines) - before)
            if more and missing < want * 0.15:
                break
            last = lines.pop() if more and i == parts - 1 else ""      # the end stays the end
            how = f"{missing - 8} to {missing + 14} words, in {max(3, round(missing / 11))} to {max(5, round(missing / 8))} lines"
            again = "" if not more else "\nThese steps are already told too fast above. Go on from the last line with MORE about the same steps: what the others do, one more funny thing that goes wrong, a small exact detail."
            out = _ask(f"""{SHOW}

{STYLE}

THIS IS THE LEVEL WE WANT. Look at how short the sentences are, how each line answers the one before, and how the end works:
{examples(seed, 3)}

NOW ANOTHER STORY. {NEVER_COPY}
All of its steps: {' / '.join(f'{j + 1}. {x}' for j, x in enumerate(steps))}
{('ALREADY WRITTEN:' + chr(10) + chr(10).join(lines)) if lines else 'You write the beginning. The first line starts with "In this world," and says the rule.'}
WRITE NOW ONLY THIS{', it goes on right after the last line' if lines else ''}: {' THEN: '.join(now)}
{how}.{again} Whole little sentences. Say who does it. No sentence from above again.
{'This is the end. The last line is short, and it is the best line of all.' if i == parts - 1 and not more else 'It is not the end yet.' + (f' Later it will end with: {last}' if last else '')}
Return JSON: {{"lines": ["...", ...]}}""", 0.85, "lines")
            new = [x for x in (_clean(q.get("say") if isinstance(q, dict) else q) for q in out["lines"]) if x and x not in lines and x != last]
            end = [last] if last else new[-1:] if i == parts - 1 else []
            for x in new if last or not end else new[:-1]:             # and never much more than fits into the video
                if count(lines) - before + count([x]) + count(end) <= want * 1.15:
                    lines.append(x)
            lines += end
    return {"title": plan.get("title"), "idea": plan.get("idea"), "lines": lines}


def words(seconds: int, done: list[str], seed: int) -> dict:
    """Everything the narrator says."""
    goal, many = round((seconds - 3) * WORDS_A_SECOND), 34 if seconds < 120 else 58
    prompt = f"""{SHOW}

{STYLE}

THIS IS THE LEVEL WE WANT, our own best stories:
{examples(seed, 3)}

{NEVER_COPY}
Invent a rule nobody has ever thought of. These were already told, stay far away from them: {json.dumps(done[-120:] + [s["title"] for s in stories.STORIES], ensure_ascii=False)}

LENGTH: about {goal} words in {many - 4} to {many + 6} lines. A line is what is said over one or two pictures: 3 to 24 words.
{'' if seconds < 120 else 'There is more time here: two of the others have their own small story that is paid off at the end, and it goes wrong twice.'}
Return JSON: {{"title": "3 to 6 plain words that say the rule, and one emoji", "idea": "one sentence that makes somebody want to watch, without giving away the end", "lines": ["In this world, ...", ...]}}"""
    best, found, light = None, {}, False
    for attempt in range(3):
        out = _ask(prompt, 1.0 if not attempt else 0.8, "lines") if not light else in_steps(seconds, done, seed + attempt, goal)
        if not light and gemini.last_was_lite():
            light = True
            out = in_steps(seconds, done, seed, goal)
        lines = [x for x in (_clean(q.get("say") if isinstance(q, dict) else q) for q in out["lines"]) if x]
        bad = problems(lines, goal)
        if best is None or (len(bad), -count(lines)) < (len(best), -count(found["lines"])):
            best, found = bad, out | {"lines": lines}
        if not bad:
            break
        print(f"[writer] try {attempt + 1}: {bad}", flush=True)
        prompt = prompt.split("\nYOUR LAST TRY")[0] + f"\nYOUR LAST TRY was:\n{chr(10).join(lines)}\nWrite it again, better, and repair this: {'; '.join(bad)}"
    if any("first line" in b or "not allowed" in b or "Boby" in b for b in best) or count(found["lines"]) < goal * 0.7:
        raise RuntimeError(f"the story is not good enough: {best}")
    return found


VIEWS = """street = two or three people talk in the street; close = one face, very big; hero = Boby as big as a building, from far below; skyline = Boby behind the houses at the beach; up = somebody small looks up at Boby; pocket = Dex sits in Boby's shirt pocket; listen = Boby bends down to somebody small;
around = a crowd around Boby; crowd = many people; run = everybody runs at us; beach = people at the beach; sleep = Boby lies at the beach; drive = in an open sports car; chase = police cars behind the car; bus = the bus and who waits for it; shop = somebody behind a counter (sign=WORDS_ON_IT);
thing = somebody with a thing as big as he is; huge = a thing as big as a building, somebody small in front; many = a street full of things; fly = somebody flies over the city; tiny = somebody as small as a coin; empty = the empty street; sea = Boby in the sea; top = on a roof"""


def pictures(story: dict) -> dict:
    """What we see while each line is said, in the same short writing as in scripts/."""
    lines, example = story["lines"], next(s for s in stories.STORIES if s["lines"])
    rows = [x for x in open(stories.path("scripts", example["file"] + ".txt"), encoding="utf-8").read().split("\n") if " | " in x]
    prompt = f"""You choose the pictures for a fast animated film. The words are finished:
{chr(10).join(f'{i + 1}. {x}' for i, x in enumerate(lines))}

THE STUDIO CAN SHOW ONLY THIS.
VIEWS: {VIEWS}
PEOPLE: {', '.join(director.CAST)}, and x1 to x9 for anybody else. Write name:does:face.
DOES: {', '.join(director.DOES)}
FACES: {', '.join(director.FACES)}
thing= one of {', '.join(director.THINGS)}. It can have a face (tface= calm, happy, star, flat, huge, dizzy, evil, dot, shut) and move (tmove= {', '.join(director.MOVES)}). count= how many, in the view many.
Also: time= {', '.join(director.TIMES)} (stays until you change it); feel= {', '.join(director.FEELS)}; fx= {', '.join(director.FX)}; size= how big Boby is (7 = as big as a house, 26 = bigger than the city).
word= the word in the line where the second picture comes, exactly as it is written.

THIS IS HOW ANOTHER FILM WAS DONE (what is said | first picture ; second picture):
{chr(10).join(rows)}

RULES:
- The picture shows exactly what the line says at that moment. If the line names somebody, he is in it. Take the thing that is closest to the words, never a random one.
- One or two pictures for a line. Never the same view twice in a row. Big, close, from below, crowded, empty: always different.
- The first picture is the strongest one. The last picture stays in your head.
Return JSON: {{"thumb": "the WEIRDEST character on the screen in this story, one big face: thing=... tface=... (a thing with a face), or titan:hands:dizzy. Not a normal person", "shots": ["the pictures of line 1", "the pictures of line 2", ... exactly {len(lines)} of them]}}"""
    for attempt in range(3):
        out = _ask(prompt, 0.7, "shots", True)
        got = [str(q).split(" | ")[-1] for q in out["shots"]] if isinstance(out["shots"], list) else []
        if abs(len(got) - len(lines)) <= 1:
            break
        print(f"[writer] {len(got)} pictures for {len(lines)} lines, asking again", flush=True)
    else:
        raise RuntimeError("the pictures do not fit the words")
    got += [""] * (len(lines) - len(got))
    seen = [[stories.shot(x) for x in g.split(";") if x.strip()] for g in got]
    thumb = stories.shot("poster " + re.sub(r"[^a-z0-9:= ]", "", str(out.get("thumb") or "").lower()))
    thumb = thumb if thumb.get("thing") in director.THINGS or thumb.get("who") and thumb["who"][0].split(":")[0] in director.CAST else None
    return story | {"thumb": thumb, "cast": {}, "lines": [{"say": x, "shots": seen[i]} for i, x in enumerate(lines)]}


def title(text: str) -> str:
    """OWNER RULE: short, it only describes the video, one emoji."""
    text = re.sub(r"[\"“”#.]", "", str(text or "")).strip()
    emoji = "".join(re.findall(r"[\U0001F000-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF\u231A-\u23FF]", text))[:1] or "🏙️"
    plain = " ".join(re.sub(r"[^\w\s',?!:-]", "", text).split()[:6])
    return f"{plain} {emoji}"


def write(seconds: int, done: list[str], seed: int) -> dict:
    """One finished story. RuntimeError when Gemini has no room or the result is not good enough: the next run tries again."""
    text = words(seconds, done, seed)
    return pictures({"title": title(text.get("title")), "idea": _clean(text.get("idea")), "lines": text["lines"], "seconds": seconds})
