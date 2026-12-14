# Park visual audit

Art direction from the owner: the park should feel like a GTA city. Believable and dense, not a 1:1 replica of the survey. Spaces should not feel too open. Condense the large empty expanses, and fill what is left with soft, loose detail: shrub clumps, tree groups, worn grass, flowerbeds, benches, bins, lamp posts. A playing surface stays open so it can be played on. The lawn around it should not.

Two problems outrank the rest. The ground reads as too open, flat, and empty, and the colours are flat. Each item below is one pull request. Do not fold a colour pass into a terrain edit, or a tree pass into a building edit.

Shots are from `scripts/park-audit-shots.mjs` on the dev server (the production build has no free camera). Desktop is 1440×900. The two mobile shots are 390×844. Re-run the same cameras after a merge:

```
npm run dev
node scripts/park-audit-shots.mjs
```

`SHOT=12` retakes one id. Aerial shots ease the fog so the layout is readable. Every other shot uses the game fog, exposure, and draw distance.

## Do not regress

The 1967 bandshell was demolished in February 2026. There is no bandshell mesh in the game, and the old site (about 229, 700) is grass. Leave it as lawn. [CTV, 27 Feb 2026](https://www.ctvnews.ca/kitchener/article/waterloos-iconic-bandshell-torn-down/).

The Barnshell is not a building. OSM marks `amenity=stage` at 43.46728, −80.53158 (about 714, 819), on the slope behind the Eby barn, and the [Waterloo Band](https://waterlooband.com/the-barnshell/) describes a temporary lawn stage. Do not model a shell.

Lions Lagoon is gone. It is not in the source, and it should stay that way.

The ION chain-link along the corridor matches the station photograph. The Grist Mill, its wheel, and the red truss are the structures that already read. The splash pad sprays sit on the city coordinate 43.46568, −80.53350.

## Ranked

1. West lawns are too open, flat, and empty.
2. The ground colours are flat: one grass, and three grays that read as one web.
3. East Field and the station approach are a flat empty plane, and both soccer pitches have had their grade removed.
4. The paved surfaces are a gray web with stray grass islands, instead of one trail.
5. The Eby barn is a generic red shed. The Barnshell should stay a lawn.
6. Playgrounds read as primary-colour toys. The west natural-play area is missing.
7. The fountain basin is right, and the plaza around it is the wrong material.
8. Trees are four cloned models in rows. The shore has no willows, and distance trees turn into cards or sticks.
9. The log schoolhouse has no sign and no porch, and it sits behind an empty lot.
10. The creek channel is painted with the path texture.

## Stage 1 — path layout and the empty ground

### 1. West lawns are too open, flat, and empty

![West lawns](park-audit/12-west-lawns-trees.png)

Standing at the Hilltop, the view is one mown plane, a hairline path, a picnic table, and a cloned row of maples and spruce. Grass is the largest surface in the park, 457,940 m², and the three biggest pieces are about 74,000, 40,000, and 35,000 m². The 2024 aerial shows open lawn as the exception, with mature canopy closing the edges of every field ([Waterloo Park aerial view 2024](https://commons.wikimedia.org/wiki/File:Waterloo_Park_aerial_view_2024.jpg), CC BY 4.0).

The playing surface of West Field stays clear. The lawn around it, from the Hilltop shelter across to the old bandshell site, is the empty expanse.

**One PR.** Dress that lawn only. Add shrub clumps and tree groups in `src/park-trees.js`, worn-grass colour variation on the existing grass faces in `src/waterloo-park.js`, and flowerbeds, benches, bins, and lamp posts beside the path. `src/park-beds.js` already places beds at the lake and can take the clumps. Do not retile paths and do not touch the pitch triangles.

### 2. Flat colours

![Aerial](park-audit/01-aerial-overview.png)

![Laurel Trail](park-audit/03-laurel-trail-spine.png)

Trail, path, and walk are three tints of the same road and path scans, so they read as one gray:

```20:30:src/waterloo-park.js
const surfaces = {
  grass: ["grass", 1, 1, 1],
  garden: ["humus", 1.23, 1, 0.82],
  field: ["grass", 0.72, 0.92, 0.88],
  ...
  trail: ["road", 1.46, 1.49, 1.53],
  path: ["path", 1.37, 1.31, 1.19],
  walk: ["path", 1, 1, 1],
```

Grass is one even green. Field is that same grass, slightly cooler. The mobile trail shot shows the same cracked gray, with a bin planted in the middle of the lens and no bike lane against a walk.

![Mobile trail](park-audit/13-mobile-laurel-trail.png)

The real Laurel Trail is a 3.5 m asphalt cycleway (OSM `highway=cycleway`, name Laurel Trail, Trans Canada Trail). The Central Promenade is a separate asphalt footway. They are parallel, not one material.

**One PR.** Retint the park surface table and the `parkChart` tones so trail, promenade, walk, and grass separate at a glance. Worn grass is a second colour on the same grass scan, not a new texture set. Leave the triangle layout for the path PR.

### 3. The soccer pitches are flat, and the east one is the empty plane

![Station lawn, which is the north side of East Field](park-audit/11-ion-laurier-waterloo-park.png)

OSM has two soccer pitches and no elevation on either. West Field is the rectangle with corners near (125, 697), (80, 695), (77, 764), and (122, 766). East Field is the rotated rectangle near (549, 534), (496, 559), (537, 646), and (591, 621). Knight-Newbrough is the university football field beside the park, not one of these.

Ground returns from the 2018 Lake Erie LiDAR tile [`1km175370481202018LLAKEERIE.copc.laz`](https://canelevation-lidar-point-clouds.s3.ca-central-1.amazonaws.com/pointclouds_nuagespoints/ON/Lake_Erie_2018/1km175370481202018LLAKEERIE.copc.laz), class 2, inside those polygons:

| Pitch | Ground returns | Elevation | Shape |
| --- | --- | --- | --- |
| West Field | 27,191 | 327.30–328.88 m, median 327.92 | Rises about 1.1 m from the southwest corner to the northeast. The inner quarter and the rest differ by 1 cm, so it is a slope, not a centre bowl. |
| East Field | 77,550 | 326.12–329.35 m, median 327.56 | Falls about 1.8 m from the north side (~328.4 m) to the south side (~326.6 m). Inner versus outer differs by 2 cm. The dip is the low south end. |

The 2012 [Outdoor Sports Field Strategy](https://www.waterloo.ca/media/yehlynlw/outdoor-sports-field-strategy.pdf) already asked for East Field to be regraded "to ensure positive drainage." A nadir photo does not show this grade. The ground returns do.

Sampled on the game mesh, inside the same polygons:

- West Field, 40 samples, all kind `field`: −6.630 to −6.429 m. About 20 cm of relief. Against the survey baseline of 333.68 m, that plane sits near 327.1 m, below the LiDAR median, with the cross-slope removed.
- East Field, 74 samples, 69 of them kind `field`: −0.127 to 0.000 m. About 13 cm of relief, on the station datum, roughly 6 m above the LiDAR median. Shot 11 is that plane. The feet are at y = 0.

`parkLevel` also forces Knight-Newbrough's 110-yard turf to +0.039 m (`src/park-grade.js`). That stadium surface was rebuilt in 2023 and should stay level. This PR is the two city pitches.

**One PR.** In `src/park-land.json` only, put the LiDAR cross-slope back on the `field` triangles of West Field and East Field. West rises about a metre toward the northeast. East falls about 1.8 m toward the south. Do not invent a centre bowl the returns do not have, and do not restyle the grass in the same change.

### 4. The paths are a gray web

Trail + path + walk is 52,077 m² in 98 pieces. The two largest are about 16,900 and 15,700 m² and run for hundreds of metres. A single 3.5 m Laurel Trail over 1.2 km would be about 4,200 m². Grass is broken into 315 pieces, 79 of them under 25 m², which is where the stray islands come from. OSM in the park bbox (−80.5385, 43.4640, −80.5250, 43.4700) has 358 footways, 73 paths, and 19 cycleways. Paving all of them at similar width is what made the web.

**One PR.** Collapse the web to two readable lines: the Laurel / Trans Canada cycleway, and the Central Promenade footway. Delete the stray grass islands by joining them back into the lawn. What used to be extra pavement becomes lawn, then the dressing PRs can put clumps on it. Do not add a third gray. The creek-bed mispaint is issue 10, a separate change, because it is a face classification rather than a deletion.

## Stage 2 — structures and playgrounds

### 5. The Eby barn is a generic shed

![Eby barn and the playground in front of it](park-audit/04-eby-barn-barnshell.png)

The red building in the middle distance is a small gable with an X on the door. The real farm barn is the larger red-roofed barn the survey kept; the old pens are already open lawn, which is correct (`docs/waterloo-park.md`). The slope behind it is the Barnshell. Leave that slope open.

**One PR.** Massing only, in `models/EbyFarm.blend`: a longer barn, the red roof, and the farmhouse relationship. No stage, no shell, no new paths.

### 6. Playgrounds read as toys, and the west one is missing

![Eby playground](park-audit/05-eby-playground.png)

![East playground](park-audit/06-east-playground.png)

The city lists five playgrounds ([playgrounds page](https://www.waterloo.ca/parks-and-trails/waterloo-park/waterloo-park-playgrounds-sports-fields-and-skatepark/)):

1. East side, with swings.
2. Splash pad playground, with swings, next to the skatepark.
3. Waterloo Park playground #2, swings, slides, climbing.
4. Eby Farm, accessible rubber and an AAC board.
5. Father David Bauer Drive, natural play: climbing, balance, sand, and water. OSM places that cluster near 43.46423, −80.53531 (about 293, 987).

The Eby shot is primary-colour boxes and a beige slide on a sand polygon. The city's own completion photos show orange monarch shades, a tractor, and rubber surfacing. The east shot is a generic red swing set, and `parkName` calls that spot Silver Lake because the lake box (x > 600, z 945–1188) swallows it. The west lawn shot has no natural-play structures at all. `parkName` only labels the Eby playground.

**One PR.** Replace the Eby toy boxes with the rubber playground from the city photos, and add the west natural-play cluster near (293, 987) so that lawn stops being empty. Name the east and west areas in `parkName`. Leave the splash pad itself alone; it is already in the right place.

### 7. The log schoolhouse has the logs and nothing else

![Log schoolhouse](park-audit/08-log-schoolhouse.png)

The shell shows horizontal logs on a pale base, which is the right idea, and then stops. The historic building has a board gable, a plank door, X-braced porch rails, and a sign reading "FIRST SCHOOL HOUSE IN WATERLOO - Built 1820" ([First School in Waterloo, Ontario (1820)](https://commons.wikimedia.org/wiki/File:First_School_in_Waterloo,_Ontario_(1820).jpg), CC BY-SA 4.0; [Historic Waterloo](https://www.historicwaterloo.ca/buildings/waterloopark)). The foreground of the shot is an empty striped lot. At this stand the detailed model had not replaced the shell (`ready: false` in the manifest), so a player on the lot never sees a closer version either.

**One PR.** In `models/EastPicnic.blend`, add the board gable, the sign, and the X-braced porch to the schoolhouse. The striped lot in front is a lot and stays. The bare grass between the stalls and the porch is the empty part: a shrub clump and a bench there belong in the tree-group PR, not in this building change.

### What already reads

![Grist Mill](park-audit/09-grist-mill.png)

![Lake bridges](park-audit/10-bridges.png)

The mill, the wheel, and the red truss are recognizable against the [2024 aerial](https://commons.wikimedia.org/wiki/File:Waterloo_Park_aerial_view_2024.jpg). The near shore in the bridge shot is a flat green bank, which the dressing PR covers. Do not rebuild the mill to fix the bank.

The station retake shows glass shelters, catenary, and the chain-link, with the headhouse small between the trees. The real platform is a wood-clad sign wall reading "Laurier – Waterloo Park" with a yellow tactile edge ([Laurier–Waterloo Park Station, Oct 2017](https://commons.wikimedia.org/wiki/File:Laurier%E2%80%93Waterloo_Park_Station_Oct_2017.jpg), CC0). That sign is worth a small follow-up only after the empty foreground in shot 11 is dressed. It is not its own item in this ranking.

## Stage 3 — trees and foliage

### 8. Four models, in rows

`src/park-trees.js` plants species 0, 1, and 2 (maple, birch, spruce). Willow is loaded as species 3 and never planted in the park. The fountain approach is full of scale-0.41 saplings. The west shot is a row. The 2019 lake photograph is a continuous mixed canopy with willows on the water ([Silver Lake, 11 Oct 2019](https://commons.wikimedia.org/wiki/Category:Silver_Lake_(Waterloo,_Ontario)), and the aerial is the same canopy seen from above).

Distance trees become white cards at the fog line in the aerial, and the earlier mobile trail view showed bare branch cards beside leafy crowns. `src/detail.js` swaps batches out past about 153 m.

**One PR.** In `src/park-trees.js`, break the rows into groups, plant willows on the Silver Lake shore, and drop the orchard spacing around the barn. Keep the playing fields clear. A second, separate PR in `src/detail.js` should stop the far card from drawing as a white blob or a bare stick. Do not do both in one change: one is a planting list, the other is the distance shader.

## Stage 4 — water, lighting, and polish

### 9. The fountain is in the right place, on the wrong plaza

![Silver Lake fountains](park-audit/02-silver-lake-fountains.png)

The circular basin, the steps, the misting metal trees, and the blue umbrellas match the city description: three displays, a circular fountain with "Waterloo Park" letters, a cascade, misting trees, and no swimming ([fountains page](https://www.waterloo.ca/parks-and-trails/waterloo-park/waterloo-park-splash-pad-and-fountains/)). The 2024 photograph is a pale concrete disc, a black basin, benches in planters, and young trees in mulch ([Waterloo Park Fountain area 2024](https://commons.wikimedia.org/wiki/File:Waterloo_Park_Fountain_area_2024.jpg), CC BY 4.0).

In the game the approach is cracked asphalt (the `road` faces around z 920–930), the disc is broken tan pavers plus grass, the letters are missing, and a bike rack and a Lime scooter sit on the axis. The jets themselves, in `silverFountains()`, are at the right spot.

**One PR.** In `models/SilverLake.blend` and the nearby `road` faces, make the disc one pale concrete surface and add the letter band. Move the bikes off the axis. Do not retint the whole park in this change.

### 10. The creek is wearing the path

In the trail shot, a tan path ribbon runs in the channel beside the gray water. Those faces are classified as path or walk in `src/park-land.json` and pick up the path scan. The water material is a blue-green tint of the water scan (`water: ["water", 0.72, 1.35, 2.42]`), which is enough once the channel is actually water.

**One PR.** Reclassify the channel faces as water or cobble. Do not move the banks.

### Splash pad and skatepark

![Splash pad and skatepark](park-audit/07-splash-pad-skatepark.png)

![Mobile splash pad](park-audit/14-mobile-splash-pad.png)

The sprays, the shade sail, the benches, and the skate bowls are in the right place. The desktop view is mostly the Bauer lot, which is a real lot and stays. The flat green hill behind the bowls is the empty expanse. A tree group on that hill belongs in the planting PR. Do not rebuild the splash to fix the hill. The city page is the reference for the wet apron and the turf islands.

## Build order

| PR | Issue | Files |
| --- | --- | --- |
| 1 | West lawn dressing | `src/park-trees.js`, `src/park-beds.js`, `src/waterloo-park.js` grass tint, set dressing for benches, bins, lamps |
| 2 | Surface colours | `src/waterloo-park.js` `surfaces` and `parkChart` |
| 3 | Soccer-pitch grade | `src/park-land.json` field triangles only |
| 4 | One trail, delete the web | `src/park-land.json` trail, path, walk, and the grass islands |
| 5 | Eby barn massing | `models/EbyFarm.blend` |
| 6 | Eby rubber play and west natural play | Eby play meshes, a small west cluster, `parkName` |
| 7 | Schoolhouse sign and porch | `models/EastPicnic.blend` |
| 8a | Tree groups, shore willows, the school-porch clump, and the hill behind the skate bowls | `src/park-trees.js` |
| 8b | Distance tree cards | `src/detail.js` |
| 9 | Fountain disc and letters | `models/SilverLake.blend`, the road faces north of the jets |
| 10 | Creek channel classification | `src/park-land.json` |

Re-run `node scripts/park-audit-shots.mjs` after each merge. Shots 12, 11, 01, and 03 are the ones that should change first.
