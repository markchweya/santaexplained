# "The Ship That Carries a Town" sound mix: dialogue, score, harbour air and lapping water on the quay,
# a quieter cabin with a low engine note under way, and small table sounds (steel tap, washers, tray, notebook, pencil).
import sys; sys.path.insert(0, 'audio')
from mixlib import *
C = start('ship'); T = C['T']; DUR = C['dur']; LN = C['lines']
LS = lambda i: LN[i]['start']; LE = lambda i: LN[i]['end']
cab = LS(63) - 3.0                                  # the cut into the cabin
score('F', 88)
bed(0, cab, 520, 0.013); bed(0, cab, 240, 0.008)    # open air and slow water against the stone
t = 2.0
while t < cab - 2:
    add(swish(1.6, 180, 520), t, 0.012, -0.3); t += 5.3
bed(cab, DUR, 300, 0.007); bed(LS(67) + 1.5, DUR, 82, 0.02); bed(LS(67) + 1.5, DUR, 164, 0.008)   # cabin air; engine once the lines are off
def step(t, g=0.035): add(thud(0.12, 170), t, g, 0.2)
def walk(t0, t1, n, g=0.035):
    for i in range(n): step(t0 + (t1 - t0) * (i + 0.5) / n, g)
def clink(t, g=0.04): add(tap(2300, 0.03, 0.008), t, g, 0.1)
def plop(t, g=0.03): add(tap(620, 0.05, 0.02), t, g, 0.1); add(swish(0.25, 500, 1500), t + 0.02, g * 0.5, 0.1)
walk(T['walk0'], T['walk1'], 9); add(thud(0.1, 240), T['steel'], 0.06, -0.2); add(tap(1100, 0.04, 0.012), T['steel'] + 0.01, 0.03, -0.2)
for k in ('sc1', 'sc2'): add(tap(900, 0.03, 0.01), T[k], 0.025, -0.1)
plop(T['drop']); plop(T['float1'], 0.018); plop(T['in2'], 0.018); add(swish(0.4, 600, 1600), T['out'] + 0.3, 0.014, 0.1)
for k in ('w0', 'w1', 'w2', 'w3'): clink(T[k])
for i in range(4): clink(T['slide'] + 0.4 + i * 0.35, 0.025); clink(T['back'] + 0.5 + i * 0.4, 0.022)
add(tap(380, 0.06, 0.03), T['tr0'], 0.03, -0.4); add(tap(360, 0.07, 0.03), T['tr1'] + 1.0, 0.04, -0.4)
for a in (T['b1'], T['b1'] + 2.6, T['b2'], T['b2'] + 2.6): walk(a + 1.2, a + 5.0, 6, 0.016)
walk(T['go'], LS(61) - 3.1, 8, 0.03); walk(T['nUp'], T['nUp'] + 4.4, 8, 0.018)
for i in range(9): add(thud(0.1, 300), T['sUp'] + 0.6 + i * 0.62, 0.035, 0.2); add(tap(800, 0.03, 0.01), T['sUp'] + 0.62 + i * 0.62, 0.012, 0.2)
walk(LS(63) - 2.8, T['sit'], 3, 0.03); add(swish(0.5, 200, 600), T['sit'] + 0.5, 0.03, 0.2); add(thud(0.2, 120), T['sit'] + 1.1, 0.035, 0.2)
add(thud(0.3, 70), T['cast'] + 0.5, 0.04, 0); add(tap(300, 0.06, 0.03), T['nb1'], 0.035, 0)
for i in range(5): add(tap(1700, 0.015, 0.005), T['nb1'] + 0.3 + i * 0.17, 0.014 - 0.002 * i, 0)
add(tap(1200, 0.03, 0.01), T['nb1'] + 1.3, 0.025, 0)
finish()
