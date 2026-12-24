# Shared sound-mix toolkit for the long films: synth helpers, a light score, room tone, dialogue ducking and limiting.
# A film's mix script does: from mixlib import *; M = start('<dir>'); ...add effects...; finish()
import json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
from math import gcd
SR = 48000; rng = np.random.default_rng(11); S = {}
def start(d):
    C = json.load(open(f'web/{d}/cues.json')); S.update(dir=d, C=C, DUR=C['dur'], N=int(SR * C['dur']), IL=C['il'])
    S['L'] = np.zeros(S['N']); S['R'] = np.zeros(S['N']); return C
def add(sig, t, g=1.0, pan=0.0):
    s = int(t * SR); N = S['N']
    if s >= N or s < 0: return
    sig = sig[:N - s]; S['L'][s:s + len(sig)] += sig * g * (1 - pan); S['R'][s:s + len(sig)] += sig * g * (1 + pan)
def f(n): return 440 * 2 ** ((n - 69) / 12)
def lp(x, fc, o=2): return sosfilt(butter(o, fc, fs=SR, output='sos'), x)
def hp(x, fc, o=2): return sosfilt(butter(o, fc, btype='high', fs=SR, output='sos'), x)
def bp(x, a, b): return sosfilt(butter(2, [a, b], btype='band', fs=SR, output='sos'), x)
def noise(d): return rng.normal(size=int(d * SR))
def env(n, a, r): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / r)
def pluck(n, d=1.6):
    fr = f(n); p = int(SR / fr); buf = lp(np.tile(rng.uniform(-1, 1, p), 2), 5000)[p:]; m = int(d * SR); out = np.zeros(m); a = buf.copy()
    for k in range(m // p + 1):
        seg = a[:min(p, m - k * p)]; out[k * p:k * p + len(seg)] = seg; a = 0.992 * 0.5 * (a + np.roll(a, -1))
        if (k + 1) * p >= m: break
    return out * np.exp(-np.arange(m) / SR * 1.2)
def wind(n, d):
    t = np.arange(int(d * SR)) / SR; fr = f(n) * (1 + 0.004 * np.sin(2 * np.pi * 5 * t) * np.minimum(1, t * 2)); ph = 2 * np.pi * np.cumsum(fr) / SR
    return (np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)) * np.clip(np.minimum(t / 0.09, (d - t) / 0.2), 0, 1)
def bell(n, d=2.0):
    t = np.arange(int(d * SR)) / SR; fr = f(n); return (np.sin(2 * np.pi * fr * t) + 0.5 * np.sin(2 * np.pi * fr * 2.76 * t) * np.exp(-t * 4)) * np.exp(-t * 2.6)
_c = {}
def P(n, d=1.6):
    if (n, d) not in _c: _c[(n, d)] = pluck(n, d)
    return _c[(n, d)]
def inil(t): return any(w[0] <= t < w[1] for w in S['IL'])
def tap(fr, d=0.07, r=0.02): n = int(d * SR); return (bp(noise(d)[:n], fr * 0.6, fr * 1.8) + 0.5 * np.sin(2 * np.pi * fr * np.arange(n) / SR)) * env(n, 0.001, r)
def thud(d=0.16, fc=260): n = int(d * SR); return lp(noise(d)[:n], fc) * env(n, 0.004, 0.035) + 0.3 * bp(noise(d)[:n], 400, 1200) * env(n, 0.002, 0.02)
def swish(d, a, b): n = int(d * SR); return bp(noise(d)[:n], a, b) * np.sin(np.pi * np.arange(n) / n) ** 2
def drip(): n = int(0.12 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * (900 + 2600 * t / 0.12) * t) * env(n, 0.002, 0.03)
def rattle(t0, d, g, fc=(1800, 6000), rate=38, pan=0.25):
    k = t0
    while k < t0 + d: add(tap(rng.uniform(*fc), 0.03, 0.006), k, g * rng.uniform(0.5, 1), pan); k += rng.exponential(1 / rate)
