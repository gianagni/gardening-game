// ui.js: builds and refreshes the panels around the garden.
// One job: keep the seed shop, the inventory, the season calendar,
// the tool bar and the message log in step with the game state.

import { CROP_LIST, SEASONS, SEASON_COLORS, dayInSeason, daysLeftInSeason, seasonBonus } from "./crops.js";
import { plantSVG, stageLabel, wateringCanSVG } from "./render.js";
import { bedStage, countMature, seasonNow } from "./garden.js";

export function buildShop(game, onSelectSeed, onBuy) {
  const shop = document.getElementById("shop-list");
  shop.innerHTML = "";
  const season = seasonNow(game);
  for (const crop of CROP_LIST) {
    const bonus = seasonBonus(crop, season);
    const row = document.createElement("div");
    row.className = "shop-row";
    row.dataset.crop = crop.id;
    row.innerHTML =
      '<span class="crop-dot" style="background:' + crop.color + '">' + crop.icon + "</span>" +
      '<span class="shop-name">' + crop.name +
      (bonus > 1 ? ' <span class="bonus">x1.5</span>' : ' <span class="season-tag">' + crop.bestSeason + "</span>") + "</span>" +
      '<span class="shop-price">' + crop.seedPrice + 'c<br><span class="seed-count" id="seed-' + crop.id + '">' + (game.seeds[crop.id] || 0) + " owned</span></span>" +
      '<button class="buy-btn" data-buy="' + crop.id + '" title="Buy 1 ' + crop.name + ' seed">Buy</button>';
    row.addEventListener("click", (e) => {
      if (e.target.dataset.buy) return;
      onSelectSeed(crop.id);
    });
    row.querySelector(".buy-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      onBuy(crop.id, 1);
    });
    shop.appendChild(row);
  }
}

export function refreshShop(game, selectedSeed) {
  for (const crop of CROP_LIST) {
    const el = document.querySelector('.shop-row[data-crop="' + crop.id + '"]');
    if (!el) continue;
    el.classList.toggle("selected", selectedSeed === crop.id);
    const count = document.getElementById("seed-" + crop.id);
    if (count) count.textContent = (game.seeds[crop.id] || 0) + " owned";
    const buy = el.querySelector(".buy-btn");
    if (buy) buy.disabled = game.coins < crop.seedPrice;
  }
}

export function buildBeds(game, onBedClick) {
  const grid = document.getElementById("bed-grid");
  grid.innerHTML = "";
  game.beds.forEach((bed, i) => {
    const div = document.createElement("div");
    div.className = "bed";
    div.dataset.bed = String(i);
    div.tabIndex = 0;
    div.setAttribute("role", "button");
    div.addEventListener("click", () => onBedClick(i));
    div.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onBedClick(i); }
    });
    grid.appendChild(div);
  });
}

export function refreshBeds(game, tool) {
  game.beds.forEach((bed, i) => {
    const div = document.querySelector('.bed[data-bed="' + i + '"]');
    if (!div) return;
    const stage = bedStage(bed);
    const crop = bed.cropId ? CROP_LIST.find((c) => c.id === bed.cropId) : null;
    div.classList.toggle("watered", !!bed.watered);
    div.classList.toggle("mature", stage === "mature");
    div.classList.toggle("dry", !bed.cropId && bed.moisture < 20);
    let inner = '<span class="bed-num">Bed ' + (i + 1) + "</span>";
    if (!crop) {
      inner += '<span class="bed-empty">empty soil</span>';
      if (bed.moisture >= 20) inner += '<span class="moist">damp soil</span>';
    } else {
      inner += '<span class="bed-plant">' + plantSVG(crop, stage) + "</span>";
      inner += '<span class="bed-crop">' + crop.name + " " + stageLabel(crop, bed.daysGrown) + "</span>";
      const pct = Math.min(100, Math.round((bed.daysGrown / crop.growDays) * 100));
      inner += '<span class="grow-bar"><span style="width:' + pct + '%"></span></span>';
      if (stage === "mature") inner += '<span class="ready">READY! Click to harvest</span>';
      else if (!bed.watered) inner += '<span class="thirsty">needs water</span>';
      else inner += '<span class="watered-tag">watered today</span>';
    }
    div.innerHTML = inner;
    div.title = crop ? crop.name + ", " + stageLabel(crop, bed.daysGrown) : "Empty bed. Click with a seed selected to plant.";
  });
}

