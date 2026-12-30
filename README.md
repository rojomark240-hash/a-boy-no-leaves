# The Boy With No Leaves

A vertical animated short. In this world every lie grows on your head as a plant.
Three.js draws each frame in headless Chromium; FFmpeg joins the frames.

## How the code fits together

| File | What it does |
| --- | --- |
| `src/main.js` | Story beats (57 shots), cameras, lighting moods, props, `window.renderFrame(t)` |
| `src/lib.js` | Characters (rig, poses, hand reach, faces), story plants, mesh merging |
| `src/face.js` | Expression presets, face drawing, mouth shapes |
| `src/sets.js` | Locations: street, yard, grandma's, bedroom, school, court, classroom, dining room |
| `src/nature.js` | Instanced grass, leaves, flowers, shingles, floor mirror |
| `src/mats.js` | PBR material library and size-true UVs |
| `src/env.js` | Environment maps |
| `src/post.js` | Occlusion, depth of field, haze, bloom, tone mapping |
| `render.cjs` | Drives the browser and writes frames |
| `tts.py`, `mix.py` | AI narration and audio track |
| `voice.json` | Length of each spoken line; shot timing follows it |
| `beats.json` | Narration and timing, rewritten by `render.cjs` |

## Run

    npm install
    npx playwright install chromium
    npm run stills     # one test frame per shot, in st/
    npm run frames     # full frames in f/ (stops after ~270 s; run again to resume)

Join the frames (after `python mix.py`):

    ffmpeg -framerate 30 -i f/%05d.jpg -i voice_full.wav -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -shortest out.mp4

The frame renderer skips frames that already exist. Delete `f/` after changing the code.

## Narration

    pip install -r requirements.txt
    python tts.py && python mix.py

`tts.py` needs `tts/kokoro.onnx` and `tts/voices.bin`: download `kokoro-v1.0.onnx` and
`voices-v1.0.bin` from the `model-files-v1.0` release of `thewh1teagle/kokoro-onnx` and rename them.
