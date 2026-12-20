"""One-off: am_echo reads place names WITHOUT and WITH the pronunciation fix (files in samples/)."""
import os, subprocess, sys, wave
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
from engine import voices
LINES = {
 "colombia": "From Medellin and Cartagena to Bogota, Cali and Barranquilla, Colombia surprises people.",
 "mexico": "In Mexico, retirees love Guadalajara, Oaxaca, Merida, Queretaro, Puerto Vallarta and Lake Chapala.",
 "south_america": "Then Cuenca and Quito in Ecuador, Cusco, Puno and Lake Titicaca in Peru, and Montevideo.",
 "africa_asia": "Accra and Kumasi in Ghana, Kigali in Rwanda, Chiang Mai, Da Nang, Hoi An, Tbilisi and Kuala Lumpur.",
 "tribes": "We meet the Mursi, the Maasai, the Himba, the Mosuo, and the Uros of the floating islands.",
}
os.makedirs("samples", exist_ok=True)
def save(a, name):
    w = f"samples/{name}.wav"
    with wave.open(w, "wb") as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(voices.SR)
        f.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", w, "-b:a", "128k", f"samples/{name}.mp3"], check=True)
    os.remove(w)
gap = np.zeros(int(voices.SR * 1.2), np.float32)
before, after = [], []
for k, line in LINES.items():
    after.append(voices.speak(line, "am_echo", 0.95)); after.append(gap)
    real = voices.EXTRA_SOUNDS
    import engine.pronounce as p
    keep = p.LEXICON.copy(); p.LEXICON.clear()
    before.append(voices.speak(line, "am_echo", 0.95)); before.append(gap)
    p.LEXICON.update(keep)
    print("ok", k)
save(np.concatenate(before), "1 BEFORE - am_echo without the fix")
save(np.concatenate(after), "2 AFTER - am_echo with the fix")
