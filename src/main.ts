import shell from "@geenius/shell";
import { nullAds } from "./ads/nullAds";
import { holdAudio } from "./audio/tones";
import { startGame } from "./game/boot";
import type { Hooks } from "./game/hooks";
import { initI18n } from "./i18n/i18n.ts";
import { initAnalytics, track } from "./platform/analytics";
import { copy } from "./sim/config";
import { loadBest, saveBest } from "./sim/save";
import { Hud } from "./ui/hud";

const view = document.querySelector("#view");
if (!(view instanceof HTMLElement)) {
  throw new Error("Missing view");
}

shell.init({ gameId: "pogo-panic", version: "0.2.0" });
initI18n();
initAnalytics("0.2.0");
const ads = nullAds();
const hud = new Hud();
let best = loadBest();
let runs = 0;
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
    shell.gameplay.stop();
    track("run_end", { distance, best, run: runs });
    hud.showResult(distance, best, isNew);
  },
  onReady(): void {
    hud.hideResult();
    hud.setRun(0, best, "");
  },
  onStart(): void {
    runs += 1;
    shell.gameplay.start();
    track("run_start", { run: runs });
    if (runs <= 2) hud.hint5(copy.hint!);
  },
};

hud.onRestart(() => {
  if (hooks.restart) {
    hooks.restart();
  }
});

const { game, play } = startGame(hooks);
const pause = (on: boolean): void => { play.paused = on; holdAudio(on); };
shell.onPause(() => pause(true));
shell.onResume(() => pause(false));
addEventListener("blur", () => pause(true));
addEventListener("focus", () => pause(false));
document.addEventListener("visibilitychange", () => pause(document.hidden));
if (new URLSearchParams(location.search).has("debug")) Object.assign(window, { pogoGame: game, pogoPlay: play });
track("game_loaded");
shell.loading.done();
void ads.showMidgame("boot");
