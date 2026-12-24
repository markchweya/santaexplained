# Popcorn Mystery: synthesise every screenplay line in its character's voice and time each word.
import json, re, sys, numpy as np, soundfile as sf
sys.path.insert(0, 'audio/pop'); from screenplay import SCRIPT
from kokoro_onnx import Kokoro
from faster_whisper import WhisperModel
k = Kokoro("models/kokoro-v1.0.onnx", "models/voices-v1.0.bin"); g = k.get_voice_style
VOICE = {'S': (0.55*g("bm_george") + 0.45*g("am_santa"), 0.9), 'N': (0.7*g("bf_lily") + 0.3*g("af_nova"), 1.0), 'M': (g("bm_daniel"), 0.98), 'A': (g("bf_emma"), 0.95)}
wm = WhisperModel("base.en", compute_type="int8"); SR = 24000
norm = lambda s: re.sub(r"[^a-z']", "", s.lower().replace("\u2019", "'"))
out = []
for i, (seq, shot, who, text) in enumerate(SCRIPT):
    v, sp = VOICE[who]; a, sr = k.create(text, voice=v, speed=sp, lang="en-gb"); a = a.astype(np.float32)
    nz = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0] - 1200): nz[-1] + 2400]
    sf.write(f"audio/pop/l{i:02d}.wav", a, SR)
    segs, _ = wm.transcribe(np.interp(np.arange(0, len(a), SR/16000), np.arange(len(a)), a).astype(np.float32), word_timestamps=True, language="en")
    ww = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]; m = []
    for w in ww:
        if w[0].startswith("-") and m: m[-1] = (m[-1][0] + w[0], m[-1][1], w[2])
        else: m.append(w)
    ww = m; script = text.split(); dur = len(a)/SR
    if len(ww) != len(script):
        s0 = ww[0][1] if ww else 0; e0 = ww[-1][2] if ww else dur; Lc = [len(norm(x)) + 1 for x in script]; c = np.cumsum([0] + Lc)/sum(Lc)
        ww = [(script[j], s0 + (e0 - s0)*c[j], s0 + (e0 - s0)*c[j+1]) for j in range(len(script))]; print(i, 'estimated')
    out.append(dict(i=i, seq=seq, shot=shot, who=who, text=text, dur=round(dur, 3), words=[dict(text=w, start=round(ww[j][1], 3), end=round(ww[j][2], 3), ph=k.tokenizer.phonemize(norm(w) or w, lang="en-gb")) for j, w in enumerate(script)]))
json.dump(out, open("web/pop/lines.json", "w"), ensure_ascii=False)
tot = sum(o['dur'] for o in out); print('lines', len(out), 'speech seconds', round(tot, 1), 'wpm', round(sum(len(o['words']) for o in out)/tot*60))
for s in range(1, 7): print(s, round(sum(o['dur'] for o in out if o['seq'] == s), 1))
