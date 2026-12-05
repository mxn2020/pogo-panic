import game from "../../config/game.json";
import texts from "../../config/texts_en.json";

export const tune = game;
export const copy = texts;
export type Tune = typeof game;

export function cssHex(value: string): number {
  return Number.parseInt(value.slice(1), 16);
}
