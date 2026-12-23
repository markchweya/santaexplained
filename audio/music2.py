# Episode 2 score, ambience and effects. Cue times come from web/ep2/cues.json and timing.json.
import json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
T=json.load(open('web/ep2/timing.json')); C=json.load(open('web/ep2/cues.json')); S=T['S']; LE=T['Lend']
SR=48000; DUR=T['dur']; N=int(SR*DUR); rng=np.random.default_rng(11)
L=np.zeros(N); R=np.zeros(N)
def add(sig,t,g=1.0,pan=0.0):
    s=int(t*SR); 
    if s>=N or s<0: return
    sig=sig[:N-s]; L[s:s+len(sig)]+=sig*g*(1-pan)/1; R[s:s+len(sig)]+=sig*g*(1+pan)/1
def f(n): return 440*2**((n-69)/12)
def lp(x,fc,o=2): return sosfilt(butter(o,fc,fs=SR,output='sos'),x)
def bp(x,a,b): return sosfilt(butter(2,[a,b],btype='band',fs=SR,output='sos'),x)
def pluck(n,d=1.6,bright=0.5):
    fr=f(n); p=int(SR/fr); buf=rng.uniform(-1,1,p); buf=lp(np.tile(buf,2),2000+6000*bright)[p:]; out=np.zeros(int(d*SR))
    for i in range(len(out)):
        out[i]=buf[i%p]; buf[i%p]=0.996*0.5*(buf[i%p]+buf[(i+1)%p])
    return out*np.exp(-np.arange(len(out))/SR*1.2)
def wind_note(n,d,vib=5):
    t=np.arange(int(d*SR))/SR; fr=f(n)*(1+0.004*np.sin(2*np.pi*vib*t)*np.minimum(1,t*2))
    ph=2*np.pi*np.cumsum(fr)/SR; x=np.sin(ph)+0.35*np.sin(2*ph)+0.12*np.sin(3*ph)+0.02*rng.normal(size=len(t))
    env=np.minimum(1,t/0.09)*np.minimum(1,(d-t)/0.18); return x*np.clip(env,0,1)
def bell(n,d=2.2):
    t=np.arange(int(d*SR))/SR; fr=f(n); return (np.sin(2*np.pi*fr*t)+0.5*np.sin(2*np.pi*fr*2.76*t)*np.exp(-t*4)+0.25*np.sin(2*np.pi*fr*5.4*t)*np.exp(-t*8))*np.exp(-t*2.4)
cache={}
def P(n,d=1.6):
    if (n,d) not in cache: cache[(n,d)]=pluck(n,d)
    return cache[(n,d)]

beat=60/100; bar=4*beat
chords=[[50,57,62,66],[47,54,59,62],[43,50,55,59],[45,52,57,61]]  # D Bm G A
mel=[[(0,78,1),(1.5,81,1),(3,83,1)],[(0,78,2),(2.5,74,1.5)],[(0,79,1.5),(2,83,1),(3,86,1)],[(0,85,1.5),(2,81,2)]]
def intensity(t):
    if t<S[1]: return 0.85
    if t<S[2]: return 0.55
    if t<C['tAnswer']: return 0.32
    if t<S[4]: return 0.6
    if t<S[5]: return 0.5
    if t<S[6]: return 0.38
    if t<S[7]: return 0.55
    if t<S[8]: return 0.45
    if t<C['tSmooth']: return 0.7
    if t<C['tChuckle']+1.2: return 0.3     # space for the joke
    return 0.8
