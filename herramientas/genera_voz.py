# Genera arte/voz/*.mp3 a partir de un guion «clave|texto» con Supertonic 3 (pip install supertonic soundfile).
# Uso: python genera_voz.py guion.txt carpeta voz [parte partes]. Se salta lo que ya está hecho y no ha cambiado.
import sys, os, json, hashlib, numpy as np, soundfile as sf
from supertonic import TTS
# Nombres que la voz leería mal
SUENA = {'Joule': 'Yul', 'Brayton': 'Bréiton', 'Boyle': 'Boil', 'van der Waals': 'fan der Vals', 'Van der Waals': 'Fan der Vals', 'Kwong': 'Cuong', 'Mollier': 'Molié', 'Mach': 'Mac', 'Rankine': 'Ránkin', 'Le Chatelier': 'Le Shatelié', 'Dalton': 'Dálton', 'Kelvin': 'Kélvin'}
guion, carpeta, voz = sys.argv[1:4]; k, n = (int(x) for x in (sys.argv[4:6] or (0, 1)))
t = TTS(auto_download=True, intra_op_num_threads=1); est = t.get_voice_style(voice_name=voz)
for i, l in enumerate(x for x in open(guion, encoding='utf8').read().split('\n') if '|' in x):
    if i % n != k: continue
    clave, texto = l.split('|', 1)
    for a, b in SUENA.items(): texto = texto.replace(a, b)
    f = f"{carpeta}/{clave.replace('/', '_')}.mp3"; h = hashlib.sha1((voz + texto).encode()).hexdigest()[:10]; m = f"{carpeta}/.{os.path.basename(f)}.h"
    if os.path.exists(f) and os.path.exists(m) and open(m).read() == h: continue
    w, d = t.synthesize(texto, voice_style=est, lang='es', total_steps=12, speed=0.98); w = np.asarray(w).reshape(-1)[: int(float(np.asarray(d).reshape(-1)[0]) * t.sample_rate)]
    w = w / max(1e-6, np.abs(w).max()) * 0.9; sf.write(f, w, t.sample_rate, format='MP3', subtype='MPEG_LAYER_III', bitrate_mode='VARIABLE', compression_level=0.6); open(m, 'w').write(h); print(clave, round(len(w) / t.sample_rate, 1), flush=True)
