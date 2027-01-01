# "Why Can Tap Water Look Cloudy, Then Clear?" sound mix: dialogue, a quiet score, kitchen air,
# the tap running into the glass, the glass set down, a faint fizz while it clears, and one small pop.
import sys; sys.path.insert(0, 'audio')
from mixlib import *
import numpy as np
C = start('water'); T = C['T']; DUR = C['dur']
score('A', 84, quiet=lambda t: 0.35 if t < 3.4 else 1.0)
bed(0, DUR, 260, 0.007)
def hiss(t0, t1, g, a, b, pan=0.0, rise=False):
    x = bp(noise(t1 - t0), a, b); n = len(x); tt = np.arange(n) / SR; e = np.minimum(1, np.minimum(tt / 0.08, (tt[-1] - tt) / 0.12))
    if rise: e = e * (0.6 + 0.4 * tt / tt[-1])                    # the note of a filling glass climbs a little
    add(x * e, t0, g, pan)
hiss(T['f0'], T['shut'], 0.05, 900, 5200, 0.25, rise=True)
add(tap(1900, 0.03, 0.01), T['shut'], 0.02, 0.25)                 # lever closed
add(thud(0.07, 420), T['m1'], 0.04, 0.0); add(tap(2600, 0.05, 0.02), T['m1'] + 0.005, 0.015, 0.0)   # glass onto the mat
hiss(T['m1'] + 0.3, T['c1'], 0.0045, 5000, 11000)                 # faint fizz of bubbles reaching the surface
add(tap(3800, 0.025, 0.006), T['pop'], 0.02, 0.0)                 # the larger bubble releasing
finish()
