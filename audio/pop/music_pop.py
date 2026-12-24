# "The Popcorn Mystery" sound mix: dialogue, light score, lobby and auditorium room tone, and effects keyed to web/pop/cues.json.
import json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
C=json.load(open('web/pop/cues.json')); T=C['T']; LN=C['lines']; SH=dict(C['shots']); IL=C['il']
SR=48000; DUR=C['dur']; N=int(SR*DUR); rng=np.random.default_rng(11)
L=np.zeros(N); R=np.zeros(N)
def add(sig,t,g=1.0,pan=0.0):
    s=int(t*SR)
    if s>=N or s<0: return
    sig=sig[:N-s]; L[s:s+len(sig)]+=sig*g*(1-pan); R[s:s+len(sig)]+=sig*g*(1+pan)
def f(n): return 440*2**((n-69)/12)
def lp(x,fc,o=2): return sosfilt(butter(o,fc,fs=SR,output='sos'),x)
def hp(x,fc,o=2): return sosfilt(butter(o,fc,btype='high',fs=SR,output='sos'),x)
def bp(x,a,b): return sosfilt(butter(2,[a,b],btype='band',fs=SR,output='sos'),x)
def noise(d): return rng.normal(size=int(d*SR))
def env(n,a,r): t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/r)
def pluck(n,d=1.6):
    fr=f(n); p=int(SR/fr); buf=lp(np.tile(rng.uniform(-1,1,p),2),5000)[p:]; m=int(d*SR); out=np.zeros(m)
    reps=m//p+1; a=buf.copy()
    for k in range(reps):
        seg=a[:min(p,m-k*p)]; out[k*p:k*p+len(seg)]=seg; a=0.992*0.5*(a+np.roll(a,-1))
        if (k+1)*p>=m: break
    return out*np.exp(-np.arange(m)/SR*1.2)
def wind(n,d):
    t=np.arange(int(d*SR))/SR; fr=f(n)*(1+0.004*np.sin(2*np.pi*5*t)*np.minimum(1,t*2)); ph=2*np.pi*np.cumsum(fr)/SR
    return (np.sin(ph)+0.35*np.sin(2*ph)+0.12*np.sin(3*ph))*np.clip(np.minimum(t/0.09,(d-t)/0.2),0,1)
def bell(n,d=2.0):
    t=np.arange(int(d*SR))/SR; fr=f(n); return (np.sin(2*np.pi*fr*t)+0.5*np.sin(2*np.pi*fr*2.76*t)*np.exp(-t*4))*np.exp(-t*2.6)
cache={}
def P(n,d=1.6):
    if (n,d) not in cache: cache[(n,d)]=pluck(n,d)
    return cache[(n,d)]
