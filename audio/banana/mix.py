# "Why Does a Cut Banana Turn Brown?" sound mix: dialogue, a quiet score, kitchen air,
# one knife cut onto the board, the knife laid down, the slice and the plate set down.
import sys; sys.path.insert(0, 'audio')
from mixlib import *
C = start('banana'); T = C['T']; DUR = C['dur']
score('G', 86, quiet=lambda t: 0.4 if t < 3.6 else 1.0)
bed(0, DUR, 260, 0.006)
add(swish(0.12, 1800, 4200), T['cut'] - 0.12, 0.012, 0.3)          # blade through the fruit
add(thud(0.06, 520), T['cut'], 0.05, 0.3)                          # blade meets the board
add(tap(2800, 0.05, 0.02), T['kd1'], 0.018, 0.4)                   # knife laid flat
add(thud(0.04, 700), T['mv1'], 0.018, 0.05)                        # slice onto the plate
add(tap(1500, 0.06, 0.02), T['p1'], 0.022, -0.2); add(thud(0.06, 380), T['p1'], 0.03, -0.2)   # plate set down
finish()
