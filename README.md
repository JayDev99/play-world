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

## Runway Stars

A third, separate game in `runway-stars/`, with its own icon, install and offline cache. Each round has a theme: dress a 3D model, walk the runway, strike poses, and five random made-up voters give star scores. Most stars wins. One or two players, free dress-up, and a lookbook of saved outfits.

- `doll.js` builds the model (body, face, hair, fabrics); `wardrobe.js` has every piece of clothing and the themes; `stage.js` has the dressing room, runway and poses; `game.js` has the rules, controls and sound.
- To add clothes, add an entry to a rack in `wardrobe.js`. Its picture on the rack is drawn from the 3D model.
- Bump `CACHE` in `runway-stars/sw.js` on each release.

## Oodles

A fourth, separate game in `oodles/`, with its own icon, install and offline cache. A giant 3D pretend store with 13 departments: fill the cart from shelves that never end, scan it at the checkout, pay with a magic card that never runs out, do pretend jobs to earn wallet money, and decorate a mansion of 12 big rooms (more can be added), where furniture lines up straight. All money is pretend. Two shoppers, each with their own look, cart and house.

- `goods.js` has the building kit and every item for sale; `store.js` has the store, shoppers, carts, checkout and rooms; `game.js` has the rules, controls and sound.
- To add something to sell, add one `sell(...)` line in `goods.js`. Its shelf picture, colors, patterns and sizes come from that.
- Bump `CACHE` in `oodles/sw.js` on each release.

## Our Town

The shared world, in `town/`, with its own icon, install and offline cache. Up to ten players walk around one 3D town, see each other live, wave, high five, hug, dance, and look for ten stars together. The other games are its buildings and open inside it. Play on several tablets, or two side by side on one.

- `world.js` builds the town; `people.js` moves the characters (the models and clothes come from `runway-stars/doll.js` and `wardrobe.js`); `link.js` is the live link between tablets; `game.js` has the rules, controls and screens.
- The live link uses a Firebase Realtime Database. Put its address in `config.js` and paste `database.rules.json` into the database's Rules. With no address, the town works on one tablet only.
- Tablets meet with a 12-character family code, and each player takes one of the ten seats (`SEATS` in `link.js`, `a` to `j` in the rules). Only places, moves, outfits and found stars are sent, never names. A player's entry is deleted when their tablet leaves.
- Bump `CACHE` in `town/sw.js` on each release, and also when `doll.js` or `wardrobe.js` change.
