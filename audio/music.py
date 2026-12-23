import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
SR=48000; DUR=73.125; N=int(SR*DUR); rng=np.random.default_rng(7)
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
beat=60/96; bar=4*beat
chords=[[48,55,60,64],[45,52,57,60],[41,48,53,57],[43,50,55,59]]  # C Am F G
mel=[[(0,76,1.5),(2,79,1),(3,81,1)],[(0,76,2),(2.5,72,1.5)],[(0,77,1.5),(2,81,1),(3,84,1)],[(0,83,1.5),(2,79,2)]]
def intensity(t):
    if t<7.450666666666667: return 0.8
    if t<26.278666666666666: return 0.35
    if t<36.27133333333333: return 0.6
    if t<45.80466666666666: return 1.0
    if t<54.27266666666666: return 0.5
    if t<63.75133333333333: return 0.7
    return 0.85
t=0.0; b=0
while t<68.31333333333332:
    c=chords[(b//2)%4]; I=intensity(t)
    for k in range(8):
        tt=t+k*beat/2
        if I<0.4 and k%2: continue
        note=c[[0,2,1,3,2,3,1,2][k]]+12
        add(P(note),tt,0.16*I,pan=[-0.3,0.3][k%2])
    if b%2==0: add(P(c[0]-0 ,2.4),t,0.2*I)
    if I>=0.6 and b%2==0:
        for (bt,n,d) in mel[(b//2)%4]: add(wind_note(n-12,d*beat),t+bt*beat,0.055*I,pan=0.15)
    if I>=0.95:
        for n in c[1:]: add(wind_note(n+12,bar*0.95,4),t,0.018)
    if I<0.4 and b%2==0:
        for n in c[1:]: add(wind_note(n+12,bar*1.9,3),t,0.016)
        add(bell(c[2]+24),t+beat*2,0.03,pan=0.4)
    if b%4==0 and I>=0.6: add(bell(c[3]+12),t,0.04,pan=-0.4)
    t+=bar; b+=1
# shimmer into the cloud
for i,n in enumerate([84,88,91,96,100,103]): add(bell(n,1.8),7.250666666666667+i*0.09,0.045,pan=-0.5+i*0.2)
# landscape whooshes
def whoosh(d=0.5):
    x=rng.normal(size=int(d*SR)); t_=np.linspace(0,1,len(x)); return bp(x,500,3500)*np.sin(np.pi*t_)**2
for tc in [40.031, 40.871, 41.701, 42.531, 43.391, 44.651, 48.182, 50.199]: add(whoosh(),tc-0.25,0.05)
# snow -> rain accent
t_=np.arange(int(0.35*SR))/SR; add(np.sin(2*np.pi*(1400*np.exp(-t_*9)+500)*t_)*np.exp(-t_*9),33.669,0.09); add(bell(96,1.0),33.669,0.03)
# snow crunch on the boot landing
def crunch(d=0.38):
    n=int(d*SR); x=rng.normal(size=n); g=np.zeros(n)
    for _ in range(70):
        p=int(rng.uniform(0,0.8)*n); w=int(rng.uniform(0.003,0.02)*SR); g[p:p+w]+=rng.uniform(0.3,1)
    env=np.exp(-np.arange(n)/SR*7); return (bp(x*g,900,6500)+0.6*lp(x,220)*np.exp(-np.arange(n)/SR*14))*env
add(crunch(),61.003,0.5); add(crunch(0.2),61.003+1.7,0.14)
# closing signature
for i,n in enumerate([72,76,79,84]): add(bell(n,3),69.41333333333331+i*0.2,0.09,pan=-0.3+i*0.2); add(P(n,2.4),69.41333333333331+i*0.2,0.2)
for n in [60,64,67,72,76]: add(bell(n,3.2),70.41333333333331,0.05); add(P(n-12,2.4),70.41333333333331,0.14)
music=np.stack([L,R],1)
# ambience: wind per location
tt=np.arange(N)/SR; nz=rng.normal(size=N)
gust=0.6+0.4*np.sin(2*np.pi*0.11*tt)+0.25*np.sin(2*np.pi*0.27*tt+1)
wind=lp(bp(nz,150,900),700)*gust
def gate(segs,fade=0.5):
    g=np.zeros(N)
    for a,b_,lvl in segs: g+=lvl*np.clip((tt-a)/fade,0,1)*np.clip((b_-tt)/fade,0,1)
    return g
amb=wind*gate([(-1,7.650666666666667,1),(26.278666666666666,40.031,1),(44.651,46.004666666666665,0.8),(45.80466666666666,54.47266666666666,0.35),(54.27266666666666,99,1)])*0.16
air=lp(nz,2500)*0.012*gate([(7.350666666666667,26.478666666666665,1)])+lp(bp(rng.normal(size=N),300,2500),1500)*0.03*gate([(40.031,44.651,1)])
amb=np.stack([amb+air,np.roll(amb,2000)+air],1)
# voice + ducking
v,sr=sf.read('audio/voice.wav'); v=resample_poly(v,2,1)[:N]; v=np.pad(v,(0,N-len(v)))
v=v/np.max(np.abs(v))*0.89
env=np.maximum(lp(np.abs(v),4),0)**0.5; env=env/env.max(); duck=1-0.62*np.clip(env*2.2,0,1)
duck=lp(duck,3)
mix=music*duck[:,None]*0.9+amb+np.stack([v,v],1)
fade=np.clip((DUR-tt)/1.2,0,1)*np.clip(tt/0.3,0,1); mix*=fade[:,None]
mix=np.tanh(mix*1.1)/np.tanh(1.1)*0.97
sf.write('audio/mix.wav',mix,SR); sf.write('audio/music_only.wav',(music+amb)*0.9,SR)
print('peak',np.abs(mix).max(),'voice rms',np.sqrt((v**2).mean()),'music rms',np.sqrt((music**2).mean()))
