export interface PlatformInfo {
  name: string;
}

export function localPlatform(): PlatformInfo {
  return { name: "local" };
}
