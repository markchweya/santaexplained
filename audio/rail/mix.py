# "Why Does the Escalator Handrail Move Too?" sound mix: dialogue, a quiet score, atrium air,
# a steady low escalator hum, Santa's footsteps on and off, and a soft hand on the rail.
import sys; sys.path.insert(0, 'audio')
from mixlib import *
C = start('rail'); T = C['T']; DUR = C['dur']
score('D', 84, quiet=lambda t: 0.4 if t < 4.4 else 1.0)
bed(0, DUR, 300, 0.007); bed(0, DUR, 110, 0.006)                      # atrium air and the machine's hum
for i in range(5): add(thud(0.05, 260), T['w0'] + 0.35 + i * 0.6, 0.016, -0.2)   # walking to the step
add(thud(0.06, 420), T['board'], 0.02, -0.1)                           # boot onto the metal tread
add(swish(0.25, 400, 1400), T['board'] - 1.0, 0.008, 0.1)              # hand onto the rail
for i in range(6): add(thud(0.05, 260), T['exit'] + 0.3 + i * 0.58, 0.016, 0.2)  # walking clear
finish()
