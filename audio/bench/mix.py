# "The Cold Bench Mystery" sound mix: dialogue, score, workshop room tone, block and probe taps, pencil, tongs, drips and the spanner.
import sys; sys.path.insert(0, 'audio')
from mixlib import *
C = start('bench'); T = C['T']; SH = dict(C['shots']); DUR = C['dur']; LN = C['lines']
score('G', 94)
bed(0, DUR, 420, 0.012)
# distant hand-sanding from another workstation, in short strokes, kept out of the illustrations
t = 2.0
while t < DUR - 8:
    if not inil(t): add(swish(0.45, 1800, 5200), t, 0.006, 0.6); add(swish(0.4, 1800, 5200), t + 0.55, 0.005, 0.6)
    t += 1.2 + rng.random() * 5
add(thud(0.14, 300), T['pal'], 0.1, 0.3); add(tap(700, 0.06, 0.02), T['pal'] + 0.5, 0.04, 0.3)        # palm on the oak, the loose bench knocks
for k in ('st1', 's2'): add(tap(1900, 0.05, 0.012), T[k], 0.03, 0.3)                                   # fingertips on steel
add(thud(0.12, 300), T['w2'], 0.06, 0.3)
add(tap(520, 0.09, 0.035), T['aD'], 0.09, 0.3); add(thud(0.14, 240), T['oD'], 0.12, 0.2)               # aluminium, then oak, set down
for k in ('p1', 'p2'): add(tap(2400, 0.04, 0.01), T[k], 0.05, 0.3)
add(tap(3200, 0.05, 0.012), T['set'], 0.04, 0.3); add(tap(3200, 0.05, 0.012), T['set'] + 0.18, 0.04, 0.3)   # the displays settle
for a, b in C['writes']:
    s0 = a
    while s0 < b: add(swish(0.22, 2500, 7000), s0, 0.014, 0.4); s0 += 0.34
add(thud(0.1, 300), T['tw'], 0.05, 0.3); add(tap(1900, 0.05, 0.012), T['tm'], 0.03, 0.3)
add(tap(2600, 0.06, 0.02), T['iceOpen'] - 0.25, 0.05, 0.25); add(tap(2900, 0.06, 0.02), T['iceOpen'] - 0.18, 0.05, 0.35); add(tap(1500, 0.05, 0.012), T['iceOpen'] + 0.25, 0.04, 0.3)
t = T['lap0'] + 1.5
while t < T['lap1']: add(drip(), t, 0.04, 0.3); t += 0.5 + rng.random() * 0.8
for k in ('q1', 'q2', 'q3'):
    rattle(T[k], 0.6, 0.03, (1400, 2600), 22); add(tap(900, 0.06, 0.02), T[k] + 0.65, 0.05, 0.2)
add(thud(0.2, 220), T['push'] + 0.3, 0.1, 0.2); add(thud(0.1, 300), T['take'], 0.05, 0.2)
finish()
