# Building a residence

A guide for adding one enterable residence, written so that a person or a coding agent can take one on their own.

## Where things stand

| Residence                    | Today                                                                                                              |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| New Residence Building (NRB) | Model, walkable floors, doors, seats and tests. The best example to copy.                                          |
| Blair, Fergus, Hespeler      | Models and Phillip Square. The Blair shops are walk-in. Suites are out of scope, see [residence.md](residence.md). |
| Elora House                  | Model and walk-in shops, see [elora.md](elora.md).                                                                 |
| UW Place                     | Wilmot and Wellesley Courts already have models. See `src/university-place.js` and `src/uwp-*.js`.                 |
| Other residences             | Check `src/model-list.js`, open PRs and work in progress before picking a site.                                    |

Work is underway on UW Place, Claudette Millar Hall, Village 1, Ron Eydt Village, Mackenzie King Village and the university colleges. Coordinate with the maintainers before starting overlapping work.

## Rules

- One residence per branch and per pull request.
- Start with the entrance, lobby, lounges, stairs and hallways. Then one example room if there is a public source for it.
- Work from public photos and plans, and list them in `public/credits.md`. Say what is estimated.
- Do not copy floor plans or survey imagery into the repository or the game.
- Leave other buildings alone.

## Layout

Extend existing modules in place. For a new residence, one possible layout groups its files together.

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

Use the relevant hooks below. Keep edits in shared files small.

| File                  | Add                                                                                                                                                         |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/model-list.js`   | Register the origin for `public/art/<id>.glb`. Include the editable scene in `models/` and generate the distant mesh with `node scripts/mobile-campus.mjs`. |
| `src/architecture.js` | Call the build function, and skip the generic shell for this footprint                                                                                      |
| `src/openings.js`     | The doors                                                                                                                                                   |
| `src/motion.js`       | The walkable height                                                                                                                                         |
| `src/main.js`         | The room name shown on screen                                                                                                                               |
| `src/places.js`       | The map destination                                                                                                                                         |

For a working example, search for `nrb` in those files and read [the NRB entrance and collision code](../src/nrb.js).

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
