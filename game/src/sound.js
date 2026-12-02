// sound.js: tiny WebAudio beeps made in code, no audio files.
// One job: give planting, watering, harvesting and day changes a sound.
// Silent until the player first clicks, as browsers require.

let ctx = null;

function audio() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      return null;
    }
  }
  return ctx;
}

export function beep(freq, ms, type) {
  const ac = audio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + ms / 1000);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + ms / 1000);
  } catch (e) {
    // Sound is decoration only; a failure must never break the game.
  }
}

export function playPlant() { beep(420, 120, "triangle"); }
export function playWater() { beep(300, 200, "sine"); setTimeout(() => beep(360, 150, "sine"), 90); }
export function playHarvest() { beep(660, 120, "triangle"); setTimeout(() => beep(880, 160, "triangle"), 100); }
export function playCoin() { beep(990, 100, "square"); setTimeout(() => beep(1320, 140, "square"), 90); }
export function playDay() { beep(520, 140, "sine"); setTimeout(() => beep(620, 180, "sine"), 130); }
export function playError() { beep(180, 150, "sawtooth"); }
