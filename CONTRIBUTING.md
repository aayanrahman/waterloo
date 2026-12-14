# Contributing

## Setup

Use a current Node.js release and npm.

```sh
npm ci
npm run dev    # play it locally
npm test       # offline checks, a few minutes
npm run build
```

See [Local development](README.md#local-development) for the optional browser checks. Only the maintainer deploys.

## Pull requests

- One change per pull request. A single building or a single bug is a good size.
- Run `npm test` before you open it.
- For anything visible, add a before and after screenshot.
- Keep formatting changes local to your edits. Run `npx prettier --write <files>` on new JS files.

## Where things live

`src/` is flat. Files for one place share a name prefix, so `src/e3*.js` is mostly Engineering 3.

Common suffixes include the following.

| Suffix   | Usually holds                     |
| -------- | --------------------------------- |
| `-floor` | Walkable floors, doors and stairs |
| `-walls` | Collision lines                   |
| `-plan`  | Room and layout data              |
| `-grade` | Ground height outdoors            |

These are conventions, not rules. Read the top of a file before relying on its name.

| Place                                | Files in `src/`                                            |
| ------------------------------------ | ---------------------------------------------------------- |
| Arts Lecture Hall and Arts Quad      | `arts-*`, `lecture-floor`, `lecture-plan`, `lecture-walls` |
| Biology 1 and 2                      | `biology-*`                                                |
| Carl A. Pollock Hall                 | `cph*`                                                     |
| Chemistry 2                          | `chemistry*`                                               |
| Dana Porter Library                  | `library*`, `porter-*`                                     |
| Davis Centre                         | `davis*`                                                   |
| Douglas Wright Engineering           | `dwe*`                                                     |
| Earth Sciences & Chemistry           | `earth*`                                                   |
| East Campus Hall                     | `ech*`                                                     |
| Energy Research Centre               | `erc*`                                                     |
| Engineering 2 and 3                  | `e2*`, `e3*`                                               |
| Engineering 5, 6 and 7               | `engineering*`, `pearl-sullivan*`, `woodbridge*`           |
| Environment 1, 2 and 3               | `ev1*`, `ev2*`, `environment*`                             |
| J. G. Hagey Hall                     | `hagey*`                                                   |
| Mathematics & Computer               | `mc-*`, other `math*`                                      |
| Mathematics 3                        | `math-three*`                                              |
| Modern Languages                     | `modern*`                                                  |
| Needles Hall                         | `needles*`                                                 |
| New Residence (NRB)                  | `nrb*`                                                     |
| Physical Activities Complex          | `pac*`, `fitness*`                                         |
| Physics                              | `physics*`                                                 |
| Psychology, Anthropology & Sociology | `pas*`                                                     |
| Quantum Nano Centre                  | `quantum*`                                                 |
| Science Teaching Complex             | `science*`, `stc*`                                         |
| South Campus Hall                    | `sch*`                                                     |
| Student Life Centre                  | `student*`                                                 |
| Tatham Centre                        | `tatham*`                                                  |
| UW Place                             | `university-place`, `uwp-*`                                |
| University Shops Plaza               | `plaza*`, `west-*`, `pho*`                                 |

Editable Blender scenes are in [models/](models/README.md). Reference notes for each area are in [docs/](docs).

## Shared files

Many areas go through these, so two branches that edit them are likely to conflict. Keep your edits there small.

| File                  | What it does                                              |
| --------------------- | --------------------------------------------------------- |
| `src/main.js`         | Startup, input and the game loop                          |
| `src/model-list.js`   | Registers model origins for streaming and distance meshes |
| `src/architecture.js` | Calls into each building                                  |
| `src/grounds.js`      | Outdoor ground and campus trees                           |
| `src/places.js`       | Map destinations                                          |
| `src/build.js`        | Shared geometry and materials                             |

## Working on several things at once

If more than one person or coding agent is working, give each one a single place from the table above. Use a separate branch for each, for example with `git worktree add ../waterloo-e3 -b e3-fix`.
