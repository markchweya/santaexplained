# santaexplained

Code-built 3D animated shorts for the santaexplained YouTube channel.

- `web/` - three.js scenes (Santa rig, village, cloud, landscapes) rendered frame by frame
- `audio/` - voice synthesis (`voice.py`) and music/sound mix (`music.py`); the .wav files they produce are not kept in the repo
- `tools/` - script that tags and schedules an uploaded video on YouTube
- `render/` - headless Chromium frame renderer and contact-sheet tools
- `out/` - build output (videos and images are not kept in the repo; only the episode description is)

## Setup

    npm install
    python3 -m venv .venv && .venv/bin/pip install kokoro-onnx soundfile numpy scipy faster-whisper
    mkdir -p models && cd models && for f in kokoro-v1.0.onnx voices-v1.0.bin; do curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$f; done

## Build an episode

    .venv/bin/python audio/voice.py 0.97     # voice + word timings
    .venv/bin/python audio/music.py          # full audio mix
    python3 -m http.server 8765 &            # from the repo root
    cd render && node render.cjs 0 1755      # frames (split the range across workers)
    ffmpeg -framerate 24 -i frames/f_%05d.jpg -i audio/mix.wav -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest out/episode.mp4

## Languages

Newer episodes use more than JavaScript and Python, each where it does a real job:

- **TypeScript** (`web/*.ts`): episode scripts. `npm run build:ts` compiles them, `npm run check:ts` type-checks them.
- **GLSL** (`web/shaders/`): surface shaders, loaded by the episode script and spliced into the three.js materials.
- **CSS** (`web/*.css`): the moving parts of the teaching diagrams, as keyframe animations the renderer holds paused and seeks frame by frame.
- **Rust** (`tools/rs/`): command-line tools. `echo` makes echoes and room reflections from a voice recording; `framefix` finds and repairs flashed frames. Build with `npm run build:rs`.
- **Python** (`audio/`): voice, timing and the sound mix.
