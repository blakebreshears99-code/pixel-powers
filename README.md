<img src="assets/icon.svg" width="64" height="64" alt="">

# Pixel Powers

A simplified pixel-art grand strategy game, starting 1 January 1936. Plain HTML/CSS/JS, nothing to build.

## Setting it up (each player, once)

You need **Hearts of Iron IV** installed (the map comes from your own copy) and **Python 3**
([python.org](https://www.python.org/downloads/), tick "Add python.exe to PATH").

1. Get this folder onto your computer (download the ZIP, or `git clone`).
2. Double-click **Setup.bat**. It finds HOI4 through Steam and imports the map into `local/hoi4` (about a minute).
   If HOI4 is somewhere unusual, drag its folder onto Setup.bat.
3. Double-click **Play.bat**. The game opens in your browser. Close the black window to stop it.

Without step 2 the game still runs, on a simpler built-in map.

If you imported the map before the territory recoloring fix, run **Setup.bat** again to generate full-resolution province IDs.

The HOI4 map belongs to Paradox: it is imported on each player's machine, into the git-ignored `local/` folder,
and is never committed or shared. Don't send your `local/` folder to anyone.

## For developers

- Tests: `for t in tests/*.test.js; do node $t; done`
- Balance check (every nation run by the AI, 1936 to Sept 1939): `node tools/sim.js [--difficulty=elite]`
- Dev URL: `index.html?campaign=GER&state=64&tab=doctrine`