t=0.25; b=0; end=C['tEndCut']-0.2
while t<end:
    c=chords[(b//2)%4]; I=intensity(t)
    for k in range(8):
        tt=t+k*beat/2
        if I<0.4 and k%2: continue
        note=c[[0,2,1,3,2,3,1,2][k]]+12
        add(P(note),tt,0.15*I,pan=[-0.3,0.3][k%2])
    if b%2==0: add(P(c[0],2.4),t,0.2*I)
    if I>=0.55 and b%2==0:
        for (bt,n,d) in mel[(b//2)%4]: add(wind_note(n-12,d*beat),t+bt*beat,0.05*I,pan=0.15)
    if I<0.4 and b%2==0:
        for n in c[1:]: add(wind_note(n+12,bar*1.9,3),t,0.014)
    if b%4==0 and I>=0.6: add(bell(c[3]+12),t,0.035,pan=-0.4)
    t+=bar; b+=1
tt=np.arange(N)/SR
def lin(d): return np.arange(int(d*SR))/SR
def noise(d): return rng.normal(size=int(d*SR))
# gentle resolution on the answer; warm pad under the heat shot
for i,n in enumerate([74,78,81,86]): add(bell(n,2.4),C['tAnswer']-0.1+i*0.12,0.045,pan=-0.3+i*0.2)
for n in [62,66,69]: add(wind_note(n,C['tHeatCut']-S[7]-0.3,3),S[7]+0.2,0.02)
# boot step on asphalt
x=lin(0.3); step=(np.sin(2*np.pi*(95*np.exp(-x*14)+48)*x)*np.exp(-x*17)+0.5*bp(noise(0.3),700,3800)*np.exp(-x*32))
add(step,C['tStep'],0.55)
# sample pickup (soft gritty scrape) and placement (gritty tap on the metal tray)
x=lin(0.22); add(bp(noise(0.22),1500,7000)*np.sin(np.pi*x/0.22)**2,C['tGrip']+0.12,0.07,pan=0.3)
x=lin(0.5); tap=bp(noise(0.5),1800,8000)*np.exp(-x*45)+0.5*(np.sin(2*np.pi*1730*x)+0.6*np.sin(2*np.pi*2610*x)+0.4*np.sin(2*np.pi*4150*x))*np.exp(-x*16)+0.4*np.sin(2*np.pi*160*x)*np.exp(-x*30)
add(tap,C['tPlace'],0.16,pan=0.3)
# cutaway material sounds: small pebble ticks as particles appear, soft swell for the coating
for i in range(26):
    x=lin(0.06); add(bp(noise(0.06),1200+rng.uniform(0,2500),6500)*np.exp(-x*90),S[2]+0.2+rng.uniform(0,2.4),0.05*rng.uniform(0.4,1),pan=rng.uniform(-0.6,0.6))
d=LE[2]+0.2-C['tCoat']; x=lin(d); add(lp(noise(d),500)*np.sin(np.pi*x/d)**2,C['tCoat'],0.25)
# load arrow: one soft low thump
x=lin(0.4); add(np.sin(2*np.pi*(70*np.exp(-x*8)+42)*x)*np.exp(-x*9),S[2]+0.95,0.22)
# miniature roller: quiet mechanical rumble and granular compression
a,b_=C['rollA'],C['rollB']; d=b_-a+0.6; x=lin(d); env=np.clip(x/0.5,0,1)*np.clip((d-x)/0.6,0,1)
rum=(np.sin(2*np.pi*46*x)+0.5*np.sin(2*np.pi*92*x+0.4)+0.3*np.sin(2*np.pi*138*x))*(1+0.25*np.sin(2*np.pi*11*x))*0.5+lp(noise(d),160)*1.5
grit=np.zeros(len(x)); nz=noise(d)
for _ in range(int(d*42)):
    p=int(rng.uniform(0,len(x)-900)); w=int(rng.uniform(0.004,0.016)*SR); grit[p:p+w]+=rng.uniform(0.3,1)
add(rum*env,a-0.1,0.055); add(bp(nz*grit,1100,6000)*env,a-0.1,0.06,pan=0.1)
# coat smoothing swish
x=lin(0.55); add(lp(bp(noise(0.55),500,2600),2200)*np.sin(np.pi*x/0.55)**2,C['tSmooth']+0.25,0.05)
# closing signature
e=C['tEndCut']
for i,n in enumerate([74,78,81,86]): add(bell(n,3),e+i*0.2,0.085,pan=-0.3+i*0.2); add(P(n,2.4),e+i*0.2,0.19)
for n in [62,66,69,74,78]: add(bell(n,3.2),e+1.0,0.05); add(P(n-12,2.4),e+1.0,0.13)
music=np.stack([L,R],1)
# street ambience: light breeze, faint town bed, occasional restrained birdsong
nz=rng.normal(size=N); gust=0.6+0.4*np.sin(2*np.pi*0.09*tt)+0.2*np.sin(2*np.pi*0.23*tt+1)
breeze=lp(bp(nz,200,1200),900)*gust*0.05; town=lp(rng.normal(size=N),180)*0.05*(0.8+0.2*np.sin(2*np.pi*0.05*tt))
birds=np.zeros(N)
def chirp(f0,f1,d):
    x=lin(d); fr=f0+(f1-f0)*x/d; return np.sin(2*np.pi*np.cumsum(fr)/SR)*np.sin(np.pi*x/d)**2
tb=1.8
while tb<DUR-3:
    k=rng.integers(2,5); f0=rng.uniform(2600,4200); g=rng.uniform(0.004,0.011)
    for i in range(k):
        c=chirp(f0*rng.uniform(0.95,1.1),f0*rng.uniform(1.15,1.5),rng.uniform(0.06,0.11)); s=int((tb+i*0.16)*SR)
        if s+len(c)<N: birds[s:s+len(c)]+=c*g
    tb+=rng.uniform(3.5,7.5)
def gate(segs,fade=0.4):
    g=np.zeros(N)
    for a,b_,lvl in segs: g+=lvl*np.clip((tt-a)/fade,0,1)*np.clip((b_-tt)/fade,0,1)
    return g
street=gate([(-1,S[2]+0.2,1),(C['tMatch']-0.2,S[5]+0.2,1),(S[6]-0.2,999,1)])
room=lp(rng.normal(size=N),1800)*0.008*(1-np.clip(street,0,1))
amb=(breeze+town)*street; amb=np.stack([amb+birds*street*(0.6)+room,np.roll(amb,1700)+np.roll(birds,300)*street+room],1)
# voice + ducking
v,sr=sf.read('audio/ep2/voice.wav'); v=resample_poly(v,SR//sr,1)[:N]; v=np.pad(v,(0,N-len(v)))
v=v/np.max(np.abs(v))*0.89
env=np.maximum(lp(np.abs(v),4),0)**0.5; env=env/env.max(); duck=lp(1-0.64*np.clip(env*2.2,0,1),3)
mix=music*duck[:,None]*0.9+amb+np.stack([v,v],1)
fade=np.clip((DUR-tt)/1.2,0,1)*np.clip(tt/0.3,0,1); mix*=fade[:,None]
mix=np.tanh(mix*1.1)/np.tanh(1.1)*0.97
sf.write('audio/ep2/mix.wav',mix,SR)
print('peak',np.abs(mix).max(),'voice rms',np.sqrt((v**2).mean()),'music rms',np.sqrt((music**2).mean()),'amb rms',np.sqrt((amb**2).mean()),'sr',sr,'voice dur',len(v)/SR)
