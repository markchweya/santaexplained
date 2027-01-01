# "Why Do Some Coins Have Ridges?" sound mix: dialogue, a quiet score, shop air, and coins meeting felt.
import sys; sys.path.insert(0, 'audio')
from mixlib import *
C = start('coin'); T = C['T']; DUR = C['dur']
score('G', 90, quiet=lambda t: 0.45 if t < 3.0 else 1.0)
bed(0, DUR, 260, 0.008)
def felt(t, g=0.05): add(thud(0.09, 420), t, g, 0.0); add(tap(3200, 0.035, 0.012), t + 0.004, g * 0.35, 0.0)   # a coin set down on felt: soft, with a trace of metal
for k in (0.6, 1.5): add(tap(4200, 0.02, 0.006), k, 0.012, 0.05)                                                  # ridges brushing the fingertips
felt(T['low1'] + 0.02); add(tap(3000, 0.03, 0.01), T['p0'] + 0.75, 0.02, -0.1); felt(T['p2'] + 0.05)
add(tap(3000, 0.03, 0.01), T['l0'] + 0.75, 0.02, 0.05); felt(T['r1'] + 0.02, 0.06); add(tap(3400, 0.03, 0.01), T['r1'] + 0.13, 0.02, 0.05)
finish()
