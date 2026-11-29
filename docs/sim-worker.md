# The simulation worker

On a slow computer (a school Chromebook is about six times slower than a desktop) one game day costs 75-80 ms.
At speed 5 that is most of every second, and the clock used to run on the page's main thread, where the
map, the screens and the clicks also run. Now the clock runs in a Web Worker, and the page only draws.

## How it fits together

```
 page (main thread)                                     worker (src/simworker.js)
 ------------------                                     -------------------------
 campaign.js  --reads-->  game  (a MIRROR)              the REAL game
                          built by the same               same src/game/*.js (importScripts),
                          createGame / loadGame           same createGame / loadGame call
                          call, never ticks               runs the clock at the chosen speed
              --orders->  runs the order (answer now) -- call --> runs it on the real game
                                                      <- patch -- rows that changed + hook calls
              <-hooks---  applySync(patch), then hooks
```

* **The mirror is a real game.** The page builds its game exactly as before. `src/simclient.js` then makes it a
  mirror: its clock never runs (`step` does nothing), and the worker's patches bring it up to date in place
  (`game.applySync`, `army.applySync`). Every read the screens make (`game.resources`, `army.stats(d)`,
  `canBuild`, `diplomacy.opinion`...) works unchanged, because it runs the same code over the same data.
* **Rows.** `game.syncState()` reads the game as rows: per nation (`n` rest, `nv` political power and the like,
  `nk` stockpile), per nation's economy (`rr` researched, `ra` laboratories, `fd`/`fc` focus done / current,
  `ec` construction, `ep` production), per state (`s`), per division (`d` place and strength, `q` equipment),
  and whole-system rows (`pol` factions, wars, events, conference; `dip`, `nav`, `air`, `occ`, `sta`, `stk`,
  `am` army misc, `order` division order, `meta` history done and dice). The control map and fort levels are
  typed arrays. `syncState` only reads: it drops no caches (`toSave` does), so a watched game plays exactly as
  an unwatched one (`tests/sync.test.js` checks this).
* **Patches.** `src/game/sync.js` keeps the JSON of every row last sent and sends only rows whose JSON changed;
  the arrays go as `[index, value]` pairs in a transferred `Int32Array`. A *light* patch (most of them) carries
  the clock, the player's own rows, every division and the wars; a *full* patch (every 6th, on the 1st of each
  month, after any important hook - an annexation, a focus, an event - and on pause) carries everything. The
  computer nations' production lines travel every 48th full patch and on pause, so **a paused mirror is exactly
  the real game**: its `serialize()` gives the same save text as the worker's.
* **Hooks.** The worker listens to every hook the screens use (`onFocus`, `onBuilt`, `onDiplomacy`, `army.on`...)
  and sends the calls with the next patch; a state, nation, division, army, fleet or wing travels as a
  reference and comes back as the mirror's object (a copy when the mirror no longer has it: a destroyed
  division). The page runs them after the patch is applied. `onDay` is sent once per patch.
* **Orders.** The UI's orders (`build`, `addLine`, `army.order`, `answerEvent`, `diplomacy.improve`... - the list
  is `ORDERS` in `simclient.js`) run on the mirror first, so the screen gets its `{ ok, why }` at once, and are
  sent to the worker, which runs them on the real game before its next game hour. The worker then resends in
  full the rows the order may have touched (`Sync.rowsFor`, all rows for an order it doesn't know), so the
  mirror's own copy of the order is replaced by the real outcome. Patches carry how many orders they include;
  the page holds a patch made before its latest order ran until the next one arrives, so an order is never
  shown undone. The few fields the screens set on divisions directly (`auto`, `manual`, `path` for Stop) go
  through `setDivs` / `remote.setDivisions`.
* **Speed and pause** are messages to the worker. Back-pressure: the worker sends a new patch only after the
  page has acknowledged the last one (and at most every 150 ms), so a slow page is never flooded; the worker
  keeps simulating meanwhile.
* **Saves.** The monthly autosave is made in the worker inside the month's turn, the same moment of the day as on
  the page, and sent as text. The Save button asks the worker for a save. Leaving to the menu and closing the
  page file the mirror's save (it is the worker's as of the last full patch; on pause, exactly).

## Fallback

* Options > Campaign > Simulation: *Background* (the worker, the default) or *On the page* (as before).
  `?sim=main` / `?sim=worker` in the address override it. It applies from the next campaign started or loaded.
* `file://` pages, a browser without `Worker`, or a worker that fails to start (60 s) play on the page.
* A worker that fails while playing (an exception in a day): the mirror becomes the game and plays on in the
  page from where it stands (the screens' hooks are moved over to it).
* `?days=N` (the dev shortcut that advances days at start) uses the page.

## Determinism

The worker runs the same rules on the same data; `syncState` never changes the game. A game started with the same
seed and given the same orders on the same game days plays the same in both modes. (An order reaches the worker a
moment after it is clicked, as it would reach the page's clock a frame later.) `node tools/war_parallel.js`
never uses the worker and gives the same results as before.

## Costs (desktop PC, May 1940, a world war, 1255 divisions)

* worker: `syncState` + diff about 3 ms a patch;
* page: decode + `applySync` about 2.5 ms a light patch, ~17 ms for the first full one.

## Measured (headless Chrome, real GPU, May-Oct 1940 world war, speed 5, 20 s each)

Page CPU throttled with DevTools; the worker can't be throttled that way, so `?simslow=N` (testing only) makes
each of its days take N times as long. "Before" is the commit before this work.

| CPU | mode | page long tasks /min | long-task ms /s | worst task | frame p95 | days /s |
|----|----|----|----|----|----|----|
| 1x | before | 42 | 69 | 208 ms | 6 ms | 8.0 |
| 1x | page (`?sim=main`) | 15 | 16 | 84 ms | 6 ms | 8.0 |
| 1x | worker | 3 | 3 | 60 ms | 6 ms | 8.0 |
| 4x | before | 255 | 540 | 698 ms | 61 ms | 7.4 |
| 4x | page | 249 | 418 | 465 ms | 50 ms | 7.8 |
| 4x | worker | 42 | 56 | 262 ms | 17 ms | 8.0 |
| 6x | before | 198 | 566 | 804 ms | 17 ms* | 2.7 |
| 6x | page | 288 | 677 | 676 ms | 95 ms | 4.5 |
| 6x | worker | 156 | 208 | 434 ms | 33 ms | 7.8 |

(*before, 6x: the page fell so far behind that it dropped the speed itself; 2.7 days a second.) What is left on
the page at 6x is drawing: the country names re-flow after borders change, the unit counters, and the patches
(about 17 ms each at 6x, ~7 a second).

## Testing without a browser

`tests/sync.test.js` plays a game and a mirror side by side in Node: 90 days of light and full patches with
orders in between, then every row, the player's resources, construction, division stats and the control map
must match, the mirror's save must equal the real one, and the watched game must equal one never watched.

## Not done yet

* The computer nations' production lines are only on the page every 48th full patch (nothing on the page
  shows them; saves made while running carry them as of then).
* A save made by the Save button while the clock runs is the worker's at that instant; one made when leaving
  is the mirror's (identical when paused, which leaving does first).
* Benchmarks of the page's other work at high speed (country names re-flow, unit counters) are in the commit
  log; they are drawing costs, the same in both modes per change on the map.
