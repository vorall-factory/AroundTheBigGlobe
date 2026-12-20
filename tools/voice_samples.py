"""One-off: every good English Kokoro voice reads the same travel line (files in samples/)."""
import os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from engine import voices
import numpy as np, wave
LINE = ("You can live in Medellin, Colombia, for less than your car payment back home. "
        "But before you pack your bags, here is what nobody tells you.")
VOICES = ["af_heart", "af_bella", "af_nicole", "af_aoede", "af_kore", "af_sarah", "af_nova", "af_sky",
          "am_michael", "am_fenrir", "am_puck", "am_echo", "am_eric", "am_liam", "am_onyx", "am_adam",
          "bm_george", "bm_fable", "bm_lewis", "bm_daniel", "bf_emma", "bf_isabella", "bf_alice", "bf_lily"]
os.makedirs("samples", exist_ok=True)
for v in VOICES:
    try:
        a = voices.speak(LINE, v, 0.95)
        w = f"samples/{v}.wav"
        with wave.open(w, "wb") as f:
            f.setnchannels(1); f.setsampwidth(2); f.setframerate(voices.SR)
            f.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes())
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", w, "-b:a", "128k", f"samples/{v}.mp3"], check=True)
        os.remove(w)
        print("ok", v)
    except Exception as e:
        print("FAILED", v, e)
