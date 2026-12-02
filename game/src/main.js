// main.js: wires Sunpatch Garden together.
// One job: own the game state, route player actions to garden.js,
// and refresh the panels in ui.js after every action.

import { createGame, applyDemo, plantSeed, waterBed, harvestBed, buySeeds, endDay } from "./garden.js";
import { buildShop, buildBeds, refreshShop, refreshBeds, refreshTop, refreshCalendar, refreshInventory, refreshTools, showMessage, refreshLog } from "./ui.js";
import { bindInput } from "./input.js";
import { playPlant, playWater, playHarvest, playCoin, playDay, playError } from "./sound.js";

const game = createGame();
let tool = "water";
let selectedSeed = "radish";

const params = new URLSearchParams(window.location.search);
const demo = params.get("demo");
if (demo) {
  applyDemo(game, demo);
  if (demo === "shop") tool = "plant";
}
window.__game = game;
window.__demo = (kind) => { applyDemo(game, kind); refreshAll(); };

function refreshAll() {
  refreshTop(game);
  refreshShop(game, selectedSeed);
  refreshBeds(game, tool);
  refreshCalendar(game);
  refreshInventory(game);
  refreshTools(tool, selectedSeed);
  refreshLog(game);
}

function act(result, sound) {
  showMessage(result.message);
  if (result.ok && sound) sound();
  if (!result.ok) playError();
  refreshAll();
}

function onBedClick(i) {
  const bed = game.beds[i];
  if (tool === "water") {
    act(waterBed(game, i), playWater);
  } else if (tool === "harvest") {
    const r = harvestBed(game, i);
    act(r, r.ok ? () => { playHarvest(); playCoin(); } : null);
  } else {
    if (bed.cropId) {
      showMessage("Bed is taken. Switch to the watering can (W) or harvest basket (H).");
      playError();
      return;
    }
    act(plantSeed(game, i, selectedSeed), playPlant);
  }
}

function onTool(next) {
  tool = next;
  refreshAll();
}

function onSeed(cropId) {
  selectedSeed = cropId;
  tool = "plant";
  refreshAll();
  showMessage("Selected " + cropId + " seeds. Click an empty bed to plant. Press W for the watering can.");
}

function onBuy(cropId, count) {
  act(buySeeds(game, cropId, count), playCoin);
}

function onEndDay() {
  const r = endDay(game);
  act(r, playDay);
}

buildShop(game, onSeed, onBuy);
buildBeds(game, onBedClick);
bindInput({
  onBedClick,
  onTool,
  onSeed,
  onEndDay,
  onBuy,
  get selectedSeed() { return selectedSeed; },
});
refreshAll();
showMessage(demo ? "Demo garden loaded. Play freely: plant, water, harvest, end the day." :
  "Welcome to Sunpatch Garden. Watering can in hand: click a bed to water it. Pick a seed (keys 1-5) to plant.");
