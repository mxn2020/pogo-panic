import type { Tune } from "../sim/config";
import type { Slab } from "./field";
import { clamp } from "./math";

export interface Body {
  x: number;
  y: number;
  vy: number;
  minY: number;
}

export function stepBody(body: Body, dt: number, steer: number, tune: Tune): void {
  body.vy += tune.gravity * dt;
  body.x += steer * tune.steerSpeed * dt;
  body.y += body.vy * dt;
  body.x = clamp(body.x, 18, tune.worldWidth - 18);
  if (body.y < body.minY) {
    body.minY = body.y;
  }
}

export function closeToPad(body: Body, slabs: Slab[], lead: number): boolean {
  if (body.vy <= 40) {
    return false;
  }
  for (const slab of slabs) {
    const within = body.x >= slab.x && body.x <= slab.x + slab.w;
    const gap = slab.y - body.y;
    if (within && gap >= 0 && gap < lead) {
      return true;
    }
  }
  return false;
}

export function tryLand(body: Body, prevY: number, slabs: Slab[], timed: boolean, tune: Tune): boolean {
  if (body.vy <= 0) {
    return false;
  }
  let hit: Slab | null = null;
  for (const slab of slabs) {
    const within = body.x >= slab.x && body.x <= slab.x + slab.w;
    const crossed = prevY <= slab.y && body.y >= slab.y;
    if (within && crossed && !slab.broken) {
      if (hit === null || slab.y < hit.y) {
        hit = slab;
      }
    }
  }
  if (hit === null) {
    return false;
  }
  body.y = hit.y;
  hit.hits += 1;
  if (hit.hits >= tune.crumbleHits) {
    hit.broken = true;
  }
  if (timed) {
    body.vy = -tune.timedBounce;
  } else {
    body.vy = -tune.baseBounce;
  }
  return true;
}
