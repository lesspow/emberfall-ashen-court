// EMBERFALL input: mouse (click to select, click a lane to commit,
// right-click a ready creature to brace) and full keyboard play.
import { CARD_BY_ID } from "./cards.js";
import { tooltipHtml } from "./render.js";

export function bindInput(handlers) {
  const stage = document.getElementById("stage");
  stage.addEventListener("click", (event) => {
    const handCard = event.target.closest("#player-hand .card");
    if (handCard) return handlers.onHandCard(Number(handCard.dataset.uid));
    const slot = event.target.closest(".slot");
    if (slot) return handlers.onSlot(slot.dataset.side, Number(slot.dataset.lane));
    if (event.target.closest("#enemy-hero")) return handlers.onEnemyHero();
    if (event.target.closest("#player-hero")) return handlers.onPlayerHero();
  });
  stage.addEventListener("contextmenu", (event) => {
    const slot = event.target.closest('.slot[data-side="player"]');
    if (slot) { event.preventDefault(); handlers.onBrace(Number(slot.dataset.lane)); }
  });
  const tooltip = document.getElementById("tooltip");
  stage.addEventListener("mousemove", (event) => {
    const card = event.target.closest(".card[data-def-id]");
    if (!card || event.target.closest("#title-screen")) { tooltip.classList.add("hidden"); return; }
    const def = CARD_BY_ID[card.dataset.defId];
    if (!def) return;
    tooltip.innerHTML = tooltipHtml(def);
    tooltip.classList.remove("hidden");
    const stageRect = stage.getBoundingClientRect();
    const scale = stageRect.width / 1280 || 1;
    let x = (event.clientX - stageRect.left) / scale + 18;
    let y = (event.clientY - stageRect.top) / scale - 40;
    x = Math.min(x, 1280 - 246); y = Math.max(6, Math.min(y, 720 - 190));
    tooltip.style.left = x + "px"; tooltip.style.top = y + "px";
  });
  stage.addEventListener("mouseleave", () => tooltip.classList.add("hidden"));
  addEventListener("keydown", (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key >= "1" && key <= "7") handlers.onHandIndex(Number(key) - 1);
    else if (key === "q") handlers.onLaneKey(0);
    else if (key === "w") handlers.onLaneKey(1);
    else if (key === "e") handlers.onLaneKey(2);
    else if (key === " " || key === "enter") { event.preventDefault(); handlers.onConfirm(); }
    else if (key === "x") handlers.onKindleToggle();
    else if (key === "h") handlers.onBraceKey();
    else if (key === "arrowleft" || key === "a") handlers.onFocusMove(-1);
    else if (key === "arrowright" || key === "d") handlers.onFocusMove(1);
    else if (key === "r") handlers.onMulligan();
    else if (key === "m") handlers.onMute();
    else if (key === "escape") handlers.onCancel();
  });
}
export function fitStageToWindow() {
  const stage = document.getElementById("stage");
  const fit = () => {
    const scale = Math.min(innerWidth / 1280, innerHeight / 720);
    stage.style.transform = `scale(${scale})`;
    stage.style.marginTop = `${Math.max(0, (innerHeight - 720 * scale) / 2)}px`;
  };
  fit();
  addEventListener("resize", fit);
}
