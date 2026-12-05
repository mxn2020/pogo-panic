export const SAVE_VERSION = 1;

const KEY = "pogo-panic";

export interface SaveData {
  version: number;
  best: number;
}

export function loadBest(): number {
  const data = read();
  if (!data) {
    return 0;
  }
  return data.best;
}

export function saveBest(best: number): void {
  const data: SaveData = {
    version: SAVE_VERSION,
    best: Math.max(0, Math.floor(best)),
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    return;
  }
}

function read(): SaveData | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return null;
    }
    const data = JSON.parse(raw) as Partial<SaveData>;
    return migrate(data);
  } catch {
    return null;
  }
}

function migrate(data: Partial<SaveData>): SaveData | null {
  if (data.version !== SAVE_VERSION) {
    return null;
  }
  if (typeof data.best !== "number" || !Number.isFinite(data.best)) {
    return null;
  }
  return {
    version: SAVE_VERSION,
    best: Math.max(0, Math.floor(data.best)),
  };
}
