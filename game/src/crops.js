// crops.js: the crop catalogue for Sunpatch Garden.
// Each crop has its own schedule, price, payout and favourite season.
// Planting the in-season crop is the core choice of the game.

export const SEASONS = ["Spring", "Summer", "Autumn", "Winter"];
export const SEASON_DAYS = 7;
export const SEASON_COLORS = {
  Spring: "#7ec850",
  Summer: "#f2b705",
  Autumn: "#e07b39",
  Winter: "#7fb3d5",
};

export const CROPS = {
  radish: {
    id: "radish",
    name: "Radish",
    icon: "R",
    color: "#e14b6a",
    leaf: "#3f9e4d",
    seedPrice: 4,
    sellPrice: 9,
    growDays: 2,
    bestSeason: "Spring",
    blurb: "Fast, ready in 2 days.",
  },
  carrot: {
    id: "carrot",
    name: "Carrot",
    icon: "C",
    color: "#f07f13",
    leaf: "#4da34d",
    seedPrice: 6,
    sellPrice: 14,
    growDays: 3,
    bestSeason: "Spring",
    blurb: "Steady, ready in 3 days.",
  },
  sunflower: {
    id: "sunflower",
    name: "Sunflower",
    icon: "S",
    color: "#f5c518",
    leaf: "#3f9e4d",
    seedPrice: 10,
    sellPrice: 26,
    growDays: 4,
    bestSeason: "Summer",
    blurb: "Tall, ready in 4 days.",
  },
  berry: {
    id: "berry",
    name: "Berry",
    icon: "B",
    color: "#8e44ad",
    leaf: "#2f7d3a",
    seedPrice: 12,
    sellPrice: 32,
    growDays: 5,
    bestSeason: "Autumn",
    blurb: "Sweet, ready in 5 days.",
  },
  pumpkin: {
    id: "pumpkin",
    name: "Pumpkin",
    icon: "P",
    color: "#e67e22",
    leaf: "#3f7d2c",
    seedPrice: 18,
    sellPrice: 55,
    growDays: 6,
    bestSeason: "Summer",
    blurb: "Slow giant, big payout.",
  },
};

export const CROP_LIST = Object.values(CROPS);

export function getCrop(id) {
  return CROPS[id] || null;
}

// Growth stages, in order. A crop shows a different picture at each stage.
export const STAGES = ["seed", "sprout", "growing", "mature"];

export function stageFor(crop, daysGrown) {
  if (!crop) return "empty";
  if (daysGrown <= 0) return "seed";
  const frac = daysGrown / crop.growDays;
  if (frac >= 1) return "mature";
  if (frac >= 0.55) return "growing";
  return "sprout";
}

export function isMature(crop, daysGrown) {
  return !!crop && daysGrown >= crop.growDays;
}

// In-season crops grow one extra step per watered day and pay 1.5x on harvest.
export function seasonBonus(crop, season) {
  return crop && crop.bestSeason === season ? 1.5 : 1;
}

export function harvestValue(crop, season) {
  if (!crop) return 0;
  return Math.round(crop.sellPrice * seasonBonus(crop, season));
}

export function seasonOfDay(day) {
  const index = Math.floor((day - 1) / SEASON_DAYS) % SEASONS.length;
  return SEASONS[index];
}

export function dayInSeason(day) {
  return ((day - 1) % SEASON_DAYS) + 1;
}

export function daysLeftInSeason(day) {
  return SEASON_DAYS - dayInSeason(day) + 1;
}
