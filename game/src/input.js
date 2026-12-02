// input.js: mouse and keyboard controls for Sunpatch Garden.
// One job: turn clicks and keys into game actions, nothing else.

export function bindInput(handlers) {
  const { onBedClick, onTool, onSeed, onEndDay, onBuy } = handlers;

  document.querySelectorAll(".tool-btn").forEach((btn) => {
    btn.addEventListener("click", () => onTool(btn.dataset.tool));
  });
  document.getElementById("end-day").addEventListener("click", onEndDay);
  document.getElementById("buy-5").addEventListener("click", () => {
    if (handlers.selectedSeed) onBuy(handlers.selectedSeed, 5);
  });

  document.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    const key = e.key.toLowerCase();
    if (key === "w") onTool("water");
    else if (key === "h") onTool("harvest");
    else if (key === "p" || key === "s") onTool("plant");
    else if (key === "e") onEndDay();
    else if (["1", "2", "3", "4", "5"].includes(key)) {
      const crops = ["radish", "carrot", "sunflower", "berry", "pumpkin"];
      onSeed(crops[Number(key) - 1]);
    }
  });
}
