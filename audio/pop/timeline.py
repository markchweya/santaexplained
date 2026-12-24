# Popcorn Mystery: place every recorded line on the film's timeline (pauses for the physical action beats) and write the voice track.
import json, numpy as np, soundfile as sf
LINES = json.load(open('web/pop/lines.json')); SR = 24000
PRE = {0: 6.2, 2: 3.4, 3: 1.6, 8: 2.2, 12: 3.0, 14: 2.8, 19: 1.6, 22: 2.2, 26: 2.0, 31: 1.2, 35: 2.4, 37: 2.8, 39: 1.2, 40: 3.2, 44: 1.6, 52: 1.2, 53: 4.4,
       55: 1.6, 56: 1.0, 57: 0.8, 60: 3.2, 61: 2.6, 64: 2.4, 65: 2.2, 71: 2.8, 77: 4.2, 81: 5.5, 85: 1.6, 86: 0.7, 87: 4.6}
POST_END = 4.0
t = 0.0; words = []; out = []
for i, l in enumerate(LINES):
    prev = LINES[i-1] if i else None
    gap = PRE.get(i, 0.95 if prev and (prev['seq'], prev['shot']) != (l['seq'], l['shot']) else 0.5 if prev and prev['who'] != l['who'] else 0.38)
    t += gap; l['start'] = round(t, 3); l['end'] = round(t + l['dur'], 3); l['pre'] = gap
    for w in l['words']: words.append(dict(line=i, who=l['who'], text=w['text'], start=round(t + w['start'], 3), end=round(t + w['end'], 3), ph=w['ph']))
    out.append({k: l[k] for k in ('i', 'seq', 'shot', 'who', 'text', 'start', 'end', 'pre')}); t += l['dur']
dur = round((t + POST_END) * 24) / 24
voice = np.zeros(int(SR * dur) + SR, dtype=np.float32); who = {k: np.zeros_like(voice) for k in 'SNMA'}
for i, l in enumerate(LINES):
    a, _ = sf.read(f"audio/pop/l{i:02d}.wav", dtype='float32'); s0 = int(l['start'] * SR); a = a / max(0.05, np.abs(a).max()) * (0.8 if l['who'] == 'S' else 0.72)
    if l['seq'] == 6 and l['shot'] in 'CD': a = a * 0.8
    voice[s0:s0 + len(a)] += a
sf.write('audio/pop/voice.wav', voice[:int(SR * dur)], SR)
shots = []
for l in out:
    if not shots or (shots[-1]['seq'], shots[-1]['shot']) != (l['seq'], l['shot']): shots.append(dict(seq=l['seq'], shot=l['shot'], start=round(l['start'] - l['pre'], 3), first=l['i']))
json.dump(dict(dur=dur, lines=out, shots=shots), open('web/pop/timing.json', 'w')); json.dump(words, open('web/pop/words.json', 'w'), ensure_ascii=False)
print('duration', dur, 'min', round(dur / 60, 2), 'frames', int(dur * 24)); print([(s['seq'], s['shot'], s['start']) for s in shots])
