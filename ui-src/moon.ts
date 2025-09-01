// === Imports ===
import moon from "./textures/moon.jpg";
import moonBump from "./textures/moon-bump.jpg";

export type TextureMap = {
  map: string;
  bump?: string;
};

export interface MoonData {
  radius: number;
  tilt: number;
  textures: TextureMap;
}

// === Data ===
export const MOON: MoonData = {
  radius: 1737,
  tilt: 5.8,
  textures: {
    map: moon,
    bump: moonBump
  }
};