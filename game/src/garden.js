// garden.js: the garden state and the rules that move it.
// One job: hold the beds, the wallet, the seeds, the harvest and the
// calendar, and apply planting, watering, growing, harvesting and days.

import { CROPS, CROP_LIST, getCrop, harvestValue, seasonOfDay, stageFor } from "./crops.js";

export const BED_COUNT = 12;
export const START_COINS = 40;

export function createBed() {
  return { cropId: null, daysGrown: 0, watered: false, moisture: 0 };
}

export function createGame() {
  const beds = [];
  for (let i = 0; i < BED_COUNT; i++) beds.push(createBed());
  const seeds = {};
  for (const crop of CROP_LIST) seeds[crop.id] = 0;
  seeds.radish = 4;
  seeds.carrot = 2;
  return {
    day: 1,
    coins: START_COINS,
    beds,
    seeds,
    harvest: {},
    totalHarvested: 0,
    totalEarned: 0,
    log: [],
  };
}

export function seasonNow(game) {
  return seasonOfDay(game.day);
}

export function bedStage(bed) {
  if (!bed.cropId) return "empty";
  return stageFor(getCrop(bed.cropId), bed.daysGrown);
}

export function plantSeed(game, bedIndex, cropId) {
  const bed = game.beds[bedIndex];
  const crop = getCrop(cropId);
  if (!bed || !crop) return { ok: false, message: "Nothing to plant there." };
  if (bed.cropId) return { ok: false, message: "That bed is already planted." };
  if ((game.seeds[cropId] || 0) < 1) return { ok: false, message: "No " + crop.name + " seeds left. Buy some first." };
  game.seeds[cropId] -= 1;
  bed.cropId = cropId;
  bed.daysGrown = 0;
  bed.watered = false;
  bed.moisture = 20;
  addLog(game, "Planted a " + crop.name + " seed in bed " + (bedIndex + 1) + ".");
  return { ok: true, message: "Planted " + crop.name + "." };
}

export function waterBed(game, bedIndex) {
  const bed = game.beds[bedIndex];
  if (!bed) return { ok: false, message: "No bed there." };
  if (!bed.cropId) {
    bed.moisture = Math.min(100, bed.moisture + 40);
    addLog(game, "Watered empty bed " + (bedIndex + 1) + ". Soil is damp now.");
    return { ok: true, message: "Soil dampened." };
  }
  if (bed.watered) return { ok: false, message: "Already watered today." };
  bed.watered = true;
  bed.moisture = 100;
  addLog(game, "Watered the " + getCrop(bed.cropId).name + " in bed " + (bedIndex + 1) + ".");
  return { ok: true, message: "Watered." };
}

export function harvestBed(game, bedIndex) {
  const bed = game.beds[bedIndex];
  if (!bed || !bed.cropId) return { ok: false, message: "Nothing to harvest there." };
  const crop = getCrop(bed.cropId);
  if (bed.daysGrown < crop.growDays) {
    return { ok: false, message: crop.name + " is not ripe yet (" + bed.daysGrown + "/" + crop.growDays + " days)." };
  }
  const value = harvestValue(crop, seasonNow(game));
  game.coins += value;
  game.totalEarned += value;
  game.totalHarvested += 1;
  game.harvest[crop.id] = (game.harvest[crop.id] || 0) + 1;
  addLog(game, "Harvested " + crop.name + " for " + value + " coins.");
  game.beds[bedIndex] = createBed();
  return { ok: true, message: "Harvested " + crop.name + " for " + value + " coins!", value };
}

export function buySeeds(game, cropId, count) {
  const crop = getCrop(cropId);
  if (!crop) return { ok: false, message: "Unknown seed." };
  const cost = crop.seedPrice * count;
  if (game.coins < cost) return { ok: false, message: "Need " + cost + " coins for " + count + " " + crop.name + " seeds." };
  game.coins -= cost;
  game.seeds[cropId] = (game.seeds[cropId] || 0) + count;
  addLog(game, "Bought " + count + " " + crop.name + " seeds for " + cost + " coins.");
  return { ok: true, message: "Bought " + count + " " + crop.name + " seeds." };
}

export function clearBed(game, bedIndex) {
  const bed = game.beds[bedIndex];
  if (!bed || !bed.cropId) return { ok: false, message: "Bed is already empty." };
  const name = getCrop(bed.cropId).name;
  game.beds[bedIndex] = createBed();
  addLog(game, "Cleared the " + name + " from bed " + (bedIndex + 1) + ".");
  return { ok: true, message: "Bed cleared." };
}

