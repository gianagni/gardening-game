# Sunpatch Garden

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/gianagni/gardening-game/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/gianagni/gardening-game/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

An original 2D gardening game that plays offline in a desktop browser from its own files. Plant seeds in 12 garden beds, water them with the watering can, watch crops grow through seed, sprout, growing and mature stages, harvest for coins, and buy more seeds. Seasons change every 7 days: each crop has a favourite season that pays 1.5x coins and grows twice as fast when watered, so choosing what to plant now is a real trade-off against what the season rewards.

Crops: Radish (2 days, cheap and fast), Carrot (3 days), Sunflower (4 days), Berry (5 days), Pumpkin (6 days, big payout). Water and soil moisture carry between days; unwatered crops stall overnight.

## Run it

Serve `game/` with any static server and open `index.html`:

```sh
cd game
python3 -m http.server 8080
```

Then open http://localhost:8080 in a desktop browser. No network, no build step, no install.

## Controls

- Mouse: click a bed to plant, water or harvest, depending on the tool in hand.
- Keys 1-5: select a seed. W: watering can. P: plant seeds. H: harvest basket. E: end day.
- End Day grows watered crops, dries the soil a little, and moves the calendar on.

## Files

- `game/index.html` - the page and layout
- `game/style.css` - palette and panels
- `game/src/main.js` - wires state, actions and panels together
- `game/src/crops.js` - crop catalogue, stages and season bonuses
- `game/src/garden.js` - beds, wallet, seeds, days and demo states
- `game/src/render.js` - SVG plant and watering can pictures
- `game/src/ui.js` - shop, inventory, calendar and tool panels
- `game/src/input.js` - mouse and keyboard controls
- `game/src/sound.js` - tiny WebAudio beeps made in code

Demo states for screenshots: open `index.html?demo=mid`, `?demo=late` or `?demo=shop`. Normal play always starts fresh.