def inil(t): return any(a<=t<b for a,b,_,_ in IL)
AUD=SH['6C']
# --- score: gentle plucked pattern, thinner under dialogue-heavy explanation, a new colour in the illustrations
beat=60/96; bar=4*beat
prog=[[48,55,60,64],[45,52,57,60],[41,48,53,57],[43,50,55,59]]   # C Am F G
mel=[[(0,76,1),(1.5,79,1),(3,81,1)],[(0,76,2),(2.5,72,1.5)],[(0,77,1.5),(2,81,1),(3,84,1)],[(0,83,1.5),(2,79,2)]]
t=0.3; b=0
while t<DUR-6:
    c=prog[(b//2)%4]; ill=inil(t); aud=t>=AUD; I=0.5 if t<15 else (0.24 if ill else 0.2 if aud else 0.3)
    for k in range(8):
        if ill and k%2: continue
        add(P(c[[0,2,1,3,2,1,3,2][k]]+12),t+k*beat/2,0.05*I,(-0.3 if k%2 else 0.3))
    add(P(c[0]-12,2.4),t,0.09*I)
    if b%4 in (0,1) and not aud:
        for (o,n,d) in mel[(b//2)%4]: add(wind(n-12 if ill else n,d*beat),t+o*beat,0.022*I*(1.5 if ill else 1),0.15)
    if ill and b%2==0: add(bell(c[2]+24),t,0.03)
    t+=bar; b+=1
for k,n in enumerate([72,76,79,84]): add(bell(n,3.5),DUR-5.2+k*0.28,0.06); add(P(n-12,3),DUR-5.2+k*0.28,0.05)
# --- room tone
def bed(t0,t1,fc,g,fade=0.6):
    n=int((t1-t0)*SR); x=lp(noise((t1-t0)+0.01)[:n],fc); x*=np.clip(np.minimum(np.arange(n)/SR/fade,(n-np.arange(n))/SR/fade),0,1); add(x,t0,g,-0.1); add(np.roll(x,SR//3),t0,g,0.1)
bed(0,AUD,500,0.012); bed(AUD,DUR,180,0.02)
# lobby murmur: slow filtered bursts
tt=1.0
while tt<AUD-2:
    d=0.5+rng.random()*0.9; x=bp(noise(d),250,900)*np.sin(np.pi*np.arange(int(d*SR))/int(d*SR))**2*(0.5+0.5*np.sin(2*np.pi*(3+rng.random()*3)*np.arange(int(d*SR))/SR))
    if not inil(tt): add(x,tt,0.006,rng.uniform(-0.7,0.7))
    tt+=0.9+rng.random()*2.2
# machine: motor hum while a batch is popping, with the stirrer rattle
def hum(t0,t1,g):
    n=int((t1-t0)*SR); t=np.arange(n)/SR; x=(np.sin(2*np.pi*98*t)+0.5*np.sin(2*np.pi*196*t)+0.2*np.sin(2*np.pi*294*t))*(1+0.1*np.sin(2*np.pi*2.3*t)); x*=np.clip(np.minimum(t/0.8,(n/SR-t)/1.0),0,1); add(x,t0,g,0.2)
hum(0,72,0.006); hum(T['a4']+2.5,SH['6A']+2,0.007)
# --- effects
def pop(g=1.0):
    n=int(0.09*SR); x=hp(noise(0.09)[:n],900)*env(n,0.001,0.012)+0.6*np.sin(2*np.pi*(300+rng.random()*260)*np.arange(n)/SR)*env(n,0.001,0.02); return x*g
for p in C['pops']:
    if inil(p) : g=0.012
    elif any(abs(p-T[k])<0.01 for k in ('pop1','pop3')): g=0.11
    else: g=0.035+0.02*rng.random()
    if p in C['tP']: g=0.09
    add(pop(),p,g,rng.uniform(0.0,0.5))
def tap(fr,d=0.07,r=0.02): n=int(d*SR); return (bp(noise(d)[:n],fr*0.6,fr*1.8)+0.5*np.sin(2*np.pi*fr*np.arange(n)/SR))*env(n,0.001,r)
def step(): n=int(0.16*SR); return lp(noise(0.16)[:n],260)*env(n,0.004,0.035)+0.3*bp(noise(0.16)[:n],400,1200)*env(n,0.002,0.02)
for s in (0.55,1.25,1.95,2.65,3.3): add(step(),s,0.16)
add(tap(1800,0.05,0.01),T['glass'],0.08,0.3); add(tap(500,0.08,0.03),T['land1'],0.05,0.3); add(tap(500,0.08,0.03),T['hit'],0.06,0.3)
for k in ('dDown','uD'): add(tap(2600,0.12,0.035),T[k],0.07)
add(tap(2600,0.08,0.02),T['dn'],0.03); add(tap(700,0.06,0.02),T['cset']+0.6,0.05)
def rattle(t0,d,g,fc=(1800,6000),rate=38):
    k=t0
    while k<t0+d: add(tap(rng.uniform(*fc),0.03,0.006),k,g*rng.uniform(0.5,1),0.25); k+=rng.exponential(1/rate)
rattle(T['pour']+0.15,0.95,0.035); rattle(T['tl0']+0.2,1.0,0.02,rate=22); rattle(T['sc3']+0.2,0.8,0.02,(500,1400),26)
rattle(T['b4'],SH['4C']-T['b4'],0.012,rate=9)
def swish(d,a,b): n=int(d*SR); return bp(noise(d)[:n],a,b)*np.sin(np.pi*np.arange(n)/n)**2
add(swish(0.6,700,2500),T['sc1'],0.05,0.2)
# pencil strokes
for s0 in np.arange(T['c3']+0.5,T['c3']+3.4,0.75): add(swish(0.6,2500,7000),s0,0.02,0.1)
c3e=SH['3D']
for s0 in np.arange(T['c3']+4.5,c3e-0.6,0.42): add(swish(0.22,2500,7000),s0,0.012,0.1)
# seats, bite
for k in ('sitS','sitN','sitA'): add(lp(noise(0.5),300)*env(int(0.5*SR),0.05,0.12),T[k]+0.7,0.12)
n=int(0.25*SR); add(hp(noise(0.25)[:n],1500)*env(n,0.002,0.03)*(1+np.sign(np.sin(2*np.pi*40*np.arange(n)/SR)))/2,T['bite']+0.05,0.12)
for k in range(3): add(tap(900,0.05,0.012),T['bite']+0.45+k*0.3,0.03)
# illustration cue chimes
for a,b_,name,c in IL:
    add(bell(84,1.5),a+0.1,0.04)
    for key,v in c.items():
        if key in ('tCrack',): add(tap(1500,0.1,0.02),v,0.1)
        if key in ('tPuff',): add(swish(0.5,400,3000),v,0.07)
# --- dialogue and ducking
v,sr=sf.read('audio/pop/voice.wav')
if v.ndim>1: v=v.mean(1)
if sr!=SR:
    from scipy.signal import resample_poly
    from math import gcd
    g=gcd(SR,sr); v=resample_poly(v,SR//g,sr//g)
v=np.pad(v,(0,max(0,N-len(v))))[:N]
e=lp(np.abs(v),4); duck=1-0.5*np.clip(e/0.05,0,1)
L*=duck; R*=duck; L+=v*1.0; R+=v*1.0
out=np.stack([L,R],1); pk=np.abs(out).max(); out=np.tanh(out/ max(pk,1e-9)*1.4)*0.89
fo=int(0.5*SR); out[-fo:]*=np.linspace(1,0,fo)[:,None]
sf.write('audio/pop/mix.wav',out,SR); print('mix',len(out)/SR,'peak',pk)
