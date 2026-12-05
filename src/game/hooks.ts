export interface Hooks {
  view: HTMLElement;
  onDistance(distance: number, note: string): void;
  onEnd(distance: number): void;
  onReady(): void;
  restart: (() => void) | null;
}
