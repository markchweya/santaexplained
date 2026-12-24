# "Santa Versus the Hill" sound mix: dialogue, score, open-air wind and birds, tyres, freewheel, brakes, gear clicks, the stand demonstration.
import sys; sys.path.insert(0, 'audio')
from mixlib import *
C = start('hill'); T = C['T']; SH = dict(C['shots']); DUR = C['dur']; LN = C['lines']
LS = lambda i: LN[i]['start']; LE = lambda i: LN[i]['end']
score('D', 100)
bed(0, DUR, 520, 0.016)                                    # open-air wind
t = 3.0
while t < DUR - 6:                                           # sparse winter birdsong, kept out of the illustrations
    if not inil(t):
        for k in range(int(2 + rng.random() * 3)): add(drip() * 0.6, t + k * 0.16, 0.012, -0.5 + rng.random())
    t += 5 + rng.random() * 9
def ride(t0, t1, g=0.02, rate=7.0):                          # tyre hiss with a slow pedalling pulse
    n = int((t1 - t0) * SR); tt = np.arange(n) / SR; x = bp(noise(t1 - t0)[:n], 500, 2600) * (0.7 + 0.3 * np.sin(2 * np.pi * rate / 6.283 * tt)); f = int(0.5 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); add(x, t0, g, 0.1)
def click(t, g=0.05): add(tap(2600, 0.04, 0.008), t, g, 0.2); add(tap(1500, 0.05, 0.012), t + 0.09, g * 0.8, 0.2)
def freewheel(t0, t1, rate=14, g=0.02):
    t = t0
    while t < t1: add(tap(3400, 0.02, 0.004), t, g, 0.2); t += 1.0 / rate
def brake(t, g=0.012):
    n = int(0.9 * SR); tt = np.arange(n) / SR; add(np.sin(2 * np.pi * (1900 - 500 * tt) * tt) * np.sin(np.pi * tt / 0.9) ** 2, t, g, 0.1); add(swish(0.9, 900, 3000), t, 0.02, 0.1)
# 1 strap, helmet, mount, push off
add(swish(0.4, 1500, 5000), T['strap'], 0.03, -0.2); add(tap(2200, 0.04, 0.01), T['strap'] + 0.7, 0.04, -0.2)
add(tap(1800, 0.04, 0.01), T['helm'] + 0.8, 0.04, 0)
add(thud(0.12, 280), T['mount'] + 1.2, 0.05, 0); add(thud(0.14, 240), T['push'] - 0.1, 0.06, 0)
ride(T['push'], SH['2A'], 0.022, 9)
# 2 the climb in the wrong gear, slowing, brakes, a boot down
ride(SH['2A'], T['stop1'], 0.02, 4); brake(T['stop1'] - 0.9); add(thud(0.16, 240), T['foot1'] + 0.4, 0.09, 0)
# 3-4 the repair stand
add(tap(900, 0.08, 0.03), T['clamp'], 0.06, 0.1); add(tap(1300, 0.05, 0.015), T['clamp'] + 0.5, 0.04, 0.1)
freewheel(T['turn0'], T['turn1'], 9, 0.012)
add(tap(2800, 0.03, 0.008), T['mark'], 0.04, 0.2); add(tap(2800, 0.03, 0.008), T['mark2'], 0.04, -0.2)
freewheel(T['revA'], T['revA1'] + 0.8, 16, 0.02); click(T['sh'] + 0.3); click(T['sh'] + 0.8); click(T['sh'] + 1.3); click(T['sh'] + 1.8); freewheel(T['sh'] - 0.4, T['sh1'] + 0.4, 12, 0.012)
freewheel(T['revB'], T['revB1'] + 0.5, 9, 0.02)
il = [w for w in C['il'] if w[2] == 'sketch'][0]
s0 = il[0] + 0.6
while s0 < il[1] - 1.5: add(swish(0.3, 2500, 7000), s0, 0.014, 0.3); s0 += 0.42
# 5 flat practice
ride(SH['5B'], SH['6A'], 0.02, 8); click(T['press1']); click(T['press2']); click(T['press3'])
# 6 the second climb, arrival, helmet off and hat on
ride(SH['6A'], T['stop2'], 0.02, 11); brake(T['stop2'] - 0.8, 0.008); add(thud(0.16, 240), T['foot2'] + 0.4, 0.08, 0)
add(tap(1400, 0.06, 0.02), LE(90) + 0.4, 0.04, 0); add(swish(0.5, 900, 3000), T['hat'] - 0.3, 0.03, 0)
finish()
