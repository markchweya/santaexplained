# "Why Does an Echo Answer Back?" sound mix: dialogue, a quiet score, hall air, and the returned call.
# The echo and the hall's reflections are made from the voice recording by the Rust tool in tools/rs.
import sys, subprocess; sys.path.insert(0, 'audio')
from mixlib import *
C = start('echo'); T = C['T']; DUR = C['dur']; LN = C['lines']
ECHO = 'tools/rs/target/release/echo'; V = 'audio/echo/voice.wav'
def rust(out, *a): subprocess.run([ECHO, V, out, *map(str, a)], check=True); x, sr = sf.read(out); g = gcd(SR, sr); return resample_poly(x, SR // g, sr // g) if sr != SR else x
score('C', 88, quiet=lambda t: 0.0 if t < 6.4 else min(1.0, (t - 6.4) / 2))
bed(0, DUR, 300, 0.010)
# the call comes back from the far wall: duller, quieter, with a short smear from the side walls
call0 = LN[0]['start'] - 0.1
add(rust('audio/echo/echo.wav', call0, LN[0]['end'] + 0.25, 2300, 0.7, '0:1', '0.047:0.34', '0.093:0.2', '0.16:0.1'), T['echo'] - 0.1, 0.6, 0.12)
# the hall itself: early reflections under everything Santa says
add(rust('audio/echo/hall.wav', 0, DUR, 3200, 0.9, '0.055:0.5', '0.093:0.38', '0.141:0.28', '0.21:0.2', '0.3:0.13', '0.42:0.08'), 0, 0.2, 0)
for dt in (0.45, 1.05): add(thud(0.14, 240), T['step'] + dt, 0.05, -0.1)
add(swish(0.85, 900, 4200), T['sweep'] + 0.25, 0.035, 0.25); add(tap(1400, 0.05, 0.015), T['sweep'] + 1.12, 0.025, 0.25)
finish()
