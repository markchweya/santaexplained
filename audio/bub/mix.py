# "The Bubble That Wouldn't Last" sound mix: dialogue, score, glasshouse air, dips, drips, soft pops, footsteps on the mat.
import sys; sys.path.insert(0, 'audio')
from mixlib import *
C = start('bub'); T = C['T']; SH = dict(C['shots']); DUR = C['dur']; LN = C['lines']
LS = lambda i: LN[i]['start']; LE = lambda i: LN[i]['end']
score('F', 92)
bed(0, DUR, 380, 0.012)
def dip(t, g=0.05): add(swish(0.5, 600, 2400), t, g, -0.1); add(drip(), t + 0.15, g * 0.6, -0.1)
def pop(t, g=0.07): add(tap(1700, 0.05, 0.012), t, g, 0.1); add(swish(0.18, 3000, 9000), t, g * 0.5, 0.1)
def step(t, g=0.05): add(thud(0.14, 220), t, g, -0.2)
dip(T['dip1']); add(swish(0.3, 1200, 5000), T['open1'], 0.04, -0.1); pop(T['tear'], 0.05)
t = T['tear'] + 0.9
while t < LS(11) - 0.5: add(drip(), t, 0.045, -0.1); t += 0.85
dip(T['jd']); t = T['jl'] + 0.5
while t < T['jl'] + 3: add(drip(), t, 0.02, 0); t += 0.6
for k, n, w0, w1 in (('3', 5, T['w3'], LS(45) - 0.4), ('6', 7, T['w6'], LS(93) - 0.2)):
    dip(T['dip' + k]); gap = (w1 - w0 - 1.0) / (n - 1)
    for i in range(n): step(w0 + i * gap + 0.9)
    add(swish(1.6, 300, 1500), T['det' + k] - 1.2, 0.03, 0); pop(T['pop' + k])
    for i in range(8): add(drip() * 0.5, T['pop' + k] + 0.7 + i * 0.09 + rng.random() * 0.05, 0.015, rng.random() - 0.5)
add(tap(2400, 0.03, 0.008), T['land4'], 0.05, 0); add(tap(2400, 0.03, 0.008), T['land6'], 0.05, 0)
add(tap(700, 0.08, 0.03), T['put'] + 1.2, 0.05, -0.2); add(tap(700, 0.08, 0.03), T['put'] + 1.4, 0.04, -0.1)
pop(T['dry'], 0.06); dip(T['sd'], 0.03); add(drip(), T['sd'] + 1.3, 0.03, 0.2)
finish()
