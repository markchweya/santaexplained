# "How Does Water Roll Off a Duck?" sound mix: dialogue, a quiet score, open-air pond ambience,
# a feather shake, soft preening rustles, and one small drop landing.
import sys; sys.path.insert(0, 'audio')
from mixlib import *
import numpy as np
C = start('duck'); T = C['T']; DUR = C['dur']
score('D', 84, quiet=lambda t: 0.4 if t < 3.4 else 1.0)
bed(0, DUR, 420, 0.008)
rng = np.random.default_rng(8)
for i in range(7): add(swish(0.09, 900, 3200), T['sh0'] + 0.1 + i * 0.11, 0.014, 0.1)          # the shake
for i in range(9): add(swish(0.22, 1600, 4800), T['pr1'] + i * 0.5 + 0.1 * rng.random(), 0.006, 0.1)   # bill through feathers
add(tap(2300, 0.05, 0.012), T['hit'], 0.028, 0.05); add(tap(1500, 0.09, 0.03), T['hit'] + 0.05, 0.014, 0.05)   # the drop meets the pond
finish()