def bed(t0, t1, fc, g, fade=0.6, lo=None):
    n = int((t1 - t0) * SR)
    if n <= 0: return
    x = lp(noise((t1 - t0) + 0.01)[:n], fc); x = hp(x, lo) if lo else x; i = np.arange(n); x *= np.clip(np.minimum(i / SR / fade, (n - i) / SR / fade), 0, 1); add(x, t0, g, -0.1); add(np.roll(x, SR // 3), t0, g, 0.1)
def hum(t0, t1, g, base=98, pan=0.2, wob=2.3):
    n = int((t1 - t0) * SR)
    if n <= 0: return
    t = np.arange(n) / SR; x = (np.sin(2 * np.pi * base * t) + 0.5 * np.sin(2 * np.pi * base * 2 * t) + 0.2 * np.sin(2 * np.pi * base * 3 * t)) * (1 + 0.1 * np.sin(2 * np.pi * wob * t)); x *= np.clip(np.minimum(t / 0.8, (n / SR - t) / 1.0), 0, 1); add(x, t0, g, pan)
PROGS = {'C': [[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]], 'F': [[53, 60, 65, 69], [50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64]], 'G': [[43, 50, 55, 59], [40, 47, 52, 55], [48, 55, 60, 64], [50, 57, 62, 66]], 'D': [[50, 57, 62, 66], [47, 54, 59, 62], [43, 50, 55, 59], [45, 52, 57, 61]]}
def score(key='C', bpm=96, quiet=lambda t: 1.0, pat=(0, 2, 1, 3, 2, 1, 3, 2)):
    # gentle plucked pattern with a woodwind line every other pair of bars; thinner inside illustrations
    DUR = S['DUR']; beat = 60 / bpm; bar = 4 * beat; prog = PROGS[key]; t = 0.3; b = 0
    while t < DUR - 6:
        c = prog[(b // 2) % 4]; ill = inil(t); I = (0.5 if t < 12 else 0.24 if ill else 0.3) * quiet(t)
        for k in range(8):
            if ill and k % 2: continue
            add(P(c[pat[k]] + 12), t + k * beat / 2, 0.05 * I, (-0.3 if k % 2 else 0.3))
        add(P(c[0] - 12, 2.4), t, 0.09 * I)
        if b % 4 in (0, 1):
            top = c[2] + 12; line = [(0, top + 4, 1), (1.5, top + 7, 1), (3, top + 9, 1)] if (b // 2) % 2 == 0 else [(0, top + 5, 2), (2.5, top, 1.5)]
            for (o, n, d) in line: add(wind(n - 12 if ill else n, d * beat), t + o * beat, 0.022 * I * (1.5 if ill else 1), 0.15)
        if ill and b % 2 == 0: add(bell(c[2] + 24), t, 0.03)
        t += bar; b += 1
    root = prog[0][2] + 12
    for k, n in enumerate([root, root + 4, root + 7, root + 12]): add(bell(n, 3.5), DUR - 5.2 + k * 0.28, 0.06); add(P(n - 12, 3), DUR - 5.2 + k * 0.28, 0.05)
    for w in S['IL']: add(bell(84, 1.5), w[0] + 0.1, 0.035)
def finish():
    d = S['dir']; N = S['N']; L = S['L']; R = S['R']; v, sr = sf.read(f'audio/{d}/voice.wav')
    if v.ndim > 1: v = v.mean(1)
    if sr != SR: g = gcd(SR, sr); v = resample_poly(v, SR // g, sr // g)
    v = np.pad(v, (0, max(0, N - len(v))))[:N]; e = lp(np.abs(v), 4); duck = 1 - 0.5 * np.clip(e / 0.05, 0, 1)
    L *= duck; R *= duck; L += v; R += v; out = np.stack([L, R], 1); pk = np.abs(out).max(); out = np.tanh(out / max(pk, 1e-9) * 1.4) * 0.89
    fo = int(0.5 * SR); out[-fo:] *= np.linspace(1, 0, fo)[:, None]; sf.write(f'audio/{d}/mix.wav', out, SR)
    print('mix', len(out) / SR, 'bed rms', float(np.sqrt(np.mean((np.stack([L, R], 1) - v[:, None]) ** 2))), 'rms', float(np.sqrt(np.mean(out ** 2))), 'peak', float(np.abs(out).max()))
