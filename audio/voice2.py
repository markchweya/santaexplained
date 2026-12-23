# Episode 2 voice: python audio/voice2.py [speed]  -> audio/ep2/*.wav, web/ep2/words.json, web/ep2/timing.json
import json, re, numpy as np, soundfile as sf, sys
from kokoro_onnx import Kokoro
from faster_whisper import WhisperModel
TEXTS = [
 "Why are so many roads black? Did somebody forget to order the other colours?",
 "Many roads are made from asphalt: a mixture of stones, sand, and a sticky binder called bitumen.",
 "Those stones help carry the load. The bitumen coats them and helps hold the mixture together.",
 "And here's the answer: bitumen is naturally very dark. When it coats the stones, fresh asphalt looks almost black.",
 "So the colour comes from the material itself. The road hasn't simply been painted black.",
 "During construction, a roller compacts the mixture into a firm surface. Its dark colour isn't added by the roller.",
 "But roads aren't all black. Some use concrete, and older asphalt often looks greyer as it weathers and more stone becomes visible.",
 "Dark asphalt also absorbs plenty of sunlight, which helps it heat up. That's one reason summer roads can feel so hot.",
 "So, black roads: mostly a materials story. My red suit, however, was absolutely a fashion decision.",
 "Next: why is the sky blue? Santa Explained.",
]
# seconds of picture before each line starts (PRE) and after it ends (POST), per shot
PRE  = [2.3, 0.9, 0.5, 0.25, 0.5, 0.5, 1.2, 0.5, 0.5, 0.45]
POST = [0.9, 0.5, 0.35, 1.9, 1.7, 0.6, 0.7, 0.9, 1.9, 4.2]
k = Kokoro("models/kokoro-v1.0.onnx","models/voices-v1.0.bin")
voice = 0.55*k.get_voice_style("bm_george") + 0.45*k.get_voice_style("am_santa")
wm = WhisperModel("base.en", compute_type="int8")
SR=24000; words=[]; clips=[]; SPEED=float(sys.argv[1]) if len(sys.argv)>1 else 0.97
norm=lambda s: re.sub(r"[^a-z']","",s.lower().replace("\u2019","'"))
for i,text in enumerate(TEXTS):
    a,sr = k.create(text, voice=voice, speed=SPEED, lang="en-gb")
    a = a.astype(np.float32); assert sr==SR
    sf.write(f"audio/ep2/line{i+1}.wav", a, SR)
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
sf.write("audio/ep2/voice.wav", total[:int(SR*T['dur'])], SR)
json.dump(words, open("web/ep2/words.json","w"), ensure_ascii=False, indent=0)
json.dump(T, open("web/ep2/timing.json","w"), indent=1); print(T); print("words", len(words), "wpm", round(len(words)/sum(d)*60))
