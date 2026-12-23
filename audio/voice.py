import json, re, numpy as np, soundfile as sf, sys
from kokoro_onnx import Kokoro
from faster_whisper import WhisperModel
TEXTS = [
 "Ever wondered why the sky sometimes drops snow instead of rain? Let's look inside a cloud!",
 "Inside very cold clouds, water vapour can turn directly into tiny ice crystals. That's how a snowflake begins.",
 "More water vapour joins the crystal as it falls. Its six-sided structure helps it grow those beautiful branches.",
 "If the air below stays cold enough, snow reaches the ground. Through a deep enough layer of warmer air, it melts into rain.",
 "And snow isn't just European! It falls in parts of Africa, Asia, the Americas, Australia\u2014and, of course, Antarctica.",
 "Higher places are often colder. So are places nearer the poles. But snow also needs moisture in the air.",
 "So snow needs the right conditions\u2014not a European address. Although my boots do appreciate a proper snowy entrance.",
 "Next question: why are roads black? I'm Santa, and this is Santa Explained.",
]
k = Kokoro("models/kokoro-v1.0.onnx","models/voices-v1.0.bin")
voice = 0.55*k.get_voice_style("bm_george") + 0.45*k.get_voice_style("am_santa")
wm = WhisperModel("base.en", compute_type="int8")
SR=24000; words=[]; clips=[]; SPEED=float(sys.argv[1]) if len(sys.argv)>1 else 0.95
norm=lambda s: re.sub(r"[^a-z']","",s.lower().replace("\u2019","'"))
for i,text in enumerate(TEXTS):
    tts_text = text.replace("\u2014",", ")
    a,sr = k.create(tts_text, voice=voice, speed=SPEED, lang="en-gb")
    a = a.astype(np.float32); assert sr==SR
    sf.write(f"audio/line{i+1}.wav", a, SR)
    segs,_ = wm.transcribe(a if SR==16000 else np.interp(np.arange(0,len(a),SR/16000),np.arange(len(a)),a).astype(np.float32), word_timestamps=True, language="en")
    ww=[(w.word.strip(),w.start,w.end) for s in segs for w in s.words]
    m=[]
    for w in ww:
        if w[0].startswith("-") and m: m[-1]=(m[-1][0]+w[0],m[-1][1],w[2])
        else: m.append(w)
    ww=m
    script = text.replace("\u2014","\u2014 ").split()
    dur=len(a)/SR
    ok = len(ww)==len(script)
    print(i+1, f"{dur:.2f}s", "aligned" if ok else f"MISMATCH {len(ww)} vs {len(script)}: "+" ".join(w[0] for w in ww))
    if not ok:
        # fall back: proportional by letters over voiced span
        s0=ww[0][1]; e0=ww[-1][2]; L=[len(norm(x))+1 for x in script]; c=np.cumsum([0]+L)/sum(L)
        ww=[(script[j], s0+(e0-s0)*c[j], s0+(e0-s0)*c[j+1]) for j in range(len(script))]
    for j,w in enumerate(script):
        ph = k.tokenizer.phonemize(norm(w) or w, lang="en-gb")
        words.append(dict(line=i+1, text=w, start=ww[j][1], end=ww[j][2], ph=ph))
    clips.append(a)
d=[len(a)/SR for a in clips]; T={}; L=[0]*8
L[0]=0.5; T['cloud']=L[0]+d[0]+0.7; L[1]=T['cloud']+0.4; L[2]=L[1]+d[1]+0.65; T['desc']=L[2]+d[2]+0.15; T['s4']=T['desc']+1.5
L[3]=T['s4']+0.65; T['s5']=L[3]+d[3]+1.3; L[4]=T['s5']+0.3; T['s6']=L[4]+d[4]+0.7; L[5]=T['s6']+0.4; T['s7']=L[5]+d[5]+0.9
L[6]=T['s7']+0.3; T['s8']=L[6]+d[6]+1.2; L[7]=T['s8']+0.25; T['dur']=round((L[7]+d[7]+3.8)*24)/24
T['L']=L; T['Lend']=[L[i]+d[i] for i in range(8)]
total=np.zeros(int(SR*T['dur'])+SR, dtype=np.float32)
for i,a in enumerate(clips):
    s0=int(L[i]*SR); total[s0:s0+len(a)]+=a
for w in words: w['start']=round(w['start']+L[w['line']-1],3); w['end']=round(w['end']+L[w['line']-1],3)
sf.write("audio/voice.wav", total[:int(SR*T['dur'])], SR)
json.dump(words, open("web/words.json","w"), ensure_ascii=False, indent=0)
json.dump(T, open("web/timing.json","w"), indent=1); print(T)
