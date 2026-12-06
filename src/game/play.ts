import Phaser from "phaser";
import { copy, cssHex, tune } from "../sim/config";
import { Actor } from "./actor";
import { closeToPad, stepBody, tryLand, type Body } from "./body";
import { Field } from "./field";
import { clamp } from "./math";
import { Stick } from "./stick";
import type { Hooks } from "./hooks";
import { sfx } from "../audio/tones";

type Phase = "ready" | "run" | "dead";

export class Play extends Phaser.Scene {
  private readonly hooks: Hooks;
  private readonly body: Body = { x: 0, y: 0, vy: 0, minY: 0 };
  private field!: Field;
  private actor!: Actor;
  private stick!: Stick;
  private phase: Phase = "ready";
  private pressAt = -1;
  private banner = "";
  private bannerUntil = 0;
  private lock = 0;
  paused = false;

  constructor(hooks: Hooks) {
    super("play");
    this.hooks = hooks;
  }

  create(): void {
    this.cameras.main.setBackgroundColor(tune.sky);
    const sun = this.add.circle(78, 86, 36, cssHex(tune.sun));
    sun.setScrollFactor(0);
    sun.setDepth(4);
    this.field = new Field(this, tune);
    this.actor = new Actor(this, tune);
    this.stick = new Stick(this.hooks.view);
    this.events.once("shutdown", () => {
      this.stick.destroy();
    });
    this.reset();
  }

  update(time: number, delta: number): void {
    if (document.hidden || this.paused) {
      return;
    }
    const dt = Math.min(0.033, delta / 1000);
    const pressed = this.stick.consumePress();
    const restart = this.stick.consumeRestart();
    if (this.phase === "dead") {
      this.holdDead(pressed, restart);
      return;
    }
    const steer = this.stick.steer();
    this.actor.setLean(steer);
    if (pressed) {
      this.pressAt = time;
    }
    if (this.phase === "ready") {
      this.holdReady(dt, steer, pressed);
      return;
    }
    this.stepRun(dt, steer, time);
  }

  private holdDead(pressed: boolean, restart: boolean): void {
    if ((pressed || restart) && this.time.now > this.lock) {
      this.reset();
    }
  }

  private holdReady(dt: number, steer: number, pressed: boolean): void {
    const slab = this.field.slabs[0];
    this.body.x += steer * tune.steerSpeed * dt;
    if (slab) {
      this.body.x = clamp(this.body.x, slab.x + 18, slab.x + slab.w - 18);
    }
    const bob = Math.sin(this.time.now / 180) * 5;
    this.actor.place(this.body.x, this.body.y + bob);
    this.actor.recover(dt);
    if (pressed) {
      this.phase = "run";
      this.body.vy = -tune.timedBounce;
      this.mark(copy.nice);
      sfx.big();
      this.hooks.onStart();
    }
    this.hooks.onDistance(0, this.liveNote());
  }

  private stepRun(dt: number, steer: number, time: number): void {
    const prev = this.body.y;
    stepBody(this.body, dt, steer, tune);
    const timed = this.pressAt >= 0 && time - this.pressAt <= tune.timingMs;
    const landed = tryLand(this.body, prev, this.field.slabs, timed, tune);
    if (landed) {
      this.pressAt = -1;
      this.actor.squash();
      if (timed) {
        this.mark(copy.nice);
        sfx.big();
        this.cameras.main.shake(70, 0.003);
      } else {
        this.mark(copy.weak);
        sfx.soft();
      }
    }
    this.actor.place(this.body.x, this.body.y);
    this.actor.recover(dt);
    this.prompt(time);
    this.follow();
    this.field.grow(this.cameras.main.scrollY);
    this.field.sweep();
    this.field.cull(this.cameras.main.scrollY, tune.worldHeight);
    const distance = this.distance();
    this.hooks.onDistance(distance, this.liveNote());
    const floorY = this.cameras.main.scrollY + tune.worldHeight + 24;
    if (this.body.y > floorY) {
      this.phase = "dead";
      this.lock = this.time.now + 450;
      this.body.y = this.cameras.main.scrollY + tune.worldHeight - 30;
      this.actor.place(this.body.x, this.body.y);
      sfx.fall();
      this.hooks.onEnd(distance);
    }
  }

  private follow(): void {
    const cam = this.cameras.main;
    const focus = this.body.y - tune.worldHeight * 0.58;
    if (focus < cam.scrollY) {
      cam.scrollY = focus;
    }
  }

  private distance(): number {
    return Math.max(0, Math.floor(tune.originY - this.body.minY));
  }

  private prompt(time: number): void {
    if (time < this.bannerUntil) {
      return;
    }
    if (!closeToPad(this.body, this.field.slabs, 86)) {
      return;
    }
    this.banner = copy.now;
    this.bannerUntil = time + 80;
  }

  private mark(text: string): void {
    this.banner = text;
    this.bannerUntil = this.time.now + 520;
  }

  private liveNote(): string {
    if (this.time.now < this.bannerUntil) {
      return this.banner;
    }
    return "";
  }

  private reset(): void {
    this.phase = "ready";
    this.pressAt = -1;
    this.banner = "";
    this.bannerUntil = 0;
    this.body.x = tune.worldWidth / 2;
    this.body.y = tune.originY;
    this.body.vy = 0;
    this.body.minY = tune.originY;
    this.hooks.restart = () => {
      this.reset();
    };
    this.field.clear();
    this.field.seed();
    this.field.grow(0);
    this.cameras.main.scrollY = 0;
    this.actor.place(this.body.x, this.body.y);
    this.actor.setLean(0);
    this.actor.recover(1);
    this.hooks.onReady();
    this.hooks.onDistance(0, "");
  }
}
