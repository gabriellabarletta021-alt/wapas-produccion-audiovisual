"""Genera las voces del reel 12 con ElevenLabs a partir de ../guion.json.

  python3 generar.py guia               → voz/guia/        voces PROVISIONALES (plan gratuito, no comerciales): solo para montar
  python3 generar.py definitivas        → voz/definitivas/ voces colombianas del guion (requiere plan de pago con licencia comercial)
  Opciones: --solo 03   --toma 2   --alternativa
La clave se lee de ELEVENLABS_API_KEY. Guarda el audio y, al lado, un .json con el segundo de cada letra.
También sirve una grabación propia: se deja en voz/definitivas/ con el mismo nombre (mp3, wav o m4a) y manda sobre la guía.
"""
import base64, json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
A = os.path.dirname(os.path.abspath(__file__)); G = json.load(open(A + '/../guion.json'))
tipo = sys.argv[1]; os.makedirs(f"{A}/{tipo}", exist_ok=True); arg = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
solo, toma = arg('--solo'), int(arg('--toma', 1))

def una(l):
    v = G['voces']['narrador']; v = v['alternativa'] if '--alternativa' in sys.argv else v[tipo[:-1] if tipo == 'definitivas' else 'guia']
    cuerpo = json.dumps({'text': l['actuacion'], 'model_id': 'eleven_v3', 'language_code': 'es', 'voice_settings': {'stability': .5, 'similarity_boost': .75, 'speed': G.get('velocidad', 1)}, 'seed': 100 + toma}).encode()
    r = subprocess.run(['curl', '-s', '-m', '100', '-X', 'POST', f"https://api.elevenlabs.io/v1/text-to-speech/{v['id']}/with-timestamps?output_format=mp3_44100_128",
                        '-H', 'xi-api-key: ' + os.environ.get('ELEVENLABS_API_KEY', 'x'), '-H', 'content-type: application/json', '-d', '@-'], input=cuerpo, capture_output=True).stdout
    try: d = json.loads(r)
    except ValueError: return f"{l['id']}: sin respuesta {r[:120]}"
    if 'audio_base64' not in d: return f"{l['id']}: {d.get('detail', d)}"
    b = f"{A}/{tipo}/{l['id']}"; open(b + '.mp3', 'wb').write(base64.b64decode(d['audio_base64']))
    q = d['alignment']; json.dump({'voz': v['nombre'], 'letras': q['characters'], 'inicio': q['character_start_times_seconds'], 'fin': q['character_end_times_seconds']}, open(b + '.json', 'w'), ensure_ascii=False)
    return f"{l['id']}: {v['nombre']} {q['character_end_times_seconds'][-1]:.2f} s"

with ThreadPoolExecutor(int(arg("--a-la-vez", 2))) as x:
    for r in x.map(una, [l for l in G['lineas'] if (not solo or l["id"] == solo) and ("--faltantes" not in sys.argv or not os.path.exists(f"{A}/{tipo}/{l['id']}.mp3"))]): print(r)
