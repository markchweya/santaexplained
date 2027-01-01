# "Why Does an Echo Answer Back?" - Short, 2 January 2027. Each entry: (sequence, shot, speaker, text[, pause before])
# The returned "Hello?" is not spoken: tools/echo (Rust) makes it from the first line's recording.
VOICES = {'S': ([("bm_george", 0.55), ("am_santa", 0.45)], 0.9)}
POST_END = 3.4
SCRIPT = [
 (1,'A','S',"Hello!", 2.4),
 (1,'A','S',"That second voice was not another Santa hiding at the end of the hall. It was an echo.", 3.4),
 (1,'B','S',"Sound from my voice travelled through the air, reached a surface, and some of it reflected back toward us.", 1.6),
 (1,'C','S',"Because the reflected sound had farther to travel, it arrived later. With enough delay, we hear it as a separate repeat.", 1.5),
 (1,'D','S',"In a smaller or more complicated space, reflections may overlap instead, producing reverberation rather than one clear answering word.", 1.8),
 (1,'E','S',"So the wall has not learned my name. It has returned part of my sound.", 2.6),
 (1,'E','S',"Santa Explained.", 2.2),
]
