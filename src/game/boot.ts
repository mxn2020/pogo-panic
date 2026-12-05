import Phaser from "phaser";
import type { Hooks } from "./hooks";
import { Play } from "./play";
import { tune } from "../sim/config";

export function startGame(hooks: Hooks): Phaser.Game {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: hooks.view,
    backgroundColor: tune.sky,
    width: tune.worldWidth,
    height: tune.worldHeight,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: tune.worldWidth,
      height: tune.worldHeight,
    },
    scene: [],
    banner: false,
    audio: {
      noAudio: true,
    },
  });
  const play = new Play(hooks);
  game.scene.add("play", play, true);
  return game;
}
