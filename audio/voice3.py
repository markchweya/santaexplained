# 24 Dec short voice (Why do some kernels never pop?): python audio/voice3.py [speed]  -> audio/ep3/*.wav, web/ep3/words.json, web/ep3/timing.json
import json, re, numpy as np, soundfile as sf, sys
from kokoro_onnx import Kokoro
from faster_whisper import WhisperModel
TEXTS = [
 "Why do a few popcorn kernels refuse to join the party?",
 "A kernel needs suitable moisture and a hull that can help contain pressure as it heats.",
 "If it has dried out too much, or the hull is damaged, it may not build the conditions needed for a proper pop.",
 "So it isn't simply being stubborn. Its little pressure system may not have worked. The successful ones have already made enough noise. Santa Explained.",
]
# seconds of picture before each line starts (PRE) and after it ends (POST), per shot
PRE  = [5.0, 2.8, 0.6, 3.6]
POST = [1.0, 0.9, 2.2, 3.2]
k = Kokoro("models/kokoro-v1.0.onnx","models/voices-v1.0.bin")
voice = 0.55*k.get_voice_style("bm_george") + 0.45*k.get_voice_style("am_santa")
wm = WhisperModel("base.en", compute_type="int8")
SR=24000; words=[]; clips=[]; SPEED=float(sys.argv[1]) if len(sys.argv)>1 else 0.97
norm=lambda s: re.sub(r"[^a-z']","",s.lower().replace("\u2019","'"))
for i,text in enumerate(TEXTS):
    a,sr = k.create(text, voice=voice, speed=SPEED, lang="en-gb")
    a = a.astype(np.float32); assert sr==SR
    sf.write(f"audio/ep3/line{i+1}.wav", a, SR)
    segs,_ = wm.transcribe(np.interp(np.arange(0,len(a),SR/16000),np.arange(len(a)),a).astype(np.float32), word_timestamps=True, language="en")
    ww=[(w.word.strip(),w.start,w.end) for s in segs for w in s.words]
    m=[]
    for w in ww:
        if w[0].startswith("-") and m: m[-1]=(m[-1][0]+w[0],m[-1][1],w[2])
        else: m.append(w)
    ww=m; script=text.split(); dur=len(a)/SR; ok=len(ww)==len(script)
    print(i+1, f"{dur:.2f}s", "aligned" if ok else f"MISMATCH {len(ww)} vs {len(script)}: "+" ".join(w[0] for w in ww))
    if not ok:
        s0=ww[0][1]; e0=ww[-1][2]; L=[len(norm(x))+1 for x in script]; c=np.cumsum([0]+L)/sum(L)
        ww=[(script[j], s0+(e0-s0)*c[j], s0+(e0-s0)*c[j+1]) for j in range(len(script))]
    for j,w in enumerate(script):
        words.append(dict(line=i+1, text=w, start=ww[j][1], end=ww[j][2], ph=k.tokenizer.phonemize(norm(w) or w, lang="en-gb")))
    clips.append(a)
d=[len(a)/SR for a in clips]; S=[]; L=[]; t=0.0
for i in range(len(TEXTS)):
    S.append(t); L.append(t+PRE[i]); t=L[i]+d[i]+POST[i]
T=dict(S=S, L=L, Lend=[L[i]+d[i] for i in range(len(d))], dur=round(t*24)/24)
total=np.zeros(int(SR*T['dur'])+SR, dtype=np.float32)
for i,a in enumerate(clips):
    s0=int(L[i]*SR); total[s0:s0+len(a)]+=a
for w in words: w['start']=round(w['start']+L[w['line']-1],3); w['end']=round(w['end']+L[w['line']-1],3)
sf.write("audio/ep3/voice.wav", total[:int(SR*T['dur'])], SR)
json.dump(words, open("web/ep3/words.json","w"), ensure_ascii=False, indent=0)
json.dump(T, open("web/ep3/timing.json","w"), indent=1); print(T); print("words", len(words), "wpm", round(len(words)/sum(d)*60))
