# "The Disappearing Windscreen" sound mix: dialogue, score, cabin tone, drips, the cloth wipe, the demist fan and the drive away.
import sys; sys.path.insert(0, 'audio')
from mixlib import *
C = start('wind'); T = C['T']; SH = dict(C['shots']); DUR = C['dur']
score('F', 92)
bed(0, SH['1B'], 900, 0.02, lo=120); bed(SH['1B'], DUR, 220, 0.016)            # forecourt air, then the closed cabin
for t0 in (SH['1B'] - 3.2, SH['1B'] - 1.9, SH['1B'] - 0.7): add(thud(0.22, 180), t0, 0.22, 0.2)   # three doors
add(lp(noise(0.5), 300) * env(int(0.5 * SR), 0.05, 0.12), T['sit0'] + 1.5, 0.12, 0.3)             # the seat takes Santa's weight
for k in range(3): add(tap(1500, 0.05, 0.012), SH['1C'] - 2.5 + k * 0.5, 0.04)                    # belts clicking
for a, b in C['drips']:
    t = a
    while t < b: add(drip(), t + 0.42, 0.05, 0.2); t += 1.9
n = int((T['wB'] - T['wA']) * SR); i = np.arange(n); add(bp(noise(n / SR + 0.01)[:n], 900, 3200) * (0.6 + 0.4 * np.sin(2 * np.pi * 2.2 * i / SR)) * np.clip(np.minimum(i / SR / 0.2, (n - i) / SR / 0.2), 0, 1), T['wA'], 0.05, -0.2)
add(tap(900, 0.06, 0.012), T['press'], 0.09)
# fan: band-limited air that rises after the press and stays under the rest of the film
n = int((DUR - T['press']) * SR); i = np.arange(n) / SR; add(bp(noise(n / SR + 0.01)[:n], 300, 2200) * np.clip(i / 2.5, 0, 1) * np.clip((DUR - T['press'] - i) / 2, 0, 1), T['press'] + 0.3, 0.02)
hum(T['press'] + 0.3, DUR, 0.004, 140)
hum(T['go'] - 1.5, DUR, 0.012, 62, 0, 1.1)                                       # engine
n = int(5 * SR); add(lp(noise(5.01)[:n], 600) * np.clip(np.arange(n) / SR / 2, 0, 1), T['go'], 0.03)   # tyres on the damp forecourt
finish()
