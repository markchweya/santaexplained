# Long-film dialogue pipeline. Usage: python audio/film.py <dir> voice | time
# audio/<dir>/screenplay.py supplies SCRIPT [(seq, shot, speaker, text)], VOICES {speaker: ([(voice, weight)], speed)}, PRE {line: pause before}, POST_END.
import json, re, sys, importlib.util, numpy as np, soundfile as sf
D = sys.argv[1]; spec = importlib.util.spec_from_file_location('sp', f'audio/{D}/screenplay.py'); SP = importlib.util.module_from_spec(spec); spec.loader.exec_module(SP)
SR = 24000
if sys.argv[2] == 'voice':
    from kokoro_onnx import Kokoro
    from faster_whisper import WhisperModel
    k = Kokoro("models/kokoro-v1.0.onnx", "models/voices-v1.0.bin"); g = k.get_voice_style
    VOICE = {w: (sum(wt * g(n) for n, wt in mixv), sp) for w, (mixv, sp) in SP.VOICES.items()}
    wm = WhisperModel("base.en", compute_type="int8"); norm = lambda s: re.sub(r"[^a-z']", "", s.lower().replace("\u2019", "'")); out = []
    for i, (seq, shot, who, text, *_) in enumerate(SP.SCRIPT):
        v, sp = VOICE[who]; a, sr = k.create(text, voice=v, speed=sp, lang="en-gb"); a = a.astype(np.float32)
        nz = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0] - 1200): nz[-1] + 2400]; sf.write(f"audio/{D}/l{i:02d}.wav", a, SR)
        segs, _ = wm.transcribe(np.interp(np.arange(0, len(a), SR/16000), np.arange(len(a)), a).astype(np.float32), word_timestamps=True, language="en")
        ww = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]; m = []
        for w in ww:
            if w[0].startswith("-") and m: m[-1] = (m[-1][0] + w[0], m[-1][1], w[2])
            else: m.append(w)
        ww = m; script = text.split(); dur = len(a)/SR
        if len(ww) != len(script):
            s0 = ww[0][1] if ww else 0; e0 = ww[-1][2] if ww else dur; Lc = [len(norm(x)) + 1 for x in script]; c = np.cumsum([0] + Lc)/sum(Lc)
            ww = [(script[j], s0 + (e0 - s0)*c[j], s0 + (e0 - s0)*c[j+1]) for j in range(len(script))]
        out.append(dict(i=i, seq=seq, shot=shot, who=who, text=text, dur=round(dur, 3), words=[dict(text=w, start=round(ww[j][1], 3), end=round(ww[j][2], 3), ph=k.tokenizer.phonemize(norm(w) or w, lang="en-gb")) for j, w in enumerate(script)]))
    json.dump(out, open(f"web/{D}/lines.json", "w"), ensure_ascii=False)
    tot = sum(o['dur'] for o in out); print('lines', len(out), 'words', sum(len(o['words']) for o in out), 'speech seconds', round(tot, 1))
else:
    LINES = json.load(open(f'web/{D}/lines.json')); PRE = dict(getattr(SP, 'PRE', {})); PRE.update({i: e[4] for i, e in enumerate(SP.SCRIPT) if len(e) > 4}); t = 0.0; words = []; out = []
    for i, l in enumerate(LINES):
        prev = LINES[i-1] if i else None
        gap = PRE.get(i, 1.3 if prev and (prev['seq'], prev['shot']) != (l['seq'], l['shot']) else 0.55 if prev and prev['who'] != l['who'] else 0.4)
        t += gap; l['start'] = round(t, 3); l['end'] = round(t + l['dur'], 3); l['pre'] = gap
        for w in l['words']: words.append(dict(line=i, who=l['who'], text=w['text'], start=round(t + w['start'], 3), end=round(t + w['end'], 3), ph=w['ph']))
        out.append({k: l[k] for k in ('i', 'seq', 'shot', 'who', 'text', 'start', 'end', 'pre')}); t += l['dur']
    dur = round((t + getattr(SP, 'POST_END', 4.0)) * 24) / 24; voice = np.zeros(int(SR * dur) + SR, dtype=np.float32)
    for i, l in enumerate(LINES):
        a, _ = sf.read(f"audio/{D}/l{i:02d}.wav", dtype='float32'); s0 = int(l['start'] * SR); a = a / max(0.05, np.abs(a).max()) * (0.8 if l['who'] == 'S' else 0.72); voice[s0:s0 + len(a)] += a
    sf.write(f'audio/{D}/voice.wav', voice[:int(SR * dur)], SR); shots = []
    for l in out:
        if not shots or (shots[-1]['seq'], shots[-1]['shot']) != (l['seq'], l['shot']): shots.append(dict(seq=l['seq'], shot=l['shot'], start=round(l['start'] - l['pre'], 3), first=l['i']))
    shots[0]['start'] = 0
    json.dump(dict(dur=dur, lines=out, shots=shots), open(f'web/{D}/timing.json', 'w')); json.dump(words, open(f'web/{D}/words.json', 'w'), ensure_ascii=False)
    print('duration', dur, 'min', round(dur / 60, 2), 'frames', int(dur * 24)); print([(f"{s['seq']}{s['shot']}", s['start'], s['first']) for s in shots])
