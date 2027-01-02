# "The Refrigerator That Sends Heat Outside" sound mix: dialogue, score, kitchen air, a soft fridge hum that eases
# and returns, door seal releases and closes, lid clicks, the thermometer and apple being set down, footsteps on the runner.
import sys; sys.path.insert(0, 'audio')
from mixlib import *
C = start('fridge'); T = C['T']; DUR = C['dur']; LN = C['lines']
LS = lambda i: LN[i]['start']; LE = lambda i: LN[i]['end']
score('G', 90)
bed(0, DUR, 460, 0.011)
t = 0.0
while t < DUR:                                   # compressor hum: on for a while, quieter for a while
    bed(t, min(DUR, t + 38), 120, 0.012); t += 62
bed(LS(54) - 1, LS(54) + 3.2, 120, 0.02); bed(LS(53), LE(53) + 1, 110, 0.014)
def click(t, g=0.055): add(tap(1500, 0.035, 0.01), t, g, 0.1)
def seal(t, g=0.04): add(swish(0.35, 300, 1400), t, g, 0.3); add(thud(0.08, 180), t, g * 0.7, 0.3)
def shut(t, g=0.05): add(swish(0.5, 250, 700), t - 0.5, g * 0.6, 0.3); add(thud(0.16, 110), t, g, 0.3)
def step(t, g=0.035): add(thud(0.12, 170), t, g, 0.2)
def walk(t0, t1, n):
    for i in range(n): step(t0 + (t1 - t0) * (i + 0.5) / n)
for k in ('press1', 'press2', 'press3', 'press4'): click(T[k])
for o, c in (('o1', 'c1'), ('o2', 'c2'), ('o3', 'c3'), ('o5', 'c5')): seal(T[o] + 0.1); shut(T[c] + 1.85)
shut(T['c4'] + 1.85)
walk(T['pick1'] + 0.6, T['atF1'], 4); walk(T['w3'], T['w3'] + 2.2, 4); walk(T['w4'], T['w4'] + 2.0, 4); walk(T['pick5'] + 0.6, T['atF5'], 4)
add(tap(420, 0.06, 0.02), T['put1'] + 1.3, 0.04, 0.3); add(swish(0.6, 500, 1200), T['put1'] + 1.5, 0.02, 0.3); add(tap(420, 0.06, 0.02), T['put5'] + 1.3, 0.04, 0.3)
add(tap(900, 0.04, 0.012), T['th1'], 0.045, -0.4); add(tap(360, 0.07, 0.03), T['set3'], 0.045, 0); add(tap(380, 0.07, 0.03), T['set4'], 0.05, 0)
add(tap(700, 0.04, 0.012), T['lidUp'] + 0.9, 0.03, 0); add(tap(300, 0.06, 0.03), T['apIn'], 0.035, 0); add(swish(0.3, 400, 900), T['seal'], 0.02, -0.4)
finish()
