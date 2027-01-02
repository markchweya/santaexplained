# "Why Does a Pencil Look Bent in Water?" sound mix: dialogue, a quiet score, room air,
# the pencil entering the water (twice), one drop, the pencil set on the towel, a cloth wipe.
import sys; sys.path.insert(0, 'audio')
from mixlib import *
C = start('pencil'); T = C['T']; DUR = C['dur']
score('C', 84, quiet=lambda t: 0.4 if t < 3.6 else 1.0)
bed(0, DUR, 240, 0.006)
for k in ('in1', 'in2'):
    if k in T: add(swish(0.25, 700, 2600), T[k], 0.012, 0.1); add(tap(1300, 0.08, 0.03), T[k] + 0.03, 0.01, 0.1)   # pencil meets the water
add(tap(2400, 0.05, 0.012), T['hit'], 0.024, 0.1); add(tap(1600, 0.08, 0.03), T['hit'] + 0.05, 0.012, 0.1)           # the drop
add(thud(0.04, 600), T['tw1'], 0.014, -0.3)                                                                            # tip onto the towel
add(swish(T['w1'] - T['w0'], 500, 1800), T['w0'], 0.014, 0.3)                                                          # cloth
finish()
