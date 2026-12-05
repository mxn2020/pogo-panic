import { copy } from "../sim/config";

export class Hud {
  private readonly distance: HTMLSpanElement;
  private readonly best: HTMLSpanElement;
  private readonly hint: HTMLElement;
  private readonly result: HTMLElement;
  private readonly blurb: HTMLParagraphElement;
  private restartFn: (() => void) | null = null;

  constructor() {
    const top = document.querySelector("#top");
    const hint = document.querySelector("#hint");
    const result = document.querySelector("#result");
    if (!(top instanceof HTMLElement) || !(hint instanceof HTMLElement) || !(result instanceof HTMLElement)) {
      throw new Error("Missing hud");
    }
    this.hint = hint;
    this.result = result;
    const title = document.createElement("span");
    title.textContent = copy.title;
    this.distance = document.createElement("span");
    this.best = document.createElement("span");
    top.append(title, this.distance, this.best);
    const heading = document.createElement("h2");
    heading.textContent = copy.over;
    this.blurb = document.createElement("p");
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = copy.restart;
    button.addEventListener("click", () => {
      if (this.restartFn) {
        this.restartFn();
      }
    });
    result.append(heading, this.blurb, button);
    this.setRun(0, 0, copy.hint);
  }

  onRestart(fn: () => void): void {
    this.restartFn = fn;
  }

  setRun(distance: number, best: number, note: string): void {
    this.distance.textContent = `${copy.distance} ${distance}`;
    this.best.textContent = `${copy.best} ${best}`;
    if (note.length > 0) {
      this.hint.hidden = false;
      this.hint.textContent = note;
    } else {
      this.hint.hidden = true;
    }
    if (note === copy.now) {
      this.hint.style.color = "var(--brand-danger)";
    } else {
      this.hint.style.color = "var(--brand-muted)";
    }
  }

  showResult(distance: number, best: number, isNew: boolean): void {
    this.blurb.textContent = "";
    this.blurb.append(`${copy.distance} ${distance}. ${copy.best} ${best}. `);
    if (isNew) {
      const mark = document.createElement("span");
      mark.className = "new";
      mark.textContent = copy.newBest;
      this.blurb.append(mark);
    }
    this.result.hidden = false;
    this.hint.hidden = false;
    this.hint.style.color = "var(--brand-muted)";
    this.hint.textContent = copy.over;
  }

  hideResult(): void {
    this.result.hidden = true;
  }
}
