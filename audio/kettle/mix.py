# "Why Can a Kettle Get Noisy Before It Boils?" sound mix: dialogue, a quiet score, room air,
# the switch, a kettle rumble that builds from the water and changes character, and the click off.
import sys; sys.path.insert(0, 'audio')
from mixlib import *
C = start('kettle'); T = C['T']; DUR = C['dur']
score('G', 80, quiet=lambda t: 0.4 if t < 3.8 else 0.85)
bed(0, DUR, 240, 0.005)
add(tap(1800, 0.04, 0.015), T['on'], 0.02, 0.2)                                  # switch on
n = 8; span = (T['off'] - T['on']) / n                                           # stepped build: low rumble first, brighter hiss later
for i in range(n):
    t0 = T['on'] + i * span; k = (i + 1) / n
    bed(t0, t0 + span + 0.3, 320 + 500 * k, 0.003 + 0.006 * k)
    if i < n - 2: bed(t0, t0 + span + 0.3, 1800 + 600 * k, 0.004 * k * (1 - 0.5 * k))
add(tap(1500, 0.05, 0.02), T['off'], 0.024, 0.2)                                 # click off
bed(T['off'], min(DUR, T['off'] + 4), 300, 0.003)
finish()
