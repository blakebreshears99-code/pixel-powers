# Multiplayer

Two to six people, each playing a nation, in one game (allies can share a side, as in HOI4). Usually 2-3.

## How to play (simple steps)

**The host** (the person whose PC serves the game, or anyone):
1. Start the game the usual way: `Play-LAN.bat` (same Wi-Fi / Tailscale) or `Play-Anywhere.bat` (the public link, with accounts).
2. Main menu -> **Multiplayer**. At home, type your name (on the public link your account name is used).
3. Choose your nation and difficulty, press **Host game**. You are now in the lobby.
4. When everyone has chosen a nation and ticked **Ready**, press **Start game**.
5. Only you control time: pause, speeds 1-5. Everyone else sees your speed.

**A friend:**
1. Open the same link, Main menu -> **Multiplayer**, type a name (at home).
2. Under **Join a game**, press **Join** next to the host's game (press **Refresh** if it isn't there yet).
3. Choose your nation (one person per nation) and tick **Ready**. Wait for the host to start.

**Coming back:** closed the tab, the Chromebook slept, the PC restarted? Open Multiplayer again and press **Rejoin**
next to the game: it loads the latest monthly checkpoint and replays everything since. Games are kept on the PC in
`local/mp/<game>/` and can be resumed days later (the host rejoins first, then presses play).

## What happens while playing

* **The host away** (no heartbeat for 6 s, e.g. a Chromebook lid shut): everyone pauses and sees *PAUSED - HOST AWAY*.
  Players can still give orders; they apply at once on the day the game stands on. When the host is back, their copy
  catches up, and they can unpause.
* **A player away** (no heartbeat for 15 s): the computer plays their nation until they come back (a stamped order,
  so every copy switches at the same moment).
* **Events** don't pause anyone: the player has 60 seconds to choose, then the first option is taken.
* **Peace conferences**: every human victor gets the conference on their own screen (allies winning together both
  sit at the table). The conference is HOI4's: the map is the table. Each round every victor bids at once; a bid is
  sent (a `peaceSubmit` order) as soon as it is placed, so fellow players see it on their map in their colour (two
  bidders for one state: striped, contested); the round is settled when every human victor still at the table has
  pressed *Done* (a `peaceTurn` order; the others see "Done" / "Waiting for Y"). *Sign and leave*
  keeps your standing demands; once no human is left the computer finishes the conference. A victor whose player is
  away is played by the computer, which asks for them. Only the host's own conference pauses the game. A human
  victor has all its points from round 1 (every copy knows who is human, so the wallets match); a computer victor's
  come in five instalments. The quick demands (Take, Puppet, Liberate, Liberate as subject, Annex all, Government;
  keys 1-6, Esc = Inspect) put a bid in with one click on the map - each click is the same `peaceSubmit` order.
* **Your screens are yours**: the Stockpile flows and charts, the Statistics "you" row, letters and notices follow the
  nation you play on your own computer.
* Multiplayer always runs the game in the background simulation (a Web Worker), whatever Options > Simulation says;
  a browser that can't run one is told so on the Multiplayer screen.
* **Desync**: every copy hashes its state at each month's end; the relay compares with the host's. A copy that
  differs reloads the host's checkpoint and replays the orders since ("Resyncing...").
* The players strip (bottom left) shows names, flags, who is online, and the host (★). A small chat sits above it.

## How it works

```
 browser A (host)                   PC: tools/serve.py + tools/mprelay.py              browser B
 page ── orders ──────POST /mp/g/send──▶ stamps: day = released day, seq = n+1 ◀──POST── page
 worker: lockstep ── tick (release) ───▶ appends to the game's log (local/mp/g/log.jsonl)
         hash, checkpoint (month end)──▶ compares hashes, keeps the checkpoint
 page ◀──────────── GET /mp/g/stream (Server-Sent Events: the log, in order) ─────────▶ page
   └─▶ worker: runs the same game; orders of day D applied while on day D, in seq order
```

