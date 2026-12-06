/** Headless sim of the pogo physics (same body.ts and game.json) with human-limited bots. N runs per bot via env. */
import { stepBody, tryLand, type Body } from "../src/game/body";
import type { Slab } from "../src/game/field";
import tune from "../config/game.json";

const N = Number(process.env.N ?? 200);
function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const W = 480;

interface Bot { name: string; lead: number; sigma: number; wrong: number; react: number }
const BOTS: Bot[] = [
  { name: "pro", lead: 0.09, sigma: 0.035, wrong: 0.01, react: 3 },
  { name: "casual", lead: 0.09, sigma: 0.075, wrong: 0.06, react: 8 },
  { name: "slow", lead: 0.09, sigma: 0.13, wrong: 0.12, react: 14 },
  { name: "idle", lead: 0, sigma: 0, wrong: 0, react: 0 },
];

function run(bot: Bot, seed: number): { dist: number; secs: number } {
  const r = rng(seed), g = () => (r() + r() + r() - 1.5) * 1.6;
  const slabs: Slab[] = [];
  let nextY = tune.originY, prevC = W / 2, count = 0;
  const add = (x: number, y: number, w: number) => slabs.push({ x, y, w, hits: 0, broken: false } as Slab);
  add((W - 200) / 2, tune.originY, 200);
  const grow = (scroll: number) => { while (nextY > scroll - 420) {
    const t = clamp((tune.originY - nextY) / tune.rampDist, 0, 1); count++;
    let w = lerp(tune.platformMaxW, tune.platformMinW, t); if (count % 6 === 0) w = tune.platformMaxW;
    let gap = lerp(tune.startGap, tune.maxGap, t) + (r() - 0.5) * 18; gap = clamp(gap, tune.startGap - 8, tune.maxGap);
    let x = prevC + (r() * 2 - 1) * tune.reach - w / 2; x = clamp(x, 12, W - w - 12);
    add(x, nextY - gap, w); nextY -= gap; prevC = x + w / 2; } };
  const body: Body = { x: W / 2, y: tune.originY, vy: 0, minY: tune.originY };
  let scroll = 0, pressAt = -1, t = 0, steer = 0, lag = 0, pend = 0;
  grow(0);
  if (bot.name !== "idle") body.vy = -tune.timedBounce;
  const dt = 1 / 60; let pressPlan = -1;
  while (t < 90) {
    t += dt;
    if (bot.name === "idle") { /* never presses, no steering */ }
    else {
      // steering toward the slab we will land on (reaction-delayed, sometimes wrong)
      if (lag-- <= 0) {
        lag = bot.react;
        const apex = body.vy < 0 ? body.y - (body.vy * body.vy) / (2 * tune.gravity) : body.y;
        let tgt: Slab | null = null;
        for (const s of slabs) if (s.y > apex - 4 && s.y < body.y + 1 + (body.vy > 0 ? 400 : 0) && (tgt === null || s.y < tgt.y) && s.y > body.y - 360 - 40) tgt = s;
        if (tgt) { const c = tgt.x + tgt.w / 2, d = c - body.x; pend = Math.abs(d) < tgt.w * 0.18 ? 0 : Math.sign(d); }
        if (r() < bot.wrong) pend = -pend;
      }
      steer = pend;
      // timing: press when time-to-land is about `lead`, with noise
      if (body.vy > 0 && pressPlan < 0) pressPlan = bot.lead + g() * bot.sigma;
      if (body.vy <= 0) pressPlan = -1;
      if (body.vy > 0) {
        let near = 1e9;
        for (const s of slabs) if (body.x >= s.x && body.x <= s.x + s.w && s.y >= body.y) near = Math.min(near, (s.y - body.y) / Math.max(40, body.vy));
        if (near <= pressPlan) { pressAt = t; pressPlan = -1; }
      }
    }
    const prev = body.y;
    stepBody(body, dt, steer, { ...tune, worldWidth: W });
    const timed = pressAt >= 0 && t - pressAt <= tune.timingMs / 1000;
    if (tryLand(body, prev, slabs, timed, tune)) pressAt = -1;
    const focus = body.y - tune.worldHeight * 0.58; if (focus < scroll) scroll = focus;
    grow(scroll);
    if (body.y > scroll + tune.worldHeight + 24) return { dist: Math.floor(tune.originY - body.minY), secs: t };
  }
  return { dist: Math.floor(tune.originY - body.minY), secs: 90 };
}

console.log("bot      reach500 reach1500 reach3000  alive60s  medianDist  alive30s  medSecs");
for (const bot of BOTS) {
  const res = Array.from({ length: N }, (_, i) => run(bot, 1000 + i));
  const pct = (f: (x: { dist: number; secs: number }) => boolean) => Math.round((100 * res.filter(f).length) / N);
  const med = res.map((x) => x.dist).sort((a, b) => a - b)[N >> 1];
  console.log(bot.name.padEnd(8), String(pct((x) => x.dist >= 500)).padStart(7), String(pct((x) => x.dist >= 1500)).padStart(9), String(pct((x) => x.dist >= 3000)).padStart(9), String(pct((x) => x.secs >= 60)).padStart(9), String(med).padStart(11), String(pct((x) => x.secs >= 30)).padStart(9), res.map((x) => x.secs).sort((a, b) => a - b)[N >> 1].toFixed(1).padStart(8));
}
