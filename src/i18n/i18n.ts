import shell from "@geenius/shell";
import { LANGS, TABLES } from "./locales.ts";

/** Language names stay in their own language, never translated; no flags. */
export { LANGS };
export function initI18n(): void { for (const [code, table] of Object.entries(TABLES)) shell.i18n.register(code, table); }
export const t = (k: string, v?: Record<string, unknown>): string => shell.i18n.t(k, v);
export const locale = (): string => shell.i18n.locale();
/** The shell sets lang and dir (rtl for ar) on <html>; this also remembers the choice (the hub reads gh_lang). */
export function setLocale(c: string): void { try { localStorage.setItem("gh_lang", c); } catch { /* choice kept for this visit */ } shell.i18n.set(c); }
export const onLocale = (cb: (c: string) => void): void => shell.i18n.onChange(cb);
