# NoiseKin
A pocket field guide to imaginary life hiding in ordinary sounds. A three-second recording becomes a procedural animated species. Friends can combine specimens without sending the recordings.

## Demo target
A judge makes a sound, sees how its measured properties affect anatomy, then combines it with a second specimen. The app should work without a microphone by accepting local audio and offering generated examples.

## Run
Open index.html directly or use Node.js 24 and npm start at http://127.0.0.1:3197/. Microphone access needs a supported secure browser or localhost. Use HTTPS on a phone. The bundled examples are synthetic signals analyzed locally and do not play audio.

## 45-second demo
1. Ask a judge to make a ridiculous sound for three seconds. Save their creature.
2. Compare a sustained hum with rapid claps. Choose Sound DNA to explain the difference in eyes, antennae, fur and body.
3. Fuse the clap with the first creature. Export the hybrid card or share a link. A friend can save the visitor and combine it with a recording of their own.

## Design and limits
The browser decodes the first channel and analyzes at most three seconds using 25 ms frames. It estimates RMS sustain, transient density, weighted zero crossings and sample differences. These are heuristic scores, not machine learning or a person identifier. Similar recordings can yield different names and colors. The seed controls 18,600 projected fibers. The eyes and body respond to pointer input and time.

No back-end audio storage. The guide stores at most 24 numeric specimens on the device. Each shared fragment encodes four scores and 48 loudness values. Anyone with the link can see that information. Links have no revocation. Offline users can paste the code via Share > Load a code. Import limit is 12 MB. Use non-sensitive clips. Reloading loses unsaved creatures.

## Verification
Run npm run build after source edits, then npm test. Optional browser tests use Playwright, Chrome, synthetic WAV data and a simulated microphone. Run node browser.test.cjs with Playwright installed.

Created by Swarup Holkar, Team CodeWithSwarup, with AI coding assistance.
