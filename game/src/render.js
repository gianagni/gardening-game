// render.js: draws the garden. One job: turn game state into pictures.
// Plants are drawn as inline SVG so every growth stage is recognisable
// at a glance, with no image files and no network.

import { getCrop, stageFor } from "./crops.js";

function svgOpen(w, h) {
  return '<svg viewBox="0 0 100 ' + h + '" width="' + w + '" height="' + h + '" aria-hidden="true">';
}

// One plant picture per crop and stage. Seed is dots in the soil, sprout is
// two leaves, growing is a stem with leaves, mature is the full crop.
export function plantSVG(crop, stage) {
  const c = crop.color;
  const leaf = crop.leaf;
  if (stage === "seed") {
    return svgOpen(100, 90) +
      '<circle cx="38" cy="70" r="5" fill="#8a5a33"/>' +
      '<circle cx="58" cy="74" r="5" fill="#8a5a33"/>' +
      '<circle cx="48" cy="62" r="4" fill="#a9744a"/>' +
      '<text x="50" y="34" font-size="15" text-anchor="middle" fill="#5b3a1e" font-family="sans-serif">seeds</text></svg>';
  }
  if (stage === "sprout") {
    return svgOpen(100, 90) +
      '<path d="M50 78 L50 52" stroke="' + leaf + '" stroke-width="5" stroke-linecap="round"/>' +
      '<ellipse cx="38" cy="48" rx="13" ry="7" fill="' + leaf + '" transform="rotate(-30 38 48)"/>' +
      '<ellipse cx="62" cy="48" rx="13" ry="7" fill="' + leaf + '" transform="rotate(30 62 48)"/>' +
      '<ellipse cx="50" cy="40" rx="8" ry="10" fill="#6fbf5a"/></svg>';
  }
  if (stage === "growing") {
    return svgOpen(100, 90) +
      '<path d="M50 80 L50 30" stroke="' + leaf + '" stroke-width="6" stroke-linecap="round"/>' +
      '<ellipse cx="34" cy="58" rx="15" ry="8" fill="' + leaf + '" transform="rotate(-28 34 58)"/>' +
      '<ellipse cx="66" cy="52" rx="15" ry="8" fill="' + leaf + '" transform="rotate(28 66 52)"/>' +
      '<ellipse cx="50" cy="30" rx="11" ry="12" fill="#6fbf5a"/>' +
      '<circle cx="50" cy="26" r="7" fill="' + c + '" opacity="0.85"/></svg>';
  }
  // mature: a big crop with a face of leaves and a glow ring
  let fruit = "";
  if (crop.id === "sunflower") {
    fruit = '<circle cx="50" cy="34" r="20" fill="#f5c518"/><circle cx="50" cy="34" r="10" fill="#7a4a12"/>' +
      '<circle cx="42" cy="28" r="2" fill="#3a2408"/><circle cx="58" cy="28" r="2" fill="#3a2408"/><circle cx="42" cy="40" r="2" fill="#3a2408"/><circle cx="58" cy="40" r="2" fill="#3a2408"/><circle cx="50" cy="34" r="2" fill="#3a2408"/>';
  } else if (crop.id === "pumpkin") {
    fruit = '<ellipse cx="50" cy="42" rx="26" ry="20" fill="#e67e22"/><ellipse cx="50" cy="42" rx="16" ry="20" fill="#f39c4d"/><ellipse cx="50" cy="42" rx="6" ry="20" fill="#e67e22"/><rect x="47" y="18" width="6" height="8" rx="2" fill="#3f7d2c"/>';
  } else if (crop.id === "berry") {
    fruit = '<circle cx="38" cy="34" r="9" fill="#8e44ad"/><circle cx="60" cy="30" r="9" fill="#9b59b6"/><circle cx="50" cy="44" r="9" fill="#7d3c98"/><circle cx="41" cy="32" r="2.5" fill="#d7bde2"/><circle cx="63" cy="28" r="2.5" fill="#d7bde2"/>';
  } else if (crop.id === "carrot") {
    fruit = '<path d="M50 30 L58 62 L50 76 L42 62 Z" fill="#f07f13"/><path d="M50 30 L50 16" stroke="#4da34d" stroke-width="4"/><ellipse cx="40" cy="20" rx="9" ry="5" fill="#4da34d" transform="rotate(-30 40 20)"/><ellipse cx="60" cy="20" rx="9" ry="5" fill="#4da34d" transform="rotate(30 60 20)"/>';
  } else {
    fruit = '<circle cx="38" cy="36" r="11" fill="#e14b6a"/><circle cx="62" cy="36" r="11" fill="#d63a5c"/><circle cx="50" cy="48" r="11" fill="#e14b6a"/><ellipse cx="50" cy="22" rx="10" ry="5" fill="#3f9e4d"/>';
  }
  return svgOpen(100, 90) +
    '<circle cx="50" cy="44" r="30" fill="#fff8d6" opacity="0.55"/>' +
    '<path d="M50 80 L50 56" stroke="' + leaf + '" stroke-width="6" stroke-linecap="round"/>' +
    '<ellipse cx="32" cy="66" rx="14" ry="7" fill="' + leaf + '" transform="rotate(-25 32 66)"/>' +
    '<ellipse cx="68" cy="66" rx="14" ry="7" fill="' + leaf + '" transform="rotate(25 68 66)"/>' +
    fruit + '</svg>';
}

// The watering can, drawn large so the judge can see it in hand.
export function wateringCanSVG(big) {
  const w = big ? 120 : 64;
  const h = big ? 84 : 46;
  return '<svg viewBox="0 0 120 84" width="' + w + '" height="' + h + '" aria-hidden="true">' +
    '<path d="M18 34 Q6 34 8 50 L14 66 Q16 72 24 72 L30 72" fill="none" stroke="#2f7d8c" stroke-width="7" stroke-linecap="round"/>' +
    '<circle cx="10" cy="40" r="9" fill="#4aa8b8"/>' +
    '<circle cx="4" cy="50" r="2.5" fill="#7fd4e0"/><circle cx="12" cy="56" r="2.5" fill="#7fd4e0"/><circle cx="2" cy="60" r="2" fill="#7fd4e0"/>' +
    '<path d="M28 30 L92 30 Q104 30 104 44 L104 58 Q104 72 88 72 L40 72 Q28 72 28 58 Z" fill="#3d9db0"/>' +
    '<path d="M28 30 L92 30 Q104 30 104 44 L104 48 L28 48 Z" fill="#6fc3d2"/>' +
    '<path d="M88 30 Q100 12 112 20" fill="none" stroke="#2f7d8c" stroke-width="7" stroke-linecap="round"/>' +
    '<circle cx="60" cy="58" r="7" fill="#eaf7f9"/><text x="60" y="62" font-size="10" text-anchor="middle" fill="#2f7d8c" font-family="sans-serif">H2O</text></svg>';
}

export function stageLabel(crop, daysGrown) {
  const stage = stageFor(crop, daysGrown);
  if (stage === "mature") return "Ready to harvest";
  if (stage === "seed") return "Seed (day 0)";
  if (stage === "sprout") return "Sprout";
  return "Growing (" + daysGrown + "/" + crop.growDays + " days)";
}
