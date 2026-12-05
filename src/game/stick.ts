export class Stick {
  private downLeft = false;
  private downRight = false;
  private pressed = false;
  private restart = false;
  private pointing = false;
  private pointerX = 0;

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    if (event.repeat) {
      return;
    }
    if (event.code === "ArrowLeft" || event.code === "KeyA") {
      this.downLeft = true;
      event.preventDefault();
    }
    if (event.code === "ArrowRight" || event.code === "KeyD") {
      this.downRight = true;
      event.preventDefault();
    }
    if (event.code === "Space" || event.code === "ArrowUp" || event.code === "KeyW") {
      this.pressed = true;
      event.preventDefault();
    }
    if (event.code === "Enter" || event.code === "KeyR") {
      this.restart = true;
      event.preventDefault();
    }
  };

  private readonly onKeyUp = (event: KeyboardEvent): void => {
    if (event.code === "ArrowLeft" || event.code === "KeyA") {
      this.downLeft = false;
    }
    if (event.code === "ArrowRight" || event.code === "KeyD") {
      this.downRight = false;
    }
  };

  private readonly onDown = (event: PointerEvent): void => {
    this.pointing = true;
    this.pointerX = event.clientX;
    this.pressed = true;
    event.preventDefault();
  };

  private readonly onMove = (event: PointerEvent): void => {
    if (!this.pointing) {
      return;
    }
    this.pointerX = event.clientX;
  };

  private readonly onUp = (): void => {
    this.pointing = false;
  };

  constructor(private readonly view: HTMLElement) {
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    view.addEventListener("pointerdown", this.onDown);
    view.addEventListener("pointermove", this.onMove);
    window.addEventListener("pointerup", this.onUp);
    window.addEventListener("pointercancel", this.onUp);
  }

  destroy(): void {
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    this.view.removeEventListener("pointerdown", this.onDown);
    this.view.removeEventListener("pointermove", this.onMove);
    window.removeEventListener("pointerup", this.onUp);
    window.removeEventListener("pointercancel", this.onUp);
  }

  consumePress(): boolean {
    const value = this.pressed;
    this.pressed = false;
    return value;
  }

  consumeRestart(): boolean {
    const value = this.restart;
    this.restart = false;
    return value;
  }

  steer(): number {
    if (this.downLeft && !this.downRight) {
      return -1;
    }
    if (this.downRight && !this.downLeft) {
      return 1;
    }
    if (!this.pointing) {
      return 0;
    }
    const rect = this.view.getBoundingClientRect();
    const mid = rect.left + rect.width / 2;
    const dead = rect.width * 0.14;
    if (this.pointerX < mid - dead) {
      return -1;
    }
    if (this.pointerX > mid + dead) {
      return 1;
    }
    return 0;
  }
}
