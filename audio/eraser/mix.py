# "Where Does the Pencil Mark Go When You Erase It?" sound mix: dialogue, a quiet score, room air,
# pencil on paper, eraser strokes, a brush, and small wooden contacts.
import sys; sys.path.insert(0, 'audio')
from mixlib import *
import numpy as np
C = start('eraser'); T = C['T']; DUR = C['dur']
score('F', 86, quiet=lambda t: 0.4 if t < 3.0 else 1.0)
bed(0, DUR, 240, 0.007)
def scratch(t0, t1, g, fc):                                   # graphite dragging over paper tooth
    x = bp(noise(t1 - t0), fc, fc * 2.4); n = len(x); tt = np.arange(n) / SR
    add(x * (0.75 + 0.25 * np.sin(2 * np.pi * 7 * tt)) * np.minimum(1, np.minimum(tt, tt[-1] - tt) / 0.06), t0, g, 0.1)
scratch(T['d0'], T['d1'] - 0.1, 0.03, 2600)
add(tap(1500, 0.05, 0.015), T['d2'] - 0.03, 0.03, 0.15)       # pencil into the oak tray
t = T['e0']
while t < T['e1'] - 0.1:                                      # eraser: a soft stroke each way, five a second
    add(swish(0.17, 700, 1500), t, 0.03, 0.05); t += 0.2
add(swish(float(T['b1'] - T['b0']), 1800, 3800), T['b0'], 0.022, -0.1)   # bristles across paper
add(tap(5200, 0.02, 0.006), T['b1'] - 0.15, 0.01, -0.2); add(tap(4800, 0.02, 0.006), T['b1'] - 0.05, 0.008, -0.2)   # crumbs into the brass dish
add(thud(0.06, 500), T['s1'], 0.03, 0.1)                      # eraser set down
add(tap(1700, 0.04, 0.012), T['g0'] + 0.1, 0.018, 0.15)       # pencil lifted from the tray
add(swish(0.5, 900, 1400), T['page'], 0.012, -0.3)            # one page turned
finish()
