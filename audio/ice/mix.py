# "Why Does Ice Float in Water?" sound mix: dialogue, a quiet score, room air,
# the cube meeting the water, the tongs set on the tray.
import sys; sys.path.insert(0, 'audio')
from mixlib import *
C = start('ice'); T = C['T']; DUR = C['dur']
score('F', 82, quiet=lambda t: 0.4 if t < 4.2 else 1.0)
bed(0, DUR, 240, 0.006)
add(tap(900, 0.1, 0.04), T['open'] + 0.14, 0.02, 0.15); add(swish(0.35, 500, 2200), T['open'] + 0.14, 0.012, 0.15)   # a gentle plop, no splash
add(tap(2600, 0.05, 0.02), T['set'], 0.014, 0.4); add(tap(3400, 0.04, 0.015), T['set'] + 0.06, 0.008, 0.4)            # tongs on the steel tray
finish()
