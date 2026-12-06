import Phaser from "phaser";
import { cssHex, type Tune } from "../sim/config";
import { clamp, lerp } from "./math";

export interface Slab {
  x: number;
  y: number;
  w: number;
  /** Landings so far; the slab crumbles at tune.crumbleHits so camping in one spot cannot last. */
  hits: number;
  broken: boolean;
  gfx: Phaser.GameObjects.Rectangle;
  lip: Phaser.GameObjects.Rectangle;
}

export class Field {
  slabs: Slab[] = [];
  private nextY = 0;
  private prevCenter = 0;
  private count = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly tune: Tune,
  ) {}

  seed(): void {
    const width = 200;
    const x = (this.tune.worldWidth - width) / 2;
    this.add(x, this.tune.originY, width);
    this.nextY = this.tune.originY;
    this.prevCenter = this.tune.worldWidth / 2;
    this.count = 0;
  }

  grow(scrollY: number): void {
    const ceiling = scrollY - 420;
    while (this.nextY > ceiling) {
      this.spawn();
    }
  }

  cull(scrollY: number, viewH: number): void {
    const limit = scrollY + viewH + 140;
    const keep: Slab[] = [];
    for (const slab of this.slabs) {
      if (slab.y > limit) {
        slab.gfx.destroy();
        slab.lip.destroy();
      } else {
        keep.push(slab);
      }
    }
    this.slabs = keep;
  }

  clear(): void {
    for (const slab of this.slabs) {
      slab.gfx.destroy();
      slab.lip.destroy();
    }
    this.slabs = [];
  }

  private spawn(): void {
    const climbed = Math.max(0, this.tune.originY - this.nextY);
    const t = clamp(climbed / this.tune.rampDist, 0, 1);
    this.count += 1;
    const wide = this.count % 6 === 0;
    let width = lerp(this.tune.platformMaxW, this.tune.platformMinW, t);
    if (wide) {
      width = this.tune.platformMaxW;
    }
    let gap = lerp(this.tune.startGap, this.tune.maxGap, t);
    gap += (Math.random() - 0.5) * 18;
    gap = clamp(gap, this.tune.startGap - 8, this.tune.maxGap);
    const drift = (Math.random() * 2 - 1) * this.tune.reach;
    let x = this.prevCenter + drift - width / 2;
    x = clamp(x, 12, this.tune.worldWidth - width - 12);
    const y = this.nextY - gap;
    this.add(x, y, width);
    this.nextY = y;
    this.prevCenter = x + width / 2;
  }

  private add(x: number, y: number, width: number): void {
    const h = this.tune.platformH;
    const color = cssHex(this.tune.platform);
    const edge = cssHex(this.tune.platformEdge);
    const gfx = this.scene.add.rectangle(x + width / 2, y + h / 2, width, h, color);
    const lip = this.scene.add.rectangle(x + width / 2, y + h - 3, width, 6, edge);
    gfx.setDepth(1);
    lip.setDepth(2);
    this.slabs.push({ x, y, w: width, hits: 0, broken: false, gfx, lip });
  }

  /** Fades worn slabs and drops the ones that crumbled. */
  sweep(): void {
    const keep: Slab[] = [];
    for (const slab of this.slabs) {
      if (slab.broken) {
        slab.gfx.destroy();
        slab.lip.destroy();
        continue;
      }
      const alpha = 1 - this.tune.crumbleFade * (slab.hits / this.tune.crumbleHits);
      slab.gfx.setAlpha(alpha);
      slab.lip.setAlpha(alpha);
      keep.push(slab);
    }
    this.slabs = keep;
  }
}
