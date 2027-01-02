# "The Lift That Knows Where to Stop" sound mix: dialogue, score, foyer and gallery air, button clicks, arrival chimes,
# door rumbles, a quiet cabin hum, the demonstrator's soft whirr, wooden blocks, and the tray being set down.
import sys; sys.path.insert(0, 'audio')
from mixlib import *
C = start('lift'); T = C['T']; DUR = C['dur']; LN = C['lines']
LS = lambda i: LN[i]['start']; LE = lambda i: LN[i]['end']
score('C', 88)
bed(0, T['in1'] + 2.3, 420, 0.012); bed(T['in1'] + 2.3, T['open2'], 160, 0.02); bed(T['open2'], DUR, 520, 0.01)
def step(t, g=0.045): add(thud(0.13, 200), t, g, -0.1)
def click(t, g=0.06): add(tap(1900, 0.03, 0.008), t, g, 0.2)
def chime(t, g=0.05): add(tap(1320, 0.5, 0.18), t, g, 0.1); add(tap(1760, 0.6, 0.22), t + 0.16, g * 0.8, 0.1)
def doors(t, d=1.6, g=0.035): add(swish(d, 180, 520), t, g, 0.1); add(thud(0.1, 140), t + d, g, 0.1)
def walk(t0, t1, n): 
    for i in range(n): step(t0 + (t1 - t0) * (i + 0.5) / n)
walk(0.3, T['stop1'], 9); click(T['call']); chime(T['open1'] - 0.5); doors(T['open1'])
walk(T['in0'], T['in1'], 6); doors(T['in1'] + 0.8, 1.4); click(T['press'])
add(swish(T['arr'] - T['move'], 90, 240), T['move'], 0.03, 0); add(thud(0.2, 90), T['move'], 0.04, 0); add(thud(0.2, 90), T['arr'] - 0.3, 0.03, 0)
chime(T['arr']); doors(T['open2']); walk(T['out0'], T['out1'], 6); add(tap(520, 0.06, 0.02), T['set1'], 0.05, 0)
add(swish(T['run1'] - T['run0'], 700, 1500), T['run0'], 0.022, 0.2); add(swish(T['dn1'] - T['dn0'], 700, 1300), T['dn0'], 0.018, 0.2); add(swish(T['cs1'] - T['cs0'], 500, 900), T['cs0'], 0.02, 0.2)
for k in ('b0', 'b1'): add(tap(640, 0.07, 0.025), T[k], 0.06, -0.1)
for i in range(4): add(tap(900 - i * 40, 0.05, 0.02), T['rel'] + 0.75 * i + 0.4, 0.03 / (i + 1), -0.1)
doors(T['dr0'], 1.8); walk(T['back0'], T['back1'], 3); add(swish(0.25, 1500, 4000), T['flag'], 0.03, 0)
walk(T['walk2'], T['walk2'] + 3.4, 6); walk(T['arr2'] - 1.6, T['arr2'], 3); add(tap(480, 0.08, 0.03), T['pl'], 0.055, 0)
finish()
