import game from "../../config/game.json";
import { t } from "../i18n/i18n.ts";

export const tune = game;
export type Tune = typeof game;
/** Texts come from the locale tables (keys ui.*), so every read follows the current language. */
export const copy = new Proxy({} as Record<string, string>, { get: (_o, k) => t(`ui.${String(k)}`) });

export function cssHex(value: string): number {
  return Number.parseInt(value.slice(1), 16);
}
