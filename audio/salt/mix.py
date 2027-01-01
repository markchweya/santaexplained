# "Why Does Salt Help Ice Melt in Some Conditions?" sound mix: dialogue, a quiet score, room air,
# salt grains pattering onto ice, the spoon set in its dish, pencil strokes, and one cloth wipe.
import sys; sys.path.insert(0, 'audio')
from mixlib import *
import numpy as np
C = start('salt'); T = C['T']; DUR = C['dur']
score('F', 84, quiet=lambda t: 0.4 if t < 3.2 else 1.0)
bed(0, DUR, 240, 0.006)
rng = np.random.default_rng(6)
for i in range(40):                                               # grains landing on the ice
    add(tap(5200 + 2600 * rng.random(), 0.012, 0.004), T['tilt0'] + 0.45 + 0.75 * rng.random(), 0.006 + 0.006 * rng.random(), -0.1)
add(tap(2400, 0.05, 0.02), T['put1'], 0.022, -0.3)                # spoon into the dish
n = int((T['wr1'] - T['wr0']) / 0.42)
for i in range(n): add(swish(0.16, 2600, 5200), T['wr0'] + i * 0.42 + 0.05 * rng.random(), 0.006, 0.35)   # pencil strokes
add(swish(T['w1'] - T['w0'], 500, 1800), T['w0'], 0.016, 0.2)     # cloth across the table
finish()
