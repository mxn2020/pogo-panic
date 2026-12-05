import Phaser from "phaser";
import { cssHex, type Tune } from "../sim/config";

export class Actor {
  readonly root: Phaser.GameObjects.Container;

  constructor(scene: Phaser.Scene, tune: Tune) {
    const rider = cssHex(tune.rider);
    const pogo = cssHex(tune.pogo);
    const spring = cssHex(tune.spring);
    const head = cssHex(tune.head);
    const skull = scene.add.circle(0, -74, 14, head);
    const eyeL = scene.add.circle(-5, -76, 2, pogo);
    const eyeR = scene.add.circle(5, -76, 2, pogo);
    const torso = scene.add.rectangle(0, -50, 20, 28, rider);
    const armL = scene.add.rectangle(-14, -48, 6, 16, rider);
    const armR = scene.add.rectangle(14, -48, 6, 16, rider);
    const shaft = scene.add.rectangle(0, -26, 5, 30, pogo);
    const coil = scene.add.rectangle(0, -12, 14, 8, spring);
    const foot = scene.add.ellipse(0, -3, 16, 7, pogo);
    this.root = scene.add.container(0, 0, [
      shaft,
      coil,
      foot,
      torso,
      armL,
      armR,
      skull,
      eyeL,
      eyeR,
    ]);
    this.root.setDepth(5);
  }

  place(x: number, y: number): void {
    this.root.setPosition(x, y);
  }

  setLean(steer: number): void {
    this.root.setRotation(steer * -0.2);
  }

  squash(): void {
    this.root.setScale(1.14, 0.78);
  }

  recover(dt: number): void {
    const rate = Math.min(1, dt * 12);
    const sx = this.root.scaleX + (1 - this.root.scaleX) * rate;
    const sy = this.root.scaleY + (1 - this.root.scaleY) * rate;
    this.root.setScale(sx, sy);
  }
}
