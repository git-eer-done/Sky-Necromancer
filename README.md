# Bolt & Bones

(Project name: Sky-Necromancer)

A spooky, child-friendly touch game. You are Lord Voltmoor: raise an Army of the Dead, zap lightning, topple fifteen villages, and call down a Bone Dragon.

- **Play locally:** `python3 -m http.server 8613`, then open http://localhost:8613
- **Change numbers and words** (villages, characters, difficulty 1-10, upgrades, mods): `js/data.js`
- **Game rules:** `js/game.js` · **Drawing and lightning:** `js/world.js` · **Music and sounds:** `js/audio.js` · **Screens and touch:** `js/main.js`
- **Artwork:** prompts in `tools/prompts.txt`, painted sheets in `art-src/`, logo and icon in `tools/logo.html`, game-ready pictures in `assets/`
- **Villages 6-15, bosses and walking poses:** prompts in `tools/prompts2.txt`, painted by `tools/generate-art2.sh`, cut by `tools/process-art2.py` (run it after `process-art.py`, never before); grounds and skies by `tools/make-scenery2.py`
- **After any change:** run `tools/make-offline-list.sh <new version>`, or pinned iPads keep showing the old version
- No build step. Host the folder on any https static host.

Uses three.js (MIT) and the Andika and Jolly Lodger fonts (SIL OFL).
