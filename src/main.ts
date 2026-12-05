import { nullAds } from "./ads/nullAds";
import { startGame } from "./game/boot";
import type { Hooks } from "./game/hooks";
import { localPlatform } from "./platform/localPlatform";
import { loadBest, saveBest } from "./sim/save";
import { Hud } from "./ui/hud";

const view = document.querySelector("#view");
if (!(view instanceof HTMLElement)) {
  throw new Error("Missing view");
}

const ads = nullAds();
const platform = localPlatform();
const hud = new Hud();
let best = loadBest();
hud.setRun(0, best, "");

const hooks: Hooks = {
  view,
  restart: null,
  onDistance(distance: number, note: string): void {
    hud.setRun(distance, best, note);
  },
  onEnd(distance: number): void {
    const isNew = distance > best;
    if (isNew) {
      best = distance;
      saveBest(best);
    }
    hud.showResult(distance, best, isNew);
  },
  onReady(): void {
    hud.hideResult();
    hud.setRun(0, best, "");
  },
};

hud.onRestart(() => {
  if (hooks.restart) {
    hooks.restart();
  }
});

startGame(hooks);

void ads.showMidgame("boot").then((result) => {
  if (result === "shown" && platform.name !== "local") {
    return;
  }
});