// End the day: watered crops grow, moisture carries over and dries a little,
// unwatered crops stall, and the calendar moves on. Seasons change every 7 days.
export function endDay(game) {
  const seasonBefore = seasonNow(game);
  let grown = 0;
  let stalled = 0;
  for (const bed of game.beds) {
    if (!bed.cropId) {
      bed.moisture = Math.max(0, bed.moisture - 20);
      continue;
    }
    const crop = getCrop(bed.cropId);
    if (bed.watered) {
      const step = crop.bestSeason === seasonBefore ? 2 : 1;
      bed.daysGrown = Math.min(crop.growDays, bed.daysGrown + step);
      grown += 1;
    } else {
      stalled += 1;
    }
    bed.watered = false;
    bed.moisture = Math.max(0, bed.moisture - 35);
  }
  game.day += 1;
  const seasonAfter = seasonNow(game);
  let message = "Day " + game.day + " begins. " + grown + " crops grew";
  if (stalled > 0) message += ", " + stalled + " stalled without water";
  message += ".";
  if (seasonAfter !== seasonBefore) {
    message += " A new season: " + seasonAfter + "! Check which crops it favours.";
  }
  addLog(game, message);
  return { ok: true, message, grown, stalled, newSeason: seasonAfter !== seasonBefore };
}

export function addLog(game, text) {
  game.log.unshift("Day " + game.day + ": " + text);
  if (game.log.length > 6) game.log.length = 6;
}

export function countMature(game) {
  let n = 0;
  for (const bed of game.beds) {
    if (bed.cropId && bed.daysGrown >= getCrop(bed.cropId).growDays) n += 1;
  }
  return n;
}

// Demo states used only for screenshots (?demo=mid, ?demo=late, ?demo=shop).
// Normal play always starts fresh from createGame().
export function applyDemo(game, kind) {
  const setBed = (i, cropId, days, watered) => {
    const bed = game.beds[i];
    bed.cropId = cropId;
    bed.daysGrown = days;
    bed.watered = watered;
    bed.moisture = watered ? 100 : 45;
  };
  if (kind === "mid") {
    game.day = 6;
    game.coins = 84;
    game.seeds.radish = 3;
    game.seeds.carrot = 2;
    game.seeds.sunflower = 2;
    game.seeds.berry = 1;
    game.seeds.pumpkin = 1;
    game.harvest.radish = 2;
    game.harvest.carrot = 1;
    game.totalHarvested = 3;
    game.totalEarned = 37;
    setBed(0, "radish", 2, true);
    setBed(1, "radish", 1, false);
    setBed(2, "carrot", 3, true);
    setBed(3, "carrot", 1, true);
    setBed(4, "sunflower", 2, false);
    setBed(5, "sunflower", 0, true);
    setBed(6, "berry", 3, true);
    setBed(7, "pumpkin", 4, false);
    setBed(8, "pumpkin", 1, true);
    game.log = [
      "Day 6: Watered the Carrot in bed 3.",
      "Day 6: Harvested Radish for 14 coins.",
      "Day 5: Planted a Pumpkin seed in bed 8.",
    ];
  } else if (kind === "late") {
    game.day = 18;
    game.coins = 212;
    game.seeds.radish = 2;
    game.seeds.carrot = 3;
    game.seeds.sunflower = 4;
    game.seeds.berry = 2;
    game.seeds.pumpkin = 2;
    game.harvest.radish = 6;
    game.harvest.carrot = 4;
    game.harvest.sunflower = 3;
    game.harvest.pumpkin = 2;
    game.totalHarvested = 15;
    game.totalEarned = 246;
    setBed(0, "pumpkin", 6, true);
    setBed(1, "pumpkin", 6, false);
    setBed(2, "sunflower", 4, true);
    setBed(3, "sunflower", 3, false);
    setBed(4, "berry", 5, true);
    setBed(5, "berry", 2, true);
    setBed(6, "carrot", 3, false);
    setBed(7, "radish", 2, true);
    setBed(8, "radish", 0, true);
    setBed(9, "pumpkin", 3, true);
    game.log = [
      "Day 18: A new season: Autumn! Check which crops it favours.",
      "Day 18: Harvested Pumpkin for 83 coins.",
      "Day 17: Watered the Sunflower in bed 3.",
    ];
  } else if (kind === "harvest") {
    game.day = 9;
    game.coins = 126;
    game.seeds.radish = 2;
    game.seeds.carrot = 2;
    game.seeds.sunflower = 1;
    game.seeds.berry = 1;
    game.seeds.pumpkin = 0;
    game.harvest.radish = 4;
    game.harvest.carrot = 2;
    game.totalHarvested = 6;
    game.totalEarned = 74;
    setBed(0, "pumpkin", 6, true);
    setBed(1, "sunflower", 4, false);
    setBed(2, "radish", 2, true);
    setBed(3, "berry", 4, true);
    setBed(4, "carrot", 2, false);
    setBed(5, "radish", 1, true);
    setBed(7, "pumpkin", 3, true);
    game.beds[6].moisture = 60;
    game.log = [
      "Day 9: Harvested Radish for 14 coins.",
      "Day 9: Harvested Carrot for 21 coins.",
      "Day 8: Watered the Pumpkin in bed 1.",
    ];
  } else if (kind === "shop") {
    game.day = 4;
    game.coins = 96;
    game.seeds.radish = 1;
    game.seeds.carrot = 1;
    game.seeds.sunflower = 0;
    game.seeds.berry = 0;
    game.seeds.pumpkin = 0;
    setBed(0, "radish", 1, true);
    setBed(1, "carrot", 2, false);
    setBed(2, "sunflower", 1, true);
    game.log = ["Day 4: The seed shop is open. Stock up before Summer."];
  }
  return game;
}

export { CROPS };
