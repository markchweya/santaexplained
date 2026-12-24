# 26 Dec short (ice on wood and metal) score, room tone and effects. Cues: web/ep5/cues.json and timing.json.
import json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
T=json.load(open('web/ep5/timing.json')); C=json.load(open('web/ep5/cues.json')); S=T['S']; LE=T['Lend']
SR=48000; DUR=T['dur']; N=int(SR*DUR); rng=np.random.default_rng(5)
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
    if t<S[1]: return 0.65
    if t<S[3]: return 0.36
    return 0.6
t=0.2; b=0; end=LE[3]+0.4
while t<end:
    c=chords[(b//2)%4]; I=intensity(t)
    for k in range(8):
        tt=t+k*beat/2
        if I<0.4 and k%2: continue
        add(P(c[[0,2,1,3,2,3,1,2][k]]+12),tt,0.15*I,pan=[-0.3,0.3][k%2])
    if b%2==0: add(P(c[0],2.4),t,0.2*I)
    if I>=0.6 and b%2==0:
        for (bt,n,d) in mel[(b//2)%4]: add(wind_note(n-12,d*beat),t+bt*beat,0.05*I,pan=0.15)
    if I<0.4 and b%2==0:
        for n in c[1:]: add(wind_note(n+12,bar*1.9,3),t,0.014)
    t+=bar; b+=1
tt=np.arange(N)/SR
def lin(d): return np.arange(int(d*SR))/SR
def noise(d): return rng.normal(size=int(d*SR))
# cubes set down: two small glassy clicks, then the tongs open
for i,pan in enumerate([-0.25,0.25]):
    x=lin(0.14); add((np.sin(2*np.pi*(2300+300*i)*x)+0.5*np.sin(2*np.pi*3900*x))*np.exp(-x*55),C['tLand']+0.04*i,0.09,pan=pan)
x=lin(0.05); add(bp(noise(0.05),2000,7000)*np.exp(-x*80),C['tOpen']+0.1,0.08)
add(bell(84,1.4),C['tTemp']+0.2,0.035)
# time-lapse: soft ticking and a few drips once the water reaches the tray
n=int((C['tLapseB']-C['tLapseA'])/0.5)
for i in range(n):
    x=lin(0.03); add(np.sin(2*np.pi*(1800 if i%2 else 1500)*x)*np.exp(-x*150),C['tLapseA']+i*0.5,0.03)
for k in range(5):
    x=lin(0.12); tk=C['tLapseA']+(C['tLapseB']-C['tLapseA'])*(0.6+0.08*k); add(np.sin(2*np.pi*np.cumsum(900+1800*x/0.12)/SR)*np.exp(-x*30),tk,0.05,pan=0.25)
# palm on wood (soft thud), palm on metal (thud with a faint ring)
x=lin(0.2); add(lp(noise(0.2),500)*np.exp(-x*40),C['tTouchW'],0.35,pan=0.2)
x=lin(0.6); add(lp(noise(0.6),700)*np.exp(-x*40)+0.12*np.sin(2*np.pi*1250*x)*np.exp(-x*9),C['tTouchM'],0.3,pan=0.25)
# closing signature
e=LE[3]+0.5
for i,n in enumerate([74,78,81,86]): add(bell(n,3),e+i*0.2,0.085,pan=-0.3+i*0.2); add(P(n,2.4),e+i*0.2,0.19)
for n in [62,66,69,74,78]: add(bell(n,3.2),e+1.0,0.05); add(P(n-12,2.4),e+1.0,0.13)
music=np.stack([L,R],1)
room=lp(rng.normal(size=N),800)*0.009; amb=np.stack([room,np.roll(room,900)],1)
v,sr=sf.read('audio/ep5/voice.wav'); v=resample_poly(v,SR//sr,1)[:N]; v=np.pad(v,(0,N-len(v))); v=v/np.max(np.abs(v))*0.89
env=np.maximum(lp(np.abs(v),4),0)**0.5; env=env/env.max(); duck=lp(1-0.64*np.clip(env*2.2,0,1),3)
mix=music*duck[:,None]*0.9+amb+np.stack([v,v],1)
fade=np.clip((DUR-tt)/1.2,0,1)*np.clip(tt/0.3,0,1); mix*=fade[:,None]; mix=np.tanh(mix*1.1)/np.tanh(1.1)*0.97
sf.write('audio/ep5/mix.wav',mix,SR); print('peak',np.abs(mix).max(),'music rms',np.sqrt((music**2).mean()))
