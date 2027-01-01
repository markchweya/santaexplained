# "Why Can a Quickly Stretched Rubber Band Warm Up?" sound mix: dialogue, a quiet score, room air,
# the band stretching and easing back, the rig's slider, and grips set down on the mat.
import sys; sys.path.insert(0, 'audio')
from mixlib import *
C = start('band'); T = C['T']; DUR = C['dur']
score('D', 88, quiet=lambda t: 0.45 if t < 2.6 else 1.0)
bed(0, DUR, 250, 0.007)
add(swish(0.5, 500, 1300), T['st'], 0.035, -0.1)                                   # the quick stretch: a low rubbery creak
add(swish(0.35, 600, 1500), T['r1'], 0.03, 0.2); add(tap(2400, 0.03, 0.01), T['r1'] + 0.35, 0.02, 0.2)      # rig: slider pulled, stop reached
add(swish(3.4, 300, 700), T['rs0'], 0.012, 0.2)                                    # the slow stretch, barely audible
add(swish(3.2, 350, 800), T['rel0'], 0.012, -0.1)                                  # Santa easing the band back
add(swish(0.3, 700, 1600), T['rr'], 0.028, 0.2); add(tap(2200, 0.03, 0.01), T['rr'] + 0.3, 0.02, 0.2)       # rig: rapid relaxation
for s in (-0.08, 0.08): add(thud(0.07, 380), T['dn1'] + 0.02 + s * 0.3, 0.035, s * 3)                       # rings touch the mat
for s in (-0.08, 0.08): add(thud(0.09, 300), T['open'] + 0.5 + s * 0.4, 0.04, s * 3)                        # grips tip over onto felt
finish()
