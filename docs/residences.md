# Building a residence

A guide for adding one enterable residence, written so that a person or a coding agent can take one on their own.

## Where things stand

| Residence                                                                   | Today                                                                                                              |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| New Residence Building (NRB)                                                | Model, walkable floors, doors, seats and tests. The best example to copy.                                          |
| Blair, Fergus, Hespeler                                                     | Models and Phillip Square. The Blair shops are walk-in. Suites are out of scope, see [residence.md](residence.md). |
| Elora House                                                                 | Model and walk-in shops, see [elora.md](elora.md).                                                                 |
| Village 1, Mackenzie King Village, UW Place, Minota Hagey, Claudette Millar | No dedicated model or module.                                                                                      |
| Conrad Grebel, St. Jerome's, United, Renison residences                     | No dedicated model or module.                                                                                      |

## Rules

- One residence per branch and per pull request.
- Common areas first: entrance, lobby, lounges, stairs, hallways. Then one example room if there is a public source for it.
- Work from public photos and plans, and list them in `public/credits.md`. Say what is estimated.
- Do not copy floor plans or survey imagery into the repository or the game.
- Leave other buildings alone.

## Layout

Put new residences in their own folder, so parallel work does not collide:

```
src/residences/<id>/
  frame.js   position and angle on the map
  floor.js   walkable heights, doors, room names
  walls.js   collision lines
  build.js   what gets drawn
test/residence-<id>.test.js
```

Inside these folders, write imports with the file extension (`"../../build.js"`). The Node test loader only adds `.js` for imports of the form `./name`.

## Wiring into the map

Each of these needs a small edit. Keep it to an import and a line or two.

| File                  | Add                                                                    |
| --------------------- | ---------------------------------------------------------------------- |
| `src/architecture.js` | Call the build function, and skip the generic shell for this footprint |
| `src/openings.js`     | The doors                                                              |
| `src/motion.js`       | The walkable height                                                    |
| `src/main.js`         | The room name shown on screen                                          |
| `src/places.js`       | The map destination                                                    |

To see how NRB does each one, search for `nrb` in those files.

## Done means

- [ ] You can walk in through the real entrance and back out.
- [ ] Every stair and hallway works in both directions. Test this with `walkBothWays`, as [test/nrb.test.js](../test/nrb.test.js) does.
- [ ] Nothing floats, and no surfaces flicker where they overlap.
- [ ] The generic shell no longer shows through.
- [ ] `npm test` and `npm run build` pass.
- [ ] The pull request has screenshots of the outside, the entrance and each room.
- [ ] It has been walked on a desktop and in a phone-sized window.

## Brief for a coding agent

Copy this and fill in the name.

> Build the public areas of **\<residence\>** so a player can walk in. Read `docs/residences.md` and follow it. Study `src/nrb*.js` and `test/nrb.test.js` first. Before writing code, list your photo sources and a floor sketch with the parts you are estimating, and stop for review. Work only on your own branch and folder. Open a pull request with screenshots. Do not merge or deploy.
