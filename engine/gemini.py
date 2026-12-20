"""Gemini (free tier) JSON helper with model fallbacks and retries."""
from __future__ import annotations

import json
import os
import time

import requests

URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"


def ask(prompt: str, model: str = "gemini-flash-latest", temperature: float = 1.0) -> dict | None:
    key = os.environ.get("GEMINI_API_KEY")
    if not key:
        return None
    errors = []
    for m in dict.fromkeys([model, "gemini-flash-latest", "gemini-flash-lite-latest", "gemini-pro-latest"]):
        last = None
        for attempt in range(4):
            try:
                r = requests.post(URL.format(model=m), params={"key": key}, timeout=300, json={
                    "contents": [{"parts": [{"text": prompt}]}],
                    "generationConfig": {"responseMimeType": "application/json", "temperature": temperature,
                                         "maxOutputTokens": 32768},
                })
                if r.status_code == 404:
                    last = f"{m}: 404"
                    break
                if r.status_code in (429, 500, 502, 503, 504) and attempt < 3:
                    last = f"{m}: {r.status_code}"
                    time.sleep(20 * (attempt + 1))
                    continue
                r.raise_for_status()
                print(f"[gemini] {m}: answered", flush=True)
                return json.loads(r.json()["candidates"][0]["content"]["parts"][0]["text"])
            except requests.exceptions.RequestException as e:   # timeout / dropped connection
                last = f"{m}: {e}".replace(key, "***")
                if attempt < 3:
                    time.sleep(30 * (attempt + 1))      # Google busy: wait, then try the same model again
                    continue
                break
            except Exception as e:
                print(f"[gemini] {m}: retry ({str(e)[:80]})", flush=True)
                last = f"{m}: {e}".replace(key, "***")
                if attempt < 3 and "JSON" in str(e):
                    continue          # truncated/invalid JSON: ask again
                break
        errors.append(last)
    print("[gemini] failed:", " | ".join(e for e in errors if e))
    return None


def research(topic: dict, model: str = "gemini-flash-latest") -> str:
    """Fact notes for today's topic, checked with Google Search (Gemini grounding), so costs, visas and facts are
    current. Returns plain text, or "" if search is unavailable (the writer then keeps numbers general). Never raises."""
    key = os.environ.get("GEMINI_API_KEY")
    if not key or not isinstance(topic, dict):
        return ""
    q = (f"Research notes for a YouTube travel video: \"{topic.get('topic', '')}\" - {topic.get('angle', '')}\n"
         "Search the web and list the key facts a viewer needs, as short bullet points, with sources' years:\n"
         "- for each place: where it is, typical monthly costs in US dollars (rent, food, transport, healthcare), "
         "visa or residency options for Americans in simple words, safety, climate, healthcare quality;\n"
         "- if the topic is about a specific group of people (retirees, families, Black travellers, women...): what "
         "people from that group report, programs made for them, communities that exist;\n"
         "- for tribes and cultures: where they live, population, customs and the reasons behind them, current "
         "situation, laws protecting them.\nOnly facts found in sources. Keep it under 700 words.")
    for m in dict.fromkeys([model, "gemini-flash-latest", "gemini-flash-lite-latest"]):
        try:
            for attempt in range(4):                    # Google Search has a per-minute limit: wait and try again
                r = requests.post(URL.format(model=m), params={"key": key}, timeout=180, json={
                    "contents": [{"parts": [{"text": q}]}],
                    "tools": [{"google_search": {}}],
                    "generationConfig": {"temperature": 0.3, "maxOutputTokens": 4096}})
                if r.status_code not in (429, 500, 503) or attempt == 3:
                    break
                print(f"[research] {m}: busy ({r.status_code}) - waiting {30 * (attempt + 1)} s")
                time.sleep(30 * (attempt + 1))
            if r.status_code in (404, 400):
                print(f"[research] {m}: {r.status_code} {r.text[:200]}")
                continue
            r.raise_for_status()
            parts = r.json()["candidates"][0]["content"]["parts"]
            text = "\n".join(p.get("text", "") for p in parts).strip()
            if len(text) > 200:
                print(f"[research] {m}: {len(text.split())} words of fact notes from Google Search")
                return text[:6000]
        except Exception as e:
            print(f"[research] {m}: skipped ({str(e)[:100]})".replace(key, "***"))
    return ""


def look(prompt: str, images: list[bytes], model: str = "gemini-flash-latest") -> dict | None:
    """Gemini LOOKS at pictures (JPEG bytes) and answers in JSON. None if it can't answer. Never raises."""
    import base64
    key = os.environ.get("GEMINI_API_KEY")
    if not key or not images:
        return None
    parts = [{"text": prompt}]
    for i, b in enumerate(images):
        parts.append({"text": f"PICTURE {i}:"})
        parts.append({"inline_data": {"mime_type": "image/jpeg", "data": base64.b64encode(b).decode()}})
    for m in dict.fromkeys([model, "gemini-flash-latest", "gemini-flash-lite-latest"]):
        for attempt in range(3):
            try:
                r = requests.post(URL.format(model=m), params={"key": key}, timeout=180, json={
                    "contents": [{"parts": parts}],
                    "generationConfig": {"responseMimeType": "application/json", "temperature": 0.1,
                                         "maxOutputTokens": 8192}})
                if r.status_code == 404:
                    break
                if r.status_code in (429, 500, 502, 503, 504):
                    time.sleep(15 * (attempt + 1))
                    continue
                r.raise_for_status()
                return json.loads(r.json()["candidates"][0]["content"]["parts"][0]["text"])
            except Exception as e:
                print(f"[look] {m}: {str(e)[:100]}".replace(key, "***"))
                time.sleep(5)
    return None