export function refreshTop(game) {
  const season = seasonNow(game);
  document.getElementById("coins").textContent = game.coins;
  document.getElementById("day-label").textContent = "Day " + game.day;
  document.getElementById("season-label").textContent = season;
  document.getElementById("season-label").style.background = SEASON_COLORS[season];
  document.getElementById("season-left").textContent = daysLeftInSeason(game.day) + " days left in " + season;
  document.getElementById("mature-count").textContent = countMature(game) + " ready";
}

export function refreshCalendar(game) {
  const strip = document.getElementById("cal-strip");
  strip.innerHTML = "";
  const season = seasonNow(game);
  const today = dayInSeason(game.day);
  for (let d = 1; d <= 7; d++) {
    const cell = document.createElement("div");
    cell.className = "cal-day" + (d === today ? " today" : "") + (d < today ? " past" : "");
    cell.innerHTML = "<b>" + d + "</b><span>" + season.slice(0, 3) + "</span>";
    strip.appendChild(cell);
  }
  const next = SEASONS[(SEASONS.indexOf(season) + 1) % SEASONS.length];
  document.getElementById("cal-next").textContent = "Next season: " + next + " (day " + (game.day + daysLeftInSeason(game.day)) + ")";
  const fav = CROP_LIST.filter((c) => c.bestSeason === season).map((c) => c.name).join(" and ");
  document.getElementById("cal-fav").textContent = season + " favours " + fav + " (x1.5 coins, grows 2x when watered).";
}

export function refreshInventory(game) {
  const box = document.getElementById("inv-list");
  box.innerHTML = "";
  for (const crop of CROP_LIST) {
    const row = document.createElement("div");
    row.className = "inv-row";
    row.innerHTML = '<span class="crop-dot" style="background:' + crop.color + '">' + crop.icon + "</span>" +
      "<span>" + crop.name + " seeds</span><b>" + (game.seeds[crop.id] || 0) + "</b>" +
      "<span>harvested</span><b>" + (game.harvest[crop.id] || 0) + "</b>";
    box.appendChild(row);
  }
  document.getElementById("inv-total").textContent =
    "Harvested: " + game.totalHarvested + " crops, earned " + game.totalEarned + " coins in total.";
}

export function refreshTools(tool, selectedSeed) {
  document.querySelectorAll(".tool-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.tool === tool);
  });
  const label = document.getElementById("hand-label");
  if (tool === "water") label.innerHTML = wateringCanSVG(true) + "<span>In hand: Watering Can</span>";
  else if (tool === "harvest") label.innerHTML = "<span class='hand-icon'>H</span><span>In hand: Harvest Basket</span>";
  else label.innerHTML = "<span class='hand-icon'>S</span><span>In hand: " + (selectedSeed ? CROP_LIST.find((c) => c.id === selectedSeed).name + " seeds" : "Seed Pouch") + "</span>";
  document.getElementById("tool-hint").textContent =
    tool === "water" ? "Click a bed to water it. Watered crops grow overnight." :
    tool === "harvest" ? "Click a mature crop to harvest it for coins." :
    "Click an empty bed to plant the selected seed.";
}

export function showMessage(text) {
  document.getElementById("message").textContent = text;
}

export function refreshLog(game) {
  const log = document.getElementById("log");
  log.innerHTML = game.log.map((line) => "<div>" + line + "</div>").join("") || "<div>Welcome to Sunpatch Garden.</div>";
}