* **Deterministic lockstep** (`src/game/lockstep.js`). Every copy runs the same game (same seed, same parameters, the
  host's nation as the game's own `player` on every copy, all players' nations in `humans`). Only orders travel.
* **The relay does not simulate.** It keeps the lobby, one ordered log per game, the month hashes, the checkpoint.
* **Time.** The host's copy asks the relay to *release* the next day(s); no copy may roll into a day that has not been
  released. An order is stamped with the released day: every copy is at most on that day, and the relay sends the
  order before any later release on the same ordered stream, so every copy applies it on that day, after that day's
  turn and before the next one, in sequence order. Paused: the same rule, so orders apply at once everywhere.
  A copy that is behind catches up as fast as it can (the budget is ~30 ms a step).
  **Slow links**: the host measures the round trip of its ticks (tick -> release) and releases
  `1 + (1.5 x RTT + 60 ms) / (a game day's real time)` days ahead (at least 2 at speeds 4-5, at most 10); each release
  carries this lead, so the others catch up only when they fall further behind. Orders are still stamped with the
  released day, so they run at most about one round trip after they were given. Only when days are released changes,
  so determinism is untouched. (300 +/- 100 ms in the browser test: 7.9 game days a second at speed 5 instead of 5.7.)
* **No flicker**: the page runs a player's own order on its mirror at once; the worker counts this player's stamped
  orders it has run (`patch.mine`) and the page holds patches made before them (as with one player), so a number such
  as political power never jumps back and forth.
* **Hash** = FNV of `toSave()` without the speed, the hour and the Stockpile flow tallies. Taken just before a copy
  rolls into the 1st of a month; the host's is also uploaded (gzip) as the checkpoint. A multiplayer save keeps every
  number exactly (`mpExact`: opinion changes are otherwise rounded), so a copy loaded from it goes on identically.
* **The worker** (`src/simworker.js`) runs the lockstep; the page (`src/simclient.js`) runs orders on its mirror at once
  for the screens' answer and sends them to the relay instead of the worker. The worker's patches are made for the
  local player's nation (`syncState({ me })`), and hooks about another player's nation (events, research, buildings)
  are not shown to this one.
* **Several humans in the engine** (`src/game/game.js`): `humans` (createGame option, saved only in multiplayer saves);
  `computer(id)` is false for every human; events go to their owner (`pendingEvents` per nation, `answerEvent` answers
  the current player's); each human has a focus queue; the monthly letters go to each human; `setHuman(id, on)` hands
  a nation to the computer or back. An order runs with `game.player` set to its nation. One player: unchanged
  (`node tools/war_parallel.js 1,2,3` rows identical; saves byte-identical).
* **Validation** on the relay: the seat token (and on the public link, the signed-in account owning it) decides the
  player, and the relay sets the order's nation itself; the order must be in `ORDER_PATHS` (read from lockstep.js);
  `$control` only comes from the relay; arguments ≤ 16 KB; 25 messages a second (burst 120); only the host may tick,
  change the clock or file checkpoints; checkpoints ≤ 24 MB gzip; at most 6 players, one per nation.
* **Ownership** on every copy (`lockstep.vet`, used by `execOrder` and the worker): an order runs as its stamped
  nation; a trailing "who" parameter (`build(type, state, who)`...) is never taken from a player; orders on divisions,
  armies, fleets, wings, templates, states (`transferStates`), diplomacy (`declare(from, ...)`...) and actions must be
  the nation's own, else the order is ignored. The same check on the same state gives the same answer on every copy.

## API (all under /mp/, JSON; a seat token in `X-MP-Token`)

`GET /mp/list` · `POST /mp/new {name, nation, params}` · `POST /mp/<g>/join {name}` · `POST /mp/<g>/lobby {nation, ready}`
· `POST /mp/<g>/start {day}` (host) · `POST /mp/<g>/send {t: order|tick|clock|hb|hash|chat|resynced, ...}`
· `GET /mp/<g>/stream?from=0` (SSE; `Last-Event-ID` resumes) · `GET|POST /mp/<g>/checkpoint`.

## Tests

* `tests/mp-lockstep.test.js`: 2-3 copies in one process, the same log delivered at different moments and in bursts,
  pauses, orders from everyone -> identical `toSave()` and month hashes; a deliberate desync caught by the month hash
  and fixed from the checkpoint; the host away (time stands still, orders apply); AI takeover and back; one-player
  saves unchanged.
* `tests/test_mprelay.py`: lobby, stamping and sequence, host-only clock, validation, SSE (order, ids, resume), rate
  limit, hashes -> desync, checkpoints, host away and players leaving, a server restart, the account gate.
* `tests/mp-peace.test.js`: two human co-op victors take turns at one conference (a turn waits for both), copies fed
  the same orders sign the same peace, a victor handed to the computer, one player unchanged.
* `node tools/mp_browser.js [2..6] [--peace] [--latency=150,50] [--public] [--shots=folder]`: real headless Chrome
  profiles (Chrome on 8800-8805, the test server on 8808, its admin page on 8809) host, join, play months at speed 5
  with orders from all, check that an order costing political power never flickers, pause, the host sleeps and comes
  back, a forced desync resyncs, a guest closes the tab and rejoins; the worker states must match. `--peace`: two
  guests (Germany, Italy) beat Luxembourg and settle the conference together on their own screens (the host, Britain,
  is not shown it). `--latency`: the test server holds every relay POST that long (test-only, in the script). `--public`:
  the server in public mode with approved test accounts in a temporary folder; each browser signs in at /login and
  sends X-Forwarded-For/Proto as Tailscale Funnel does, so the relay and its SSE stream run through the account gate.

## Known limits

* While an event's dialog is open the rest of the screen is inert, so the host can't change the speed until it is
  answered (or its 60 seconds run out).
* A non-host's peace conference does not pause the game (only the host keeps time).
