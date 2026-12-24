# Play World

A safe, offline play world for young kids (about ages 4 to 9), built as an installable web app (PWA).

Kids pick a player, design their own buddy, and walk around a little world with a building for each game: Balloon Pop, Fruit Catch, Memory Match, Coloring, Music Maker, Count It!, Letter Fun, Jumpy Hop, Maze Path, Peekaboo Bunnies, Color Bubbles, Picture Puzzle, Copy Cat and Shape Finder.

- No chat, no ads, no accounts, no purchases. Progress is saved on the device only.
- Works offline once installed (service worker in `sw.js`).
- Grown-ups area: hold the "Grown-ups" button for 3 seconds.

Everything lives in `index.html`, with `manifest.webmanifest`, `sw.js` and `icons/`. No build step.

## Cat and mouse

A second, separate game in `cat-and-mouse/`, with its own icon, install and offline cache. You are the cat, and a mouse is hiding somewhere in the living room, kitchen, garden or bedroom. One player, or two taking turns to hide the mouse.

- `models.js` builds the cat, the mouse, the rooms and the 28 hiding places; `game.js` has the rules, controls and sound.
- Bump `CACHE` in `cat-and-mouse/sw.js` on each release.
